from pathlib import Path
from plone.formblock.testing import FUNCTIONAL_TESTING
from plone.formblock.testing import INTEGRATION_TESTING
from pytest_plone import fixtures_factory

import pytest


pytest_plugins = ["pytest_plone"]


globals().update(
    fixtures_factory((
        (FUNCTIONAL_TESTING, "functional"),
        (INTEGRATION_TESTING, "integration"),
    ))
)


@pytest.fixture(autouse=True)
def reset_throttles():
    """Forget the messages and attempts of the previous test."""
    from plone.formblock.utils.email import unverified_messages
    from plone.formblock.utils.otp import failed_attempts

    unverified_messages.clear()
    failed_attempts.clear()


@pytest.fixture(scope="session")
def resources_path() -> Path:
    tests_folder = Path(__file__).parent
    return tests_folder / "_resources"


@pytest.fixture(scope="session")
def resource_file(resources_path: Path):
    def func(filename: str) -> Path:
        return resources_path / filename

    return func


@pytest.fixture
def form_data_store_factory(portal, http_request):
    from plone.formblock.datamanager.catalog import FormDataStore

    def factory(context=None, block_id=""):
        if context is None:
            context = portal
        request = http_request
        data_store = FormDataStore(context, request)
        data_store._block_id = block_id
        return data_store

    return factory
