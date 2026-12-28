"""The export of one form of a page that has two forms."""

from copy import deepcopy
from io import StringIO

import csv
import pytest


@pytest.fixture
def document_blocks(document_blocks) -> dict:
    return {
        **document_blocks,
        "other-form": deepcopy(document_blocks["form-id"]),
    }


class TestExportBlock:
    @pytest.fixture(autouse=True)
    def _set_up(self, portal, submit_form):
        self.url = "/document"
        for block_id, message in (("form-id", "First"), ("other-form", "Second")):
            response = submit_form(
                path=self.url,
                data={"data": {"message": message}, "block_id": block_id},
                commit=True,
            )
            assert response.status_code == 200

    @pytest.mark.parametrize(
        "query,expected",
        [
            ("?block_id=form-id", ["First"]),
            ("?block_id=other-form", ["Second"]),
            ("", ["First", "Second"]),
        ],
    )
    def test_export(self, manager_request, query: str, expected: list[str]):
        response = manager_request.get(f"{self.url}/@form-data-export{query}")
        rows = [*csv.DictReader(StringIO(response.text))]
        assert sorted(row["Message"] for row in rows) == expected
