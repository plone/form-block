from plone.formblock.utils import generate_email_token

import pytest


@pytest.fixture
def block_settings() -> dict:
    """Settings of the form block that a test can override."""
    return {}


@pytest.fixture
def document_blocks(block_settings) -> dict:
    return {
        "form-id": {
            "@type": "schemaForm",
            "title": "Contact",
            "send": False,
            "send_confirmation": True,
            "confirmation_recipients": "${email}",
            "sender": "noreply@plone.org",
            "sender_name": "${name}",
            "subject": "Test ${name}",
            "mail_header": {"data": "<p>Dear ${name}</p>"},
            "mail_footer": {"data": "<p>The team</p>"},
            "schema": {
                "fieldsets": [
                    {
                        "id": "default",
                        "title": "Default",
                        "fields": ["name", "email"],
                    },
                ],
                "properties": {
                    "name": {"title": "Name <1>"},
                    "email": {"title": "Email"},
                },
                "required": [],
            },
            **block_settings,
        },
    }


class TestConfirmation:
    name = "<b>x</b><a href='http://example.net'>click</a>"
    email = "visitor@example.net"

    @pytest.fixture(autouse=True)
    def _set_up(self, portal, submit_form, get_messages, get_messages_rcpt):
        self.submit_form = submit_form
        self.get_messages = get_messages
        self.get_messages_rcpt = get_messages_rcpt

    def submit(self, otp: str | None = None, **data):
        payload = {
            "block_id": "form-id",
            "data": {"name": self.name, "email": self.email, **data},
        }
        if otp is not None:
            payload["otp"] = otp
        return self.submit_form(path="/document", data=payload, commit=True)

    def test_verified_address_gets_escaped_values(self, get_msg_body):
        otp = generate_email_token("form-id", self.email)
        assert self.submit(otp=otp).status_code == 200
        messages = self.get_messages()
        assert len(messages) == 1
        assert messages[0]["To"] == self.email
        body = get_msg_body(messages[0], "text/html")
        assert "Name &lt;1&gt;</th>" in body
        assert "Dear &lt;b&gt;x&lt;/b&gt;" in body
        assert "<b>" not in body
        assert "<a " not in body

    @pytest.mark.parametrize("otp", [None, "", "000", "abcdef"])
    def test_unverified_address_gets_no_values(self, get_msg_body, otp):
        assert self.submit(otp=otp).status_code == 200
        messages = self.get_messages()
        assert len(messages) == 1
        msg = messages[0]
        assert msg["To"] == self.email
        assert msg["Subject"] == "Test"
        assert msg["From"] == "Plone test site <noreply@plone.org>"
        for content_type in ("text/html", "text/plain"):
            body = get_msg_body(msg, content_type)
            assert "Dear" in body
            assert "The team" in body
            assert "click" not in body
            assert "example.net" not in body

    def test_code_is_only_valid_for_its_address(self, get_msg_body):
        otp = generate_email_token("form-id", "other@example.net")
        self.submit(otp=otp)
        assert "click" not in get_msg_body(self.get_messages()[0], "text/html")

    @pytest.mark.parametrize(
        "email",
        [
            "a@example.net,b@example.net",
            "a@example.net;b@example.net",
            "a@example.net\r\nBcc: b@example.net",
            "Name <a@example.net>",
            "not an address",
        ],
    )
    def test_only_one_address_is_accepted(self, email):
        assert self.submit(email=email).status_code == 200
        assert self.get_messages() == []

    def test_messages_to_unverified_address_are_limited(self):
        for _ in range(8):
            assert self.submit().status_code == 200
        assert len(self.get_messages()) == 5

    @pytest.mark.parametrize(
        "block_settings", [{"confirmation_recipients": "office@example.org"}]
    )
    def test_address_set_in_block_gets_values(self, get_msg_body):
        self.submit()
        msg = self.get_messages()[0]
        assert msg["To"] == "office@example.org"
        assert "click" in get_msg_body(msg, "text/html")

    def test_line_breaks_in_values(self):
        otp = generate_email_token("form-id", self.email)
        response = self.submit(otp=otp, name="A\r\nBcc: b@example.net")
        assert response.status_code == 200
        msg = self.get_messages()[0]
        assert msg["Subject"] == "Test A Bcc: b@example.net"
        assert msg["Bcc"] is None


class TestBcc:
    @pytest.fixture
    def block_settings(self) -> dict:
        return {
            "send": True,
            "send_confirmation": False,
            "recipients": "office@example.org",
            "bcc": "archive@example.org;${email}",
        }

    @pytest.fixture(autouse=True)
    def _set_up(self, portal, submit_form, get_messages_rcpt):
        self.submit_form = submit_form
        self.get_messages_rcpt = get_messages_rcpt

    @pytest.mark.parametrize("verified", [True, False])
    def test_submitted_bcc_needs_verification(self, verified):
        email = "visitor@example.net"
        otp = generate_email_token("form-id", email) if verified else ""
        self.submit_form(
            path="/document",
            data={"block_id": "form-id", "data": {"email": email}, "otp": otp},
            commit=True,
        )
        recipients = self.get_messages_rcpt()[0]
        assert "archive@example.org" in recipients
        assert (email in recipients) is verified
