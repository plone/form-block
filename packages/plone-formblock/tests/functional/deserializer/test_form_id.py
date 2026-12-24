"""The id that a form of a Plone Aurora page gets when it is saved."""

from plone.formblock.restapi.deserializer.blocks import FormBlockDeserializer

import pytest


class TestFormId:
    @pytest.fixture(autouse=True)
    def _set_up(self):
        self.deserializer = FormBlockDeserializer(None, None)

    def test_adds_an_id_to_a_plate_node(self):
        node = {"@type": "schemaForm", "type": "ploneBlock"}
        assert self.deserializer(node)["id"]

    def test_ids_are_unique(self):
        ids = {
            self.deserializer({"@type": "schemaForm", "type": "ploneBlock"})["id"]
            for _ in range(2)
        }
        assert len(ids) == 2

    def test_keeps_the_id_of_a_plate_node(self):
        node = {"@type": "schemaForm", "type": "ploneBlock", "id": "form"}
        assert self.deserializer(node)["id"] == "form"

    def test_leaves_other_forms_alone(self):
        """A form in the ``blocks`` of a page has its key as id."""
        assert "id" not in self.deserializer({"@type": "schemaForm"})
