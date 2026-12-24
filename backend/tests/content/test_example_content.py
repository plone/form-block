"""The example content of the two demo sites."""

from importlib.metadata import version
from packaging.version import Version
from plone import api
from plone.exportimport.importers.base import BaseImporter
from plone.formblock.utils import get_blocks
from typing import Any

import pytest


FACTORIES = {
    "File Upload",
    "checkbox_group",
    "hidden",
    "label_boolean_field",
    "label_choice_field",
    "label_date_field",
    "label_datetime_field",
    "label_email",
    "label_text_field",
    "number",
    "radio_group",
    "static_text",
    "textarea",
    "time",
}

CAPTCHAS = {
    "/captchas/captcha-hcaptcha": "hcaptcha",
    "/captchas/captcha-honeypot": "honeypot",
    "/captchas/captcha-no-robots": "norobots-captcha",
    "/captchas/captcha-recaptcha": "recaptcha",
}


def get_forms(content: Any) -> list[dict]:
    return [
        block
        for block in get_blocks(content).values()
        if block.get("@type") == "schemaForm"
    ]


needs_plone_62 = pytest.mark.skipif(
    Version(version("Products.CMFPlone")) < Version("6.2"),
    reason="Plone Aurora needs Plone 6.2",
)


@pytest.mark.parametrize(
    "profile", ["volto", pytest.param("aurora", marks=needs_plone_62)]
)
class TestExampleContent:
    @pytest.fixture(autouse=True)
    def _setup(self, portal: Any, profile: str, monkeypatch) -> None:
        # The importers commit now and then, which would outlive the test.
        monkeypatch.setattr(BaseImporter, "intermediate_commits", False, raising=False)
        self.portal = portal
        with api.env.adopt_roles(["Manager"]):
            setup_tool = api.portal.get_tool("portal_setup")
            setup_tool.runAllImportStepsFromProfile(f"demo:{profile}")

    def test_blocks_are_of_the_frontend(self, profile: str) -> None:
        blocks = api.content.get("/event-registration").blocks
        types = {block["@type"] for block in blocks.values()}
        assert ("plate" in types) is (profile == "aurora")
        assert ("title" in types) is (profile == "volto")

    def test_front_page_has_a_form(self, profile: str) -> None:
        assert len(get_forms(self.portal)) == 1

    def test_every_field_type_has_an_example(self, profile: str) -> None:
        (form,) = get_forms(api.content.get("/event-registration"))
        factories = {
            field["factory"] for field in form["schema"]["properties"].values()
        }
        assert factories == FACTORIES
        assert len(form["schema"]["fieldsets"]) == 2

    @pytest.mark.parametrize("path,captcha", CAPTCHAS.items())
    def test_every_captcha_has_an_example(
        self, profile: str, path: str, captcha: str
    ) -> None:
        (form,) = get_forms(api.content.get(path))
        assert form["captcha"] == captcha

    def test_pages_are_published(self, profile: str) -> None:
        states = {
            path: api.content.get_state(api.content.get(path))
            for path in ("/event-registration", "/captchas", *CAPTCHAS)
        }
        assert set(states.values()) == {"published"}
