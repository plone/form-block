from datetime import datetime
from datetime import timedelta
from plone.formblock.utils import otp

import pytest


class TestOTP:
    uid = "form-id"
    email = "visitor@example.net"

    @pytest.fixture(autouse=True)
    def _set_up(self, portal):
        self.portal = portal

    def token_at(self, minutes: int) -> str:
        when = datetime.now() + timedelta(minutes=minutes)
        return otp._get_totp(self.uid, self.email).at(when)

    def test_token_is_valid(self):
        token = otp.generate_email_token(self.uid, self.email)
        assert otp.validate_email_token(self.uid, self.email, token) is True

    def test_address_case_is_ignored(self):
        token = otp.generate_email_token(self.uid, self.email)
        assert otp.validate_email_token(self.uid, self.email.upper(), token) is True

    @pytest.mark.parametrize(
        "minutes,valid", [(0, True), (-4, True), (-6, False), (6, False)]
    )
    def test_token_expires(self, minutes, valid):
        token = self.token_at(minutes)
        assert otp.validate_email_token(self.uid, self.email, token) is valid

    def test_token_is_bound_to_form_and_address(self):
        # The same text, split in another place, is another form and address
        token = otp.generate_email_token("form-idvisitor", "@example.net")
        assert otp.validate_email_token(self.uid, self.email, token) is False
