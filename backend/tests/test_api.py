"""Small API smoke tests that do not load the TensorFlow model."""
import os
import tempfile
import unittest
from pathlib import Path

_test_database = tempfile.TemporaryDirectory(prefix="dermalens-api-tests-")
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_test_database.name, 'users.sqlite3')}"
os.environ["SECRET_KEY"] = "local-test-secret-only"
os.environ["CORS_ORIGINS"] = "http://192.168.1.50:5173"
os.environ["DERMALENS_SKIP_MODEL_LOAD"] = "1"

import app as api  # noqa: E402


class DermaLensApiTests(unittest.TestCase):
    def setUp(self):
        api.app.config.update(TESTING=True)
        with api.app.app_context():
            api.db.drop_all()
            api.db.create_all()
        self.client = api.app.test_client()

    def test_health_endpoint_is_available_without_loading_the_model(self):
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["status"], "ok")
        self.assertFalse(response.get_json()["model_loaded"])

    def test_signup_starts_a_session_and_stores_a_password_hash(self):
        response = self.client.post(
            "/auth/signup",
            json={"name": "Test Person", "email": "TEST@example.com", "password": "safe-test-password"},
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.get_json()["user"]["name"], "Test Person")
        self.assertEqual(self.client.get("/auth/me").status_code, 200)
        with api.app.app_context():
            user = api.db.session.execute(
                api.db.select(api.User).where(api.User.email == "test@example.com")
            ).scalar_one()
            self.assertNotEqual(user.password_hash, "safe-test-password")

    def test_login_rejects_wrong_password_then_signout_clears_session(self):
        self.client.post(
            "/auth/signup",
            json={"name": "Test Person", "email": "test@example.com", "password": "safe-test-password"},
        )
        self.client.post("/auth/logout")

        wrong_password = self.client.post(
            "/auth/login", json={"email": "test@example.com", "password": "incorrect-password"}
        )
        self.assertEqual(wrong_password.status_code, 401)

        correct_password = self.client.post(
            "/auth/login", json={"email": "test@example.com", "password": "safe-test-password"}
        )
        self.assertEqual(correct_password.status_code, 200)
        self.assertEqual(self.client.get("/auth/me").status_code, 200)

        self.client.post("/auth/logout")
        self.assertEqual(self.client.get("/auth/me").status_code, 401)

    def test_cors_preflight_allows_the_configured_wifi_and_loopback_origins(self):
        for origin in ("http://192.168.1.50:5173", "http://127.0.0.1:5173"):
            with self.subTest(origin=origin):
                response = self.client.options(
                    "/auth/login",
                    headers={"Origin": origin, "Access-Control-Request-Method": "POST"},
                )
                self.assertEqual(response.headers.get("Access-Control-Allow-Origin"), origin)


if __name__ == "__main__":
    unittest.main()
