import unittest
from unittest.mock import patch
import coach
import practice

def sample(**changes):
    row=dict(equation="2NaHCO3 -> Na2CO3 + CO2 + H2O",source="NaHCO3",target="CO2",
             question="A baking mixture contains [given]. What [ask] forms during decomposition?")
    return dict(row,**changes)

def request(**change):
    return dict(dict(params=coach.WATER.copy(),equation=coach.EXAMPLE["equation"],problem=coach.EXAMPLE["problem"],
                     attempt="I used 4 g as 4 mol.",diagnosis="Did not convert mass to moles.",
                     reflection="I should divide by molar mass.",recent=[]),**change)

class PracticeReviewTests(unittest.TestCase):
    def setUp(self):
        self.q=practice.build("CH4 + 2O2 -> CO2 + 2H2O","CH4","H2O",16,"g","g")
        self.entry=dict(mode="practice",practiceId=self.q["id"],reason="I multiplied by two.",answer="32")

    def test_third_incorrect_attempt_only(self):
        notes=["First count moles.","Check the two coefficients.","Now convert to grams."]
        with patch.object(coach,"ai",return_value=dict(valid=False,feedback="You used a mass ratio.",
                                                       stepExplanations=notes)) as model:
            for n in (0,1):
                res=coach.check(dict(self.entry,previousFailures=n))
                self.assertFalse(res["ok"])
                self.assertEqual(res["answer"],"")
                self.assertNotIn("steps",res)
                self.assertNotIn("verifiedSteps",model.call_args.args[1])
            res=coach.check(dict(self.entry,previousFailures=2))
            self.assertFalse(res["ok"])
            self.assertTrue(res["guided"])
            self.assertEqual(res["answer"],"36 g")
            self.assertEqual(model.call_count,3)
            self.assertEqual([step["why"] for step in res["steps"]],notes)
            self.assertEqual([step["calculation"] for step in res["steps"]],[
                "16 g ÷ 16 g/mol = 1 mol CH₄",
                "1 mol CH₄ × (2 mol H₂O / 1 mol CH₄) = 2 mol H₂O",
                "2 mol × 18 g/mol = 36 g H₂O"])

    def test_third_correct_submission_is_independent(self):
        with patch.object(coach,"ai",return_value=dict(valid=True,feedback="Correct.")):
            res=coach.check(dict(self.entry,previousFailures=2,answer="36",reason="16/16 * 2 * 18"))
            self.assertTrue(res["ok"])
            self.assertNotIn("steps",res)
            self.assertNotIn("guided",res)

    def test_incorrect_reasoning_all_unit_pairs(self):
        with patch.object(coach,"ai",return_value=dict(valid=False,feedback="Review the ratio.")):
            for start in practice.UNITS:
                for end in practice.UNITS:
                    q=practice.build("CH4 + 2O2 -> CO2 + 2H2O","CH4","H2O",16 if start=="g" else 1,start,end)
                    answer="36" if end=="g" else "2"
                    res=coach.check(dict(self.entry,practiceId=q["id"],previousFailures=2,answer=answer))
                    self.assertEqual(res["answer"],answer+" "+end)
                    self.assertTrue(res["guided"])
                    self.assertEqual(len(res["steps"]),1+(start=="g")+(end=="g"))
                    self.assertTrue(res["steps"][-1]["calculation"].endswith(answer+" "+end+" H₂O"))

    def test_incomplete_or_ungraded_work_does_not_reveal_solution(self):
        with patch.object(coach,"ai",return_value={"feedback":"Missing assessment"}) as model:
            for change in (dict(previousFailures=-1),dict(previousFailures=True),dict(previousFailures=3),
                           dict(answer=""),dict(answer="text"),dict(reason="[?]")):
                with self.assertRaises(coach.CoachError):
                    coach.check(self.entry|{"previousFailures":2}|change)
            model.assert_not_called()
            with self.assertRaises(coach.CoachError):
                coach.check(dict(self.entry,previousFailures=2))


