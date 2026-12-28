from collections.abc import Callable
from email import policy
from email.message import EmailMessage
from email.utils import formataddr
from plone import api
from plone.formblock import _
from plone.formblock.interfaces import AddressesFromBlock
from plone.formblock.interfaces import DEFAULT_TEMPLATE
from plone.formblock.interfaces import SchemaFormBlock
from plone.formblock.utils.throttle import Throttle
from zope.publisher.http import HTTPRequest

import codecs
import html
import logging
import os
import re


logger = logging.getLogger(__name__)

CTE = os.environ.get("MAIL_CONTENT_TRANSFER_ENCODING", None)

VARIABLE_PATTERN = re.compile(r"\$\{([^}]+)\}")
ADDRESS_PATTERN = re.compile(r"[^\s@<>()\[\]\",;:\\]+@[^\s@<>()\[\]\",;:\\]+")

# Messages sent to an address that was not verified, for all forms.
unverified_messages = Throttle(limit=5, period=60 * 60)


def is_mailhost_configured() -> bool:
    """Check if MailHost is configured with SMTP host and email from address."""
    smtp_host = api.portal.get_registry_record("plone.smtp_host")
    email_from_address = api.portal.get_registry_record("plone.email_from_address")
    return bool(smtp_host and email_from_address)


def available_templates() -> dict[str, str]:
    """Return a dictionary of available email templates."""
    templates: dict[str, str] = api.portal.get_registry_record(
        "schemaform.mail_templates_json"
    )
    return templates or {}


def get_template_from_block(block: SchemaFormBlock) -> str:
    """Return the email template for the given template name."""
    templates: dict[str, str] = available_templates()
    template_name = block.get("mail_template", "default")
    return templates.get(template_name) or DEFAULT_TEMPLATE


def substitute_variables(
    value: str, context: dict | None = None, form_data: dict | None = None
) -> str:
    """Substitute variables in the form ${variable_name} with values from the context
    or form_data.
    """
    if context is None and form_data is not None:
        context = form_data
    elif context is None:
        context = {}

    def replace(match):
        name = match.group(1)
        return context.get(name, "")

    return VARIABLE_PATTERN.sub(replace, value)


def escape_values(form_data: dict) -> dict[str, str]:
    """Return the submitted values as text that is safe to insert in HTML."""
    return {key: html.escape(str(value)) for key, value in form_data.items()}


def single_line(value: str) -> str:
    """Collapse all whitespace, including line breaks, into single spaces."""
    return " ".join(value.split())


def is_single_address(value: str) -> bool:
    """Check if the value is exactly one email address, without a display name."""
    return bool(ADDRESS_PATTERN.fullmatch(value))


def split_addresses(value: str) -> list[str]:
    """Split a list of addresses separated by semicolons or commas."""
    return [part.strip() for part in re.split(r"[;,]", value) if part.strip()]


def uses_submitted_addresses(block: SchemaFormBlock) -> bool:
    """Check if the form sends email to an address entered by the visitor."""
    settings = []
    if block.get("send_confirmation"):
        settings.append(block.get("confirmation_recipients") or "")
    if block.get("send"):
        settings.append(block.get("bcc") or "")
    return any(VARIABLE_PATTERN.search(value) for value in settings)


def format_property(factory: str, value: str | bool | list | None) -> str:
    """Format a submitted value as HTML."""
    response = html.escape(str(value))
    if factory == "label_boolean_field" or factory == "termsAccepted":
        response = (
            api.portal.translate(_("Yes"))
            if value is True
            else api.portal.translate(_("No"))
        )
    elif factory == "checkbox_group" and isinstance(value, list):
        response = "<br/>".join(html.escape(str(item)) for item in value)
    elif factory in ("label_date_field", "label_datetime_field"):
        util = api.portal.get_tool("translation_service")
        localized = util.toLocalizedTime(
            value, long_format=factory == "label_datetime_field"
        )
        response = html.escape(str(localized or ""))
    return response


def sender_from_block(block: SchemaFormBlock, form_data: dict) -> str:
    """Return the sender set in the block, substituting variables if necessary.

    The address of the site is used if a submitted value is not an email address.
    """
    default_addr: str = api.portal.get_registry_record("plone.email_from_address")
    default_name: str = api.portal.get_registry_record("plone.email_from_name")
    values = {key: str(value) for key, value in form_data.items()}
    raw_sender = block.get("sender") or ""
    sender = substitute_variables(raw_sender, context=values).strip()
    if VARIABLE_PATTERN.search(raw_sender) and not is_single_address(sender):
        sender = ""
    sender_name = single_line(
        substitute_variables(block.get("sender_name") or "", context=values)
    )
    return formataddr((sender_name or default_name, sender or default_addr))


