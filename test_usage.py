import tempfile, unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch
import usage, tamu_client, coach

class UsageTests(unittest.TestCase):
    def setUp(self):
        directory=tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        db=patch.object(usage,"DATABASE",Path(directory.name)/"test.db")
        db.start()
        self.addCleanup(db.stop)
        usage.current.set(None)

    def test_read_and_local(self):
        fake={"usage":{"input_tokens":203,"output_tokens":12,
              "input_tokens_details":{"cached_tokens":100},
              "output_tokens_details":{"reasoning_tokens":5}},
              "output":[{"type":"message","content":[{"type":"output_text","text":'{"problem":"a","solution":"b"}'}]}]}
        with patch.object(tamu_client,"request",return_value=fake),patch.object(coach,"configuration",return_value=("test","example")):
            coach.read_photos({"problem":"data:image/jpeg;base64,"+"a"*32})
        self.assertEqual(usage.current.get()["request"],dict(input=203,output=12,calls=1,missing=0))
        coach.analyze(dict(coach.EXAMPLE,local=True))
        self.assertEqual(usage.aggregate(),dict(input=203,output=12,calls=1,missing=0))

    def test_no_text_and_incomplete(self):
        with patch.object(tamu_client,"request",return_value={"usage":{"input_tokens":30}}):
            with self.assertRaises(tamu_client.GatewayError):
                tamu_client.generate_reply("test","model",[],100)
        self.assertEqual(usage.aggregate(),dict(input=30,output=0,calls=1,missing=1))

    def test_billing_fields(self):
        d=usage.public_billing({"tokens_in":1223,"tokens_out":500,"budget":700,"usage":0.125,"billing_group":"private","monthly_tokens_in":False})
        self.assertNotIn("billing_group",d)
        self.assertIsNone(d["monthly_tokens_in"])
        self.assertEqual(d["usage"],0.125)

    def test_concurrent(self):
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(usage.record,[{"input_tokens":100,"output_tokens":125}]*12))
        self.assertEqual(usage.aggregate(),dict(input=1200,output=1500,calls=12,missing=0))
        self.assertIsNone(usage.current.get())

