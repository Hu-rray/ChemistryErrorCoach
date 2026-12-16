import io
import json
import unittest
from unittest.mock import patch

import server


def response(**data):
    body = io.BytesIO(json.dumps(data).encode())
    body.status = 200
    return body


class LauncherTests(unittest.TestCase):
    @patch("server.http.client.HTTPConnection")
    def test_reuse_current_server(self, connection):
        conn = connection.return_value
        conn.getresponse.return_value = response(app=server.APP, build=server.BUILD)
        self.assertTrue(server.running_server())
        conn.request.assert_called_once_with("GET", "/healthz")

    @patch("server.http.client.HTTPConnection")
    def test_replace_old_server(self, connection):
        conn = connection.return_value
        for version in ({}, {"build": "old"}):
            conn.getresponse.side_effect = [response(app=server.APP, **version), response(stopped=True)]
            self.assertFalse(server.running_server())
            self.assertEqual(conn.request.call_args.args[:2], ("POST", "/api/stop"))

    @patch("server.http.client.HTTPConnection")
    def test_never_stop_another_application(self, connection):
        conn = connection.return_value
        conn.getresponse.return_value = response(app="Other")
        with self.assertRaises(RuntimeError):
            server.running_server()
        conn.request.assert_called_once_with("GET", "/healthz")
