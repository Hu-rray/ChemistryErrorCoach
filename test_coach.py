import unittest
from unittest.mock import patch
import coach

class CoachTests(unittest.TestCase):
    def test_local(self):
        a=coach.analyze(dict(coach.EXAMPLE,local=True))
        self.assertFalse(a["correct"])
        self.assertNotIn("practice",a)
        self.assertEqual(a["initial"],"72.0 g")
        self.assertEqual(a["options"][a["answerIndex"]],"Grams of hydrogen")
        p=a["params"]
        for mode,value,ok in [("revise","36.0",True),("revise","36 mol",False)]:
            r=coach.check(dict(params=p,local=True,mode=mode,answer=value,reason="Divide by molar mass and use the 2:2 ratio."))
            self.assertEqual(r["ok"],ok)
            if not ok:self.assertFalse(r["answer"])
    def test_explanation(self):
        a=coach.analyze(dict(coach.EXAMPLE,solution="36.0 g H₂O",local=True))
        self.assertTrue(a["correct"])
        for text,ok in [("I guessed.",False),("Divide by molar mass. The mole ratio is 1:1.",True)]:
            self.assertEqual(coach.check(dict(mode="explain",reason=text,params=a["params"],local=True))["ok"],ok)
    def test_two_hints_then_guided_review(self):
        data=dict(mode="explain",params=coach.WATER.copy(),local=True,reason="I guessed.")
        shown=[]
        for count in range(2):
            attempt=coach.check(dict(data,shownHints=shown))
            self.assertFalse(attempt["ok"])
            self.assertFalse(attempt["answer"])
            self.assertNotIn("guided",attempt)
            self.assertNotIn(attempt["nextHint"],shown)
            shown.append(attempt["nextHint"])
        taught=coach.check(dict(data,shownHints=shown))
        self.assertTrue(taught["guided"])
        self.assertFalse(taught["ok"])
        self.assertNotIn("nextHint",taught)
        self.assertIn("36.0 g",taught["feedback"])
        self.assertIn("2/2",taught["feedback"])
        good=coach.check(dict(data,shownHints=shown,reason="Divide by molar mass. The ratio is 2:2."))
        self.assertTrue(good["ok"])
        self.assertNotIn("guided",good)

    def test_model_explanation_only_after_both_hints(self):
        data=dict(mode="explain",params=coach.WATER.copy(),question="Why use this mole ratio?",
                  equation=coach.EXAMPLE["equation"],reason="Because it is blue.")
        with patch.object(coach,"ai") as model:
            model.return_value=dict(valid=False,feedback="Think about units.",nextHint="Read the coefficients.")
            first=coach.check(data)
            self.assertEqual(first["nextHint"],"Read the coefficients.")
            self.assertNotIn("modelExplanation",model.call_args.args[0])
            shown=[first["nextHint"]]
            second=coach.check(dict(data,shownHints=shown))
            self.assertNotEqual(second["nextHint"],first["nextHint"])
            shown.append(second["nextHint"])
            model.return_value=dict(valid=False,modelExplanation="Equal coefficients mean equal moles.")
            taught=coach.check(dict(data,shownHints=shown))
            self.assertIn("modelExplanation",model.call_args.args[0])
            self.assertEqual(model.call_args.args[1]["question"],data["question"])
            self.assertEqual(taught["feedback"],model.return_value["modelExplanation"])
            self.assertTrue(taught["guided"])
            self.assertEqual(taught["answer"],"36.0 g")
            model.return_value=dict(valid=True,feedback="Correct.")
            good=coach.check(dict(data,shownHints=shown))
            self.assertTrue(good["ok"])
            self.assertNotIn("guided",good)

    def test_unsure_and_unreadable_evaluation(self):
        data=dict(mode="explain",params=coach.WATER.copy(),unsure=True)
        with patch.object(coach,"ai",side_effect=coach.CoachError("No explanation")) as model:
            first=coach.check(data)
            second=coach.check(dict(data,shownHints=[first["nextHint"]]))
            model.assert_not_called()
            result=coach.check(dict(data,shownHints=[first["nextHint"],second["nextHint"]]))
            self.assertTrue(result["guided"])
            self.assertIn("36.0 g",result["feedback"])
            self.assertEqual(model.call_count,1)
        for invalid in (["one","two","three"],[1],None):
            with self.assertRaises(coach.CoachError):
                coach.check(dict(data,shownHints=invalid))

    def test_revisions_do_not_unlock_guided_review(self):
        result=coach.check(dict(mode="revise",local=True,params=coach.WATER.copy(),
                                reason="I guessed.",answer="72",shownHints=["one","two"]))
        self.assertFalse(result["ok"])
        self.assertNotIn("guided",result)
        self.assertNotIn("nextHint",result)

    def test_conversion(self):
        p=dict(coach.WATER,sourceCoef=1,targetCoef=2,sourceMass=32)
        self.assertEqual(coach.compute(p,32),36)
        p.update(givenUnit="mol",targetUnit="mol")
        self.assertEqual(coach.compute(p,3),6)
    def test_ambiguous(self):
        with self.assertRaises(coach.CoachError):
            coach.analyze(dict(coach.EXAMPLE,local=True,solution="[?] g"))
    def test_image(self):
        with patch.object(coach,"ai",return_value=coach.EXAMPLE):
            self.assertEqual(coach.read_photos({"problem":"data:image/jpeg;base64,"+"A"*60})["solution"],coach.EXAMPLE["solution"])
    def test_practice_transcription(self):
        url="data:image/jpeg;base64,"+"A"*60
        data=dict(photo=url,targetUnit="g",problem="not for transcription")
        for value,unit,expected in [("54.0","g","54.0"),("72","g","72"),("54","mol",""),("","g",""),("54?","g","")]:
            with patch.object(coach,"ai",return_value=dict(solution="6 / 2 = [?]",answer=value,unit=unit)) as fake:
                self.assertEqual(coach.read_practice(data),dict(solution="6 / 2 = [?]",answer=expected))
                self.assertEqual(fake.call_args.args[1],{})
                self.assertEqual(fake.call_args.args[2],[("Practice work",url)])
        with patch.object(coach,"ai") as fake:
            with self.assertRaises(coach.CoachError): coach.read_practice({"photo":"wrong"})
            fake.assert_not_called()
        with self.assertRaises(coach.CoachError):
            coach.check(dict(mode="practice",local=True,params=coach.WATER.copy(),reason="6/2 = [?]",answer="54"))
if __name__=="__main__":unittest.main()
