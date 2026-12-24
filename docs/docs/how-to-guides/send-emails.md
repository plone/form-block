---
myst:
  html_meta:
    "description": "Send the submissions of a form by email, confirm them to the visitor, and write an email template."
    "property=og:description": "Send the submissions of a form by email, confirm them to the visitor, and write an email template."
    "property=og:title": "Send emails"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# ✉️ Send emails

This guide shows you how to send each submission by email, to your team and to the visitor.
The site needs a mail server, as {ref}`install-backend-mail-label` shows.

(send-emails-admin-label)=

## 📬 Send the submissions to your team

Open {guilabel}`Mailing` in the settings of the form.

1.  Check {guilabel}`Send email to admin`.
1.  Type the addresses in {guilabel}`Admin email`, separated by semicolons.
1.  Type the {guilabel}`Subject`.
    It can include answers, such as `Message from ${name}`.

The email has all the answers.
It attaches the files that the visitor sent.

(send-emails-confirmation-label)=

## 🙋 Confirm the submission to the visitor

The form needs a field of the type {guilabel}`Email`.

1.  Check {guilabel}`Send confirmation email`.
1.  Select the email field in {guilabel}`Recipient`.
1.  Write the texts in {guilabel}`Email header` and {guilabel}`Email footer`.

```{important}
The confirmation includes the answers only when the visitor proved to own the address, with a code.
The forms of Volto and Plone Aurora do not ask for a code yet.
Their confirmations have the texts you wrote, without the answers.
{ref}`submissions-verified-label` explains why.
```

(send-emails-template-label)=

## 🎨 Write an email template

Templates set the HTML around the texts and the answers.
They are in the registry record `schemaform.mail_templates_json`, by name.
Set them in a setup handler of your package.

```python
from plone import api
from Products.GenericSetup.tool import SetupTool


TEMPLATE = """
<h1>Example</h1>
${mail_header}
${form_fields}
${mail_footer}
"""


def set_mail_templates(portal_setup: SetupTool) -> None:
    """Add the email templates of the site."""
    record = "schemaform.mail_templates_json"
    templates = dict(api.portal.get_registry_record(record))
    templates["example"] = TEMPLATE
    api.portal.set_registry_record(record, templates)
```

A template can use these variables:

| Variable | Replaced with |
| --- | --- |
| `${mail_header}` | {guilabel}`Email header` of the form |
| `${form_fields}` | A table with the answers |
| `${mail_footer}` | {guilabel}`Email footer` of the form |
| `${name}` | The answer to the field with the id `name` |

Select the template in {guilabel}`Mail template`, in the settings of the form.
The template named `default` is used when none is selected.

(send-emails-headers-label)=

## 🧾 Add headers of the request

To know more about the browser that sent a form, list the names of request headers in {guilabel}`HTTP Headers`, one per line.
The email to your team then has them as headers.

```text
User-Agent
X-Forwarded-For
Referer
```
