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
