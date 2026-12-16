import unittest
from unittest.mock import patch
import coach
import practice

def sample(**changes):
    row=dict(equation="2NaHCO3 -> Na2CO3 + CO2 + H2O",source="NaHCO3",target="CO2",given=16.8,
             question="A baking mixture contains [given]. What [ask] forms during decomposition?")
    return dict(row,**changes)

def request(**change):
    return dict(dict(params=coach.WATER.copy(),equation=coach.EXAMPLE["equation"],problem=coach.EXAMPLE["problem"],
                     attempt="I used 4 g as 4 mol.",diagnosis="Did not convert mass to moles.",
                     reflection="I should divide by molar mass.",recent=[]),**change)

class GenerationTests(unittest.TestCase):
    def test_problem_context_and_answer(self):
        with patch.object(coach,"ai",return_value={"candidates":[sample()]}) as model:
            q=coach.new_practice(request())
            self.assertEqual(model.call_count,1)
            self.assertEqual(model.call_args.args[1]["studentReflection"],request()["reflection"])
            for key in ("attempt","problem","diagnosis"):
                self.assertEqual(model.call_args.args[1][key],request()[key])
        self.assertIn("16.8 g of NaHCO₃",q["question"])
        self.assertIn("mass of CO₂",q["question"])
        self.assertNotIn("answer",q)
        self.assertEqual(q["params"]["sourceMass"],84.01)
        self.assertEqual(q["params"]["targetMass"],44.01)
        self.assertEqual(practice.exercise(q["id"])["params"],q["params"])
        with patch.object(coach,"ai",return_value={"valid":True,"feedback":"verified"}) as model:
            d=dict(mode="practice",practiceId=q["id"],answer="4.40",reason="16.8/84.01 * 1/2 * 44.01",local=True)
            self.assertTrue(coach.check(d)["ok"])
            self.assertEqual(model.call_args.args[1]["verifiedTarget"],"4.40 g")
            self.assertEqual(model.call_args.args[1]["equation"],q["balanced"])
            self.assertFalse(coach.check(dict(d,answer="8.80"))["ok"])
            self.assertFalse(coach.check(dict(d,answer="4.40 mol"))["ok"])

    def test_bad_candidates(self):
        for bad in (sample(equation="NaHCO3 -> Na2CO3 + CO2 + H2O"),sample(given=4),
                    sample(given=-3),sample(source="CO2"),sample(target="H2"),
                    sample(question="The answer is 5. Enter the answer."),
                    sample(equation="O2 + 2H2 -> 2H2O",source="H2",target="H2O"),
                    sample(equation="H2 + Qq -> H2Qq",source="H2",target="H2Qq")):
            with patch.object(coach,"ai",return_value={"candidates":[bad]}):
                with self.assertRaises(coach.CoachError):
                    coach.new_practice(request())
        with patch.object(coach,"ai",side_effect=coach.CoachError("TAMU error")):
            with self.assertRaisesRegex(coach.CoachError,"TAMU error"):
                coach.new_practice(request())

    def test_variety_and_units(self):
        with patch.object(coach,"ai",return_value={"candidates":[sample()]}) as model:
            q=coach.new_practice(request())
            other=sample(equation="2Al + 3CuCl2 -> 2AlCl3 + 3Cu",source="Al",target="Cu",given=0.75,
                         question="When [given] reacts with copper chloride, what [ask] is produced?")
            model.return_value={"candidates":[sample(given=29.4),other]}
            x=coach.new_practice(request(recent=["obsolete",q["id"]],params=dict(coach.WATER,givenUnit="mol",targetUnit="mol")))
            self.assertEqual(model.call_args.args[1]["avoidReactions"],[q["balanced"]])
            self.assertIn("0.750 mol of Al",x["question"])
            self.assertIn("number of moles of Cu",x["question"])
            self.assertEqual(practice.compute(x["params"],0.75),1.125)
    def test_group(self):
        x=practice.build("Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O","Ca(OH)₂","CaCl₂",25,"g","mol")
        self.assertEqual(x["params"]["sourceMass"],74.10)
        with self.assertRaises(ValueError):
            practice.exercise("old:example:g:4")
if __name__=="__main__":unittest.main()