class GenerationTests(unittest.TestCase):
    def test_methane_is_whole_from_question_to_grading(self):
        methane=sample(equation="CH4 + 2O2 -> CO2 + 2H2O",source="CH4",target="H2O",given=8.00,
                       question="In a textbook model, [given] burns in oxygen. What [ask] is produced?")
        with (patch.object(coach,"ai",return_value={"candidates":[methane]}),
             patch.object(practice.secrets,"choice",side_effect=min)):
            q=coach.new_practice(request())
        p=q["params"]
        self.assertEqual((p["sourceMass"],p["targetMass"]),(16,18))
        self.assertEqual(q["displayAmount"],"16")
        self.assertIn("16 g of CH₄",q["question"])
        self.assertEqual(practice.compute(p,p["given"]),36)
        with patch.object(coach,"ai",return_value={"valid":True,"feedback":"Correct."}):
            result=coach.check(dict(mode="practice",practiceId=q["id"],answer="36",
                                    reason="16/16 = 1 mol CH4, 2 mol H2O, 2 x 18 = 36 g"))
        self.assertEqual(result["answer"],"36 g")

    def test_problem_context_and_answer(self):
        with patch.object(coach,"ai",return_value={"candidates":[sample()]}) as model:
            q=coach.new_practice(request())
            self.assertEqual(model.call_count,1)
            self.assertEqual(model.call_args.args[1]["studentReflection"],request()["reflection"])
            for key in ("attempt","problem","diagnosis"):
                self.assertEqual(model.call_args.args[1][key],request()[key])
        given=q["params"]["given"]
        self.assertIn(f"{given} g of NaHCO₃",q["question"])
        self.assertEqual(given%168,0)
        self.assertNotRegex(q["question"],r"\d\.\d")
        self.assertIn("mass of CO₂",q["question"])
        self.assertNotIn("answer",q)
        self.assertEqual(q["params"]["sourceMass"],84)
        self.assertEqual(q["params"]["targetMass"],44)
        self.assertEqual(practice.exercise(q["id"])["params"],q["params"])
        with patch.object(coach,"ai",return_value={"valid":True,"feedback":"verified"}) as model:
            value=given//168*44
            d=dict(mode="practice",practiceId=q["id"],answer=str(value),reason=f"{given}/84 * 1/2 * 44",local=True)
            result=coach.check(d)
            self.assertTrue(result["ok"])
            self.assertEqual(result["answer"],f"{value} g")
            self.assertEqual(model.call_args.args[1]["verifiedTarget"],f"{value} g")
            self.assertEqual(model.call_args.args[1]["equation"],q["balanced"])
            for wrong in (f"{value} mol",str(value+1),str(value+0.001)):
                self.assertFalse(coach.check(dict(d,answer=wrong))["ok"])

    def test_all_conversions(self):
        for start in practice.UNITS:
            for end in practice.UNITS:
                with self.subTest(start=start,end=end):
                    original=dict(coach.WATER,given=1.25,givenUnit=start,targetUnit=end)
                    for scale in range(1,9):
                        with patch.object(practice.secrets,"choice",side_effect=lambda choices: choices[scale-1]):
                            q=practice.validate(sample(given=0.75),original,coach.EXAMPLE["equation"],[])
                        p=q["params"]
                        self.assertIs(type(p["given"]),int)
                        self.assertEqual(p["given"],2*scale*(84 if start=="g" else 1))
                        self.assertEqual(practice.compute(p,p["given"]),scale*(44 if end=="g" else 1))

    def test_no_rounding_to_three_significant_digits(self):
        q=practice.build("2Al + 3CuCl2 -> 2AlCl3 + 3Cu","Al","Cu",432,"g","g")
        d=dict(mode="practice",practiceId=q["id"],answer="1536",reason="432/27 /2 *3 *64")
        with patch.object(coach,"ai",return_value={"valid":True,"feedback":"Correct."}):
            self.assertEqual(coach.check(d)["answer"],"1536 g")
            self.assertFalse(coach.check(dict(d,answer="1540"))["ok"])

    def test_reject_invalid_or_stale_amounts(self):
        for amount in (0,-1,16.8,84,169,True):
            with self.assertRaises(ValueError):
                practice.build(sample()["equation"],"NaHCO3","CO2",amount,"g","g")
        self.assertEqual(practice.previous(['["2NaHCO3 -> Na2CO3 + CO2 + H2O","NaHCO3","CO2",16.8,"g","g"]']),[])

    def test_bad_candidates(self):
        for bad in (sample(equation="NaHCO3 -> Na2CO3 + CO2 + H2O"),
                    sample(question="Use 0.5 of [given] to find [ask]."),sample(source="CO2"),sample(target="H2"),
                    sample(question="The answer is 5. Enter the answer."),
                    sample(equation="O2 + 2H2 -> 2H2O",source="H2",target="H2O"),
                    sample(equation="H2 + Qq -> H2Qq",source="H2",target="H2Qq")):
            with patch.object(coach,"ai",return_value={"candidates":[bad]}):
                with self.assertRaises(coach.CoachError):
                    coach.new_practice(request())
        with patch.object(coach,"ai",side_effect=coach.CoachError("Connection error")):
            with self.assertRaisesRegex(coach.CoachError,"Connection error"):
                coach.new_practice(request())

    def test_variety_and_units(self):
        with patch.object(coach,"ai",return_value={"candidates":[sample()]}) as model:
            q=coach.new_practice(request())
            other=sample(equation="2Al + 3CuCl2 -> 2AlCl3 + 3Cu",source="Al",target="Cu",
                         question="When [given] reacts with copper chloride, what [ask] is produced?")
            model.return_value={"candidates":[sample(),other]}
            x=coach.new_practice(request(recent=["obsolete",q["id"]],params=dict(coach.WATER,givenUnit="mol",targetUnit="mol")))
            self.assertEqual(model.call_args.args[1]["avoidReactions"],[q["balanced"]])
            amount=x["params"]["given"]
            self.assertEqual(amount%2,0)
            self.assertNotEqual(amount,4)
            self.assertIn(f"{amount} mol of Al",x["question"])
            self.assertIn("number of moles of Cu",x["question"])
            self.assertEqual(practice.compute(x["params"],amount),amount//2*3)
    def test_group(self):
        x=practice.build("Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O","Ca(OH)₂","CaCl₂",74,"g","mol")
        self.assertEqual(x["params"]["sourceMass"],74)
        with self.assertRaises(ValueError):
            practice.exercise("old:example:g:4")
if __name__=="__main__":unittest.main()