def _resolve_recipients(
    value: str, form_data: dict, is_verified: Callable[[str], bool]
) -> tuple[list[str], list[str]]:
    """Resolve a list of recipients set in the block.

    :param value: The recipients, which can contain variables.
    :param form_data: The submitted data.
    :param is_verified: Tells if the visitor proved to own an address.
    :returns: The trusted addresses, and the submitted ones that were not verified.
    """
    trusted: list[str] = []
    unverified: list[str] = []
    values = {key: str(value) for key, value in form_data.items()}
    for part in split_addresses(value):
        if not VARIABLE_PATTERN.search(part):
            trusted.append(part)
            continue
        address = substitute_variables(part, context=values).strip()
        if not address:
            continue
        if not is_single_address(address):
            logger.warning("Ignored a submitted value that is not an email address.")
            continue
        (trusted if is_verified(address) else unverified).append(address)
    return trusted, unverified


def addresses_from_block(
    block: SchemaFormBlock,
    form_data: dict,
    is_verified: Callable[[str], bool] = lambda address: False,
) -> AddressesFromBlock:
    """Extract addresses from a form block, substituting variables if necessary.

    :param block: The form block.
    :param form_data: The submitted data.
    :param is_verified: Tells if the visitor proved to own an address.
    :returns: The addresses to use in the messages.
    """
    default_addr: str = api.portal.get_registry_record("plone.email_from_address")
    bcc, _unverified_bcc = _resolve_recipients(
        block.get("bcc") or "", form_data, is_verified
    )
    recipients, unverified = _resolve_recipients(
        block.get("confirmation_recipients") or "", form_data, is_verified
    )
    return AddressesFromBlock(
        sender=sender_from_block(block, form_data),
        admin_recipients=block.get("recipients", default_addr),
        confirmation_recipients=";".join(recipients),
        bcc=";".join(bcc),
        unverified_recipients=";".join(unverified),
    )


def add_attachaments_to_msg(
    msg: EmailMessage, attachments: dict[str, dict | str]
) -> None:
    for value in attachments.values():
        content_type = "application/octet-stream"
        filename = None
        if isinstance(value, dict):
            file_data = value.get("data", "")
            if not file_data:
                continue
            content_type = value.get("content-type", content_type)
            filename = value.get("filename", filename)
            if isinstance(file_data, str):
                file_data = file_data.encode("utf-8")
            if "encoding" in value:
                file_data = codecs.decode(file_data, value["encoding"])
            if isinstance(file_data, str):
                file_data = file_data.encode("utf-8")
        else:
            file_data = value
        maintype, subtype = content_type.split("/")
        msg.add_attachment(
            file_data,
            maintype=maintype,
            subtype=subtype,
            filename=filename,
        )


def create_message(
    mfrom: str,
    mto: str,
    subject: str,
    body: str,
    body_txt: str,
    reply_to: str = "",
    bcc: str = "",
    headers: dict | None = None,
    attachments: dict[str, dict | str] | None = None,
) -> EmailMessage:
    msg = EmailMessage(policy=policy.SMTP)
    msg.set_content(body_txt, cte=CTE)
    msg.add_alternative(body, subtype="html", cte=CTE)
    msg["Subject"] = subject
    msg["From"] = mfrom
    msg["Reply-To"] = reply_to or mfrom
    msg["To"] = mto.replace(";", ",")
    if bcc:
        msg["Bcc"] = bcc.replace(";", ",")

    headers = headers or {}
    for header, value in headers.items():
        if value:
            msg[header] = value
    attachments = attachments or {}
    add_attachaments_to_msg(msg=msg, attachments=attachments)
    return msg


def request_headers_from_block(
    block: SchemaFormBlock, request: HTTPRequest
) -> dict[str, str]:
    """Extract HTTP headers from a form block and request.

    Substituting variables if necessary.
    """
    raw_http_headers: str = block.get("httpHeaders", "") or ""
    headers_to_forward: list[str] = [
        header.strip().upper()
        for header in raw_http_headers.splitlines()
        if header.strip()
    ]
    headers: dict[str, str] = {}
    for header in headers_to_forward:
        if header_value := request.getHeader(header):
            headers[header] = header_value
    return headers
