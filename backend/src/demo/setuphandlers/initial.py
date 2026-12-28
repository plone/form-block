from demo import logger
from pathlib import Path
from plone import api
from plone.exportimport import importers
from Products.GenericSetup.tool import SetupTool


AURORA_CONTENT_FOLDER = Path(__file__).parent / "aurora"
VOLTO_CONTENT_FOLDER = Path(__file__).parent / "volto"


def create_volto_content(portal_setup: SetupTool) -> None:
    """Import content available at the volto folder."""
    portal = api.portal.get()
    importer = importers.get_importer(portal)
    for line in importer.import_site(VOLTO_CONTENT_FOLDER):
        logger.info(line)


def create_aurora_content(portal_setup: SetupTool) -> None:
    """Import content available at the aurora folder."""
    portal = api.portal.get()
    importer = importers.get_importer(portal)
    for line in importer.import_site(AURORA_CONTENT_FOLDER):
        logger.info(line)
