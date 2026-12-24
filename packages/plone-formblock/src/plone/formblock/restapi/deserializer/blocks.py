from plone.dexterity.interfaces import IDexterityContent
from plone.restapi.bbb import IPloneSiteRoot
from plone.restapi.interfaces import IBlockFieldDeserializationTransformer
from Products.PortalTransforms.transforms.safe_html import SafeHTML
from zope.component import adapter
from zope.interface import implementer
from zope.publisher.interfaces.browser import IBrowserRequest

import uuid


# The type of a Plate node that holds a block, in a Plone Aurora page
PLONE_BLOCK_NODE = "ploneBlock"


class FormBlockDeserializerBase:
    """FormBlockDeserializerBase."""

    order = 100

    block_type = "schemaForm"

    def __init__(self, context, request):
        self.context = context
        self.request = request

    def __call__(self, value):
        """Scrub the send_message field, and give the form an id if it needs one.

        Submissions and stored data refer to a form by its id. A form in the
        ``blocks`` of a page has one, its key; a form in the Plate document of a
        Plone Aurora page has one only if its node does.
        """
        if value.get("type") == PLONE_BLOCK_NODE and not value.get("id"):
            value["id"] = str(uuid.uuid4())
        if value.get("send_message", ""):
            transform = SafeHTML()
            value["send_message"] = transform.scrub_html(value["send_message"])
        return value


@adapter(IDexterityContent, IBrowserRequest)
@implementer(IBlockFieldDeserializationTransformer)
class FormBlockDeserializer(FormBlockDeserializerBase):
    """Deserializer for content-types that implements IBlocks behavior"""


@adapter(IPloneSiteRoot, IBrowserRequest)
@implementer(IBlockFieldDeserializationTransformer)
class FormBlockDeserializerRoot(FormBlockDeserializerBase):
    """Deserializer for site root"""
