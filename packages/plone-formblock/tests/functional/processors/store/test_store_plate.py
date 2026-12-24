"""A form inside the Plate document of a Plone Aurora page.

The page has one block, ``main``, and the form is a node of its value.
"""

from io import StringIO

import csv
import pytest


@pytest.fixture
def document_blocks(document_blocks) -> dict:
    form = {
        **document_blocks["form-id"],
        "type": "ploneBlock",
        "id": "form-id",
        "children": [{"text": ""}],
    }
    return {
        "main": {
            "@type": "plate",
            "value": [
                {"type": "title", "children": [{"text": "Contact"}]},
                {
                    "type": "grid",
                    "children": [{"type": "column", "children": [form]}],
                },
            ],
        }
    }


class TestDataStorePlate:
    @pytest.fixture(autouse=True)
    def _set_up(self, portal):
        self.url = "/document"

    @pytest.fixture
    def submission(self, submit_form):
        return submit_form(
            path=self.url,
            data={
                "data": {"message": "Hello", "foo": "skip this"},
                "block_id": "form-id",
            },
            commit=True,
        )

    def test_submit(self, submission):
        assert submission.status_code == 200

    def test_unknown_block(self, submit_form):
        response = submit_form(
            path=self.url, data={"data": {"message": "Hello"}, "block_id": "other"}
        )
        assert response.status_code == 400

    def test_list(self, submission, export_data):
        items = export_data(self.url).json()["items"]
        assert [item["message"] for item in items] == [
            {"label": "Message", "value": "Hello"}
        ]

    def test_export(self, submission, export_csv):
        rows = [*csv.reader(StringIO(export_csv(self.url).text))]
        assert rows[0] == ["Message", "date"]
        assert rows[1][0] == "Hello"

    def test_clear(self, submission, clear_data, export_data):
        assert clear_data(self.url).status_code == 204
        assert export_data(self.url).json()["items"] == []
