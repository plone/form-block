from AccessControl.SecurityManagement import newSecurityManager
from demo.interfaces import IBrowserLayer
from Products.CMFPlone.factory import addPloneSite
from Testing.makerequest import makerequest
from zope.component.hooks import setSite
from zope.interface import directlyProvidedBy
from zope.interface import directlyProvides

import os
import transaction


truthy = frozenset(("t", "true", "y", "yes", "on", "1"))


def asbool(s: str | bool | None) -> bool:
    """Return the boolean value ``True`` if the case-lowered value of string
    input ``s`` is a :term:`truthy string`. If ``s`` is already one of the
    boolean values ``True`` or ``False``, return it."""
    if s is None:
        return False
    if isinstance(s, bool):
        return s
    s = str(s).strip()
    return s.lower() in truthy


DELETE_EXISTING = asbool(os.getenv("DELETE_EXISTING"))

app = makerequest(globals()["app"])

request = app.REQUEST

ifaces = [IBrowserLayer]
for iface in directlyProvidedBy(request):
    ifaces.append(iface)

directlyProvides(request, *ifaces)

admin = app.acl_users.getUserById("admin")
admin = admin.__of__(app.acl_users)
newSecurityManager(None, admin)

sites = (
    (
        "aurora",
        {
            "title": "Form Block Demo",
            "distribution_name": "volto",
            "extension_ids": (
                "profile-demo:default",
                "profile-demo:aurora",
            ),
            "setup_content": False,
            "default_language": "en",
            "portal_timezone": "UTC",
        },
    ),
    (
        "volto",
        {
            "title": "Form Block Demo",
            "distribution_name": "volto",
            "extension_ids": (
                "profile-demo:default",
                "profile-demo:volto",
            ),
            "setup_content": False,
            "default_language": "en",
            "portal_timezone": "UTC",
        },
    ),
)

if DELETE_EXISTING:
    to_delete = [site_id for site_id, _ in sites if site_id in app.objectIds()]
    if to_delete:
        app.manage_delObjects(to_delete)
        transaction.commit()

for site_id, payload in sites:
    if site_id not in app.objectIds():
        # Each site starts from the application, not from the site created
        # before it, whose catalog would index it.
        setSite(None)
        site = addPloneSite(app, site_id, **payload)
        # With a distribution, `addPloneSite` applies only the profiles of the
        # distribution, and ignores `extension_ids`: apply them here.
        setup_tool = site["portal_setup"]
        for profile_id in payload["extension_ids"]:
            setup_tool.runAllImportStepsFromProfile(profile_id)
        transaction.commit()
    app._p_jar.sync()
