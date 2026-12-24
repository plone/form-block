from OFS.Application import AppInitializer
from plone.app.contenttypes.testing import PLONE_APP_CONTENTTYPES_FIXTURE
from plone.app.robotframework.testing import REMOTE_LIBRARY_BUNDLE_FIXTURE
from plone.app.testing import applyProfile
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.testing.zope import WSGI_SERVER_FIXTURE
from Products.CMFPlone.tests.utils import MockMailHost
from Products.MailHost.interfaces import IMailHost
from typing import Any
from zope.component import getSiteManager

import demo


class Layer(PloneSandboxLayer):
    defaultBases = (PLONE_APP_CONTENTTYPES_FIXTURE,)

    def setUpZope(self, app: Any, configurationContext: Any) -> None:
        # Load any other ZCML that is required for your tests.
        # The z3c.autoinclude feature is disabled in the Plone fixture base
        # layer.
        import plone.restapi

        self.loadZCML(package=plone.restapi)
        self.loadZCML(package=demo)

    def setUpPloneSite(self, portal: Any) -> None:
        applyProfile(portal, "demo:default")


FIXTURE = Layer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="DemoLayer:IntegrationTesting",
)


FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="DemoLayer:FunctionalTesting",
)


class AcceptanceLayer(PloneSandboxLayer):
    """Site used by the acceptance tests of the Volto and Aurora apps.

    It is a Volto site, with blocks, and plone.formblock installed. It keeps the
    emails instead of sending them.
    The frontends run in seamless mode, as in production, so the test Zope
    needs a virtual host monster.
    """

    defaultBases = (FIXTURE,)

    def setUpZope(self, app: Any, configurationContext: Any) -> None:
        """Add the virtual host monster that the frontends' proxy relies on.

        :param app: The Zope application root.
        :param configurationContext: The ZCML configuration context.
        """
        AppInitializer(app).install_virtual_hosting()

    def setUpPloneSite(self, portal: Any) -> None:
        """Apply Volto's profile, then the add-on's again on top of it.

        :param portal: The Plone site.
        """
        applyProfile(portal, "plone.volto:default")
        applyProfile(portal, "plone.formblock:default")
        # Keep the emails that the forms send: the tests read them with the
        # keyword `get_the_last_sent_email` of the robot server.
        portal.MailHost = mailhost = MockMailHost("MailHost")
        sm = getSiteManager(context=portal)
        sm.unregisterUtility(provided=IMailHost)
        sm.registerUtility(mailhost, provided=IMailHost)


ACCEPTANCE_FIXTURE = AcceptanceLayer()

# The acceptance site without the servers, so pytest checks what the layer
# sets up (tests/acceptance).
ACCEPTANCE_INTEGRATION_TESTING = IntegrationTesting(
    bases=(ACCEPTANCE_FIXTURE,),
    name="DemoLayer:AcceptanceIntegrationTesting",
)

# Not listed in the pytest fixtures (tests/conftest.py): only the robot server
# loads it, and the settings its tests change must not reach the other tests.
ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(
        ACCEPTANCE_FIXTURE,
        REMOTE_LIBRARY_BUNDLE_FIXTURE,
        WSGI_SERVER_FIXTURE,
    ),
    name="DemoLayer:AcceptanceTesting",
)
