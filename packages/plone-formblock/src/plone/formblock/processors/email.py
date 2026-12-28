from email.message import EmailMessage
from plone import api
from plone.formblock.interfaces import FormSubmissionContext
from plone.formblock.interfaces import IFormSubmissionProcessor
from plone.formblock.interfaces import SchemaFormBlock
from plone.formblock.utils import email as utils
from Products.MailHost.MailHost import MailHost
from zExceptions import BadRequest
from zope.component import adapter
from zope.interface import implementer

import html
import logging


logger = logging.getLogger(__name__)


def template_vars_from_block(block: SchemaFormBlock, form_data: dict) -> dict:
    """Extract template variables from a form block.

    Substituting variables if necessary. The submitted values are escaped, because
    the header and the footer are HTML.
    """
    values = utils.escape_values(form_data)
    attrs = ("mail_header", "mail_footer")
    template_vars = {}
    for attr in attrs:
        value = block.get(attr, {}).get("data", "")
        template_vars[attr] = utils.substitute_variables(value, context=values)
    return template_vars


@implementer(IFormSubmissionProcessor)
@adapter(FormSubmissionContext)
class EmailFormProcessor:
    """Sends an email with submitted form data"""

    order = 1
    templates: dict
    charset: str

    def __init__(self, context: FormSubmissionContext):
        self.context = context.context
        self.request = context.request
        self.addresses = context.addresses
        self.block = context.block
        self.template = utils.get_template_from_block(self.block)
        self.form_data = context.form_data
        self.records = context.get_records()
        self.attachments = context.get_attachments()
        self.portal_transforms = api.portal.get_tool(name="portal_transforms")

    def _body_as_plain_text(self, html: str) -> str:
        tool = self.portal_transforms
        text = tool.convertTo("text/plain", html, mimetype="text/html").getData()
        return text.strip()

    def get_subject(self, include_data: bool = True) -> str:
        """Return the subject of the message.

        :param include_data: Replace the variables with the submitted values.
            Otherwise, they are removed.
        """
        fallback = self.block.get("title") or "Form Submission"
        subject = self.block.get("subject")
        schema_properties = self.block.get("schema", {}).get("properties", {})
        if not subject:
            subject = "${subject}" if "subject" in schema_properties else fallback
        form_data = self.form_data if include_data else {}
        values = {key: str(value) for key, value in form_data.items()}
        subject = utils.single_line(utils.substitute_variables(subject, context=values))
        return subject or fallback

    def get_value(self, field_id, default=None):
        return self.form_data.get(field_id, default)

    def prepare_message(self, admin: bool = False, include_data: bool = True) -> str:
        """Return the HTML body of the message.

        :param admin: Add the information that is only for the administrators.
        :param include_data: Add the submitted values.
        """
        block = self.block
        form_data = self.form_data if include_data else {}
        records = self.records if include_data else []
        template = self.template
        template_vars = template_vars_from_block(block, form_data)
        admin_info = block.get("admin_info", "")
        properties = block.get("schema", {}).get("properties")
        form_fields = admin_info.replace("\n", "<br/>") + "<br/><br/>" if admin else ""
        form_fields += "<table>\n"
        for record in records:
            factory = properties[record["field_id"]].get("factory", "")
            value = utils.format_property(factory, record["value"])
            template_vars[record["field_id"]] = value

            if factory == "hidden" and not admin:
                continue
            if record["field_id"] == "captchaWidget":
                continue

            label = html.escape(str(record["label"]))
            form_fields += f'<tr><th align="left">{label}</th><td>{value}</td></tr>'
        form_fields += "\n</table>\n"
        template_vars["form_fields"] = form_fields if include_data else ""
        message = utils.substitute_variables(template, template_vars)
        return message

    def send_mail(self, msg: EmailMessage, charset: str) -> None:
        host: MailHost = api.portal.get_tool(name="MailHost")
        # we set immediate=True because we need to catch exceptions.
        # by default (False) exceptions are handled by MailHost and we can't catch them.
        host.send(msg, charset=charset, immediate=True)

    def _prepare_msg_admin(
        self, mfrom: str, mto: str, subject: str, bcc: str
    ) -> EmailMessage:
        body = self.prepare_message(True)
        body_text = self._body_as_plain_text(body)

        # Extract headers from the block and request
        headers = utils.request_headers_from_block(self.block, self.request)

        return utils.create_message(
            mfrom=mfrom,
            mto=mto,
            subject=subject,
            body=body,
            body_txt=body_text,
            reply_to=mfrom,
            bcc=bcc,
            headers=headers,
            attachments=self.attachments,
        )

    def _prepare_msg_confirmation(
        self,
        mfrom: str,
        mto: str,
        subject: str,
        bcc: str = "",
        include_data: bool = True,
    ) -> EmailMessage:
        body = self.prepare_message(include_data=include_data)
        body_text = self._body_as_plain_text(body)

        attachments = {}
        if self.block.get("fixed_attachment"):
            attachments["fixed_attachment"] = self.block["fixed_attachment"]

        return utils.create_message(
            mfrom=mfrom,
            mto=mto,
            subject=subject,
            body=body,
            body_txt=body_text,
            reply_to="",
            bcc=bcc,
            headers={},
            attachments=attachments,
        )

    def _prepare_msgs_unverified(self) -> list[EmailMessage]:
        """Prepare the confirmations for the addresses that were not verified.

        They only have the texts set in the block, without any submitted value.
        """
        messages = []
        mfrom = utils.sender_from_block(self.block, {})
        subject = self.get_subject(include_data=False)
        for mto in utils.split_addresses(self.addresses.unverified_recipients):
            if not utils.unverified_messages.hit(mto.lower()):
                logger.warning("Too many confirmations for an address, skipping it.")
                continue
            messages.append(
                self._prepare_msg_confirmation(mfrom, mto, subject, include_data=False)
            )
        return messages

    def __call__(self) -> None:
        queued: list[EmailMessage] = []
        block = self.block
        addresses = self.addresses
        send_to_admin = bool(block.get("send"))
        send_confirmation = bool(block.get("send_confirmation"))
        if not send_to_admin and not send_confirmation:
            return

        if not utils.is_mailhost_configured():
            raise BadRequest("MailHost is not configured.")

        subject = self.get_subject()
        mfrom = addresses.sender

        if send_to_admin:
            mto = addresses.admin_recipients
            bcc = addresses.bcc
            msg = self._prepare_msg_admin(mfrom, mto, subject, bcc)
            queued.append(msg)

        if send_confirmation and (mto := addresses.confirmation_recipients.strip()):
            msg = self._prepare_msg_confirmation(mfrom, mto, subject)
            queued.append(msg)

        if send_confirmation and addresses.unverified_recipients:
            queued.extend(self._prepare_msgs_unverified())

        charset = api.portal.get_registry_record("plone.email_charset", default="utf-8")
        for msg in queued:
            self.send_mail(msg=msg, charset=charset)
