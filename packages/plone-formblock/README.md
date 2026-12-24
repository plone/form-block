# plone.formblock

[![PyPI](https://img.shields.io/pypi/v/plone.formblock)](https://pypi.org/project/plone.formblock/)
[![Python versions](https://img.shields.io/pypi/pyversions/plone.formblock)](https://pypi.org/project/plone.formblock/)
[![Documentation](https://img.shields.io/badge/-Documentation-1f6feb?logo=readthedocs&logoColor=white&style=flat-square)](https://plone.github.io/form-block/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://plone.github.io/form-block/storybook/)
[![CI](https://github.com/plone/form-block/actions/workflows/main.yml/badge.svg)](https://github.com/plone/form-block/actions/workflows/main.yml)

`plone.formblock` is the backend of the form block for Plone.
Editors build a form on a page, and visitors fill it in.
This add-on checks each submission, sends the emails, and stores the answers.

![A contact form on a Plone site](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-form.png)

> **This package needs its counterpart.**
> Install the add-on of the frontend that your site runs:
>
> - [`@plone/volto-form-block`](https://www.npmjs.com/package/@plone/volto-form-block), for Volto
> - [`@plone/aurora-form-block`](https://www.npmjs.com/package/@plone/aurora-form-block), for Plone Aurora

## Features

- **Checks every answer** against the schema of the form, on the server.
- **Sends emails** to your team with each submission, and a confirmation to the visitor, with your own templates.
- **Stores the answers** with the page. Editors read them, export them as CSV, and delete them.
- **Protects forms from spam** with a honeypot, your own questions, hCaptcha, or reCAPTCHA.
- **Runs your code** for each submission, with processors and events.

![The stored answers of a form, in the editor](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-data.png)

## Requirements

- Plone 6.1 or 6.2. Plone Aurora needs Plone 6.2.4 or newer.
- Python 3.11, 3.12, or 3.13.

## Install

Add the package to the dependencies of your project, with the captcha providers you need as extras.

```toml
dependencies = [
    "plone.formblock[honeypot,norobots]",
]
```

| Extra | Adds |
| --- | --- |
| `honeypot` | A field that only bots fill in |
| `norobots` | Questions that you write |
| `hcaptcha` | hCaptcha |
| `recaptcha` | Google reCAPTCHA version 3 |

Then install **Form Block** in the Add-ons control panel, or the profile `plone.formblock:default` with your own package.
[The guide](https://plone.github.io/form-block/how-to-guides/install-backend.html) has every step.

## Configure

| Environment variable | Meaning |
| --- | --- |
| `FORM_ATTACHMENTS_LIMIT` | Largest size of the files of a submission together, in MB |
| `HONEYPOT_FIELD` | Name of the honeypot field, `protected_1` by default |
| `MAIL_CONTENT_TRANSFER_ENCODING` | Encoding of the body of the emails, such as `base64` |

## Documentation

- [Send emails](https://plone.github.io/form-block/how-to-guides/send-emails.html)
- [Store and export answers](https://plone.github.io/form-block/how-to-guides/store-and-export-answers.html)
- [Process submissions with your own code](https://plone.github.io/form-block/how-to-guides/process-submissions.html)
- [REST API](https://plone.github.io/form-block/reference/rest-api.html)
- [Contribute](https://plone.github.io/form-block/contributing/)

Report problems in the [issue tracker](https://github.com/plone/form-block/issues).

## Credits

This add-on started from [volto-form-block](https://github.com/collective/volto-form-block) and [collective.volto.formsupport](https://github.com/collective/collective.volto.formsupport), by **RedTurtle Technology**.
**kitconcept GmbH** developed the current version, sponsored by the **Fachhochschule Nordwestschweiz**.

## License

GPL version 2
