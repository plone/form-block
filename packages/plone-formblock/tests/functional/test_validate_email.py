from plone.formblock.utils import generate_email_token

import pytest
import re
import transaction


@pytest.fixture
def document_blocks() -> dict:
    schema = {
        "fieldsets": [{"id": "default", "title": "Default", "fields": ["email"]}],
        "properties": {"email": {"title": "Email"}},
        "required": [],
    }
    return {
        "form-id": {
            "@type": "schemaForm",
            "send_confirmation": True,
            "confirmation_recipients": "${email}",
            "schema": schema,
        },
        "no-confirmation": {
            "@type": "schemaForm",
            "send_confirmation": False,
            "confirmation_recipients": "${email}",
            "schema": schema,
        },
    }


class TestValidateEmail:
    email = "visitor@example.net"

    @pytest.fixture(autouse=True)
    def _set_up(self, portal, anon_request, get_messages):
        self.request = anon_request
        self.get_messages = get_messages

    def ask_code(self, email: str = email, uid: str = "form-id"):
        response = self.request.post(
            "/document/@validate-email-address", json={"email": email, "uid": uid}
        )
        # Sync with the request, to see the messages it sent
        transaction.commit()
        return response

    def check_code(self, otp: str, email: str = email, uid: str = "form-id"):
        return self.request.post(
            "/document/@validate-email-token",
            json={"email": email, "uid": uid, "otp": otp},
        )

    def test_code_from_message_is_valid(self):
        assert self.ask_code().status_code == 204
        messages = self.get_messages()
        assert len(messages) == 1
        assert messages[0]["To"] == self.email
        content = messages[0].get_body(("html",)).get_content()
        otp = re.search(r'"token_text">(\d{6})<', content).group(1)
        assert self.check_code(otp).status_code == 204

    @pytest.mark.parametrize(
        "email",
        ["a@example.net,b@example.net", "Name <a@example.net>", "example.net", "", 1],
    )
    def test_invalid_address(self, email):
        assert self.ask_code(email=email).status_code == 400
        assert self.get_messages() == []

    @pytest.mark.parametrize("uid", ["unknown", "no-confirmation", "", 1])
    def test_form_does_not_use_address(self, uid):
        assert self.ask_code(uid=uid).status_code == 400
        assert self.get_messages() == []

    def test_messages_are_limited(self):
        statuses = [self.ask_code().status_code for _ in range(6)]
        assert statuses == [204] * 5 + [429]
        assert len(self.get_messages()) == 5

    def test_failed_attempts_are_limited(self):
        otp = generate_email_token("form-id", self.email)
        wrong = "000000" if otp != "000000" else "111111"
        for _ in range(10):
            assert self.check_code(wrong).status_code == 400
        # Even the right code is now refused
        assert self.check_code(otp).status_code == 400
