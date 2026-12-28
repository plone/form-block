# Plone Form Block

A form block for Plone: editors build a form on a page, and visitors fill it in.

[![PyPI](https://img.shields.io/pypi/v/plone.formblock)](https://pypi.org/project/plone.formblock/)
[![npm](https://img.shields.io/npm/v/@plone/volto-form-block)](https://www.npmjs.com/package/@plone/volto-form-block)
[![Documentation](https://img.shields.io/badge/-Documentation-1f6feb?logo=readthedocs&logoColor=white&style=flat-square)](https://plone.github.io/form-block/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://plone.github.io/form-block/storybook/)
[![CI](https://github.com/plone/form-block/actions/workflows/main.yml/badge.svg)](https://github.com/plone/form-block/actions/workflows/main.yml)

![The form builder in Plone Aurora, with a contact form on the page and its settings in the sidebar](docs/docs/_static/screenshots/aurora-editor.png)

## Features

- **14 types of fields**, in one or more fieldsets: text, email, number, choices, checkboxes, dates, files, and more.
- **Emails** to your team with each submission, and a confirmation to the visitor.
- **Stored answers**, which editors read next to the form, export as CSV, and delete.
- **Protection from spam** with a honeypot, your own questions, hCaptcha, or reCAPTCHA.
- **Room for your code**: add types of fields, captcha providers, and actions for each submission.

## Choose your frontend

A Plone site runs one frontend: Volto or Plone Aurora.
Install the backend add-on, and the add-on of your frontend.

| Volto | Plone Aurora |
| --- | --- |
| ![A contact form in Volto](docs/docs/_static/screenshots/volto-form.png) | ![A contact form in Plone Aurora](docs/docs/_static/screenshots/aurora-form.png) |
| [Install in Volto](https://plone.github.io/form-block/how-to-guides/install-volto.html) | [Install in Plone Aurora](https://plone.github.io/form-block/how-to-guides/install-aurora.html) |

## Packages

The packages are released together, with the same version.

| Package | What it is |
| --- | --- |
| [`plone.formblock`](packages/plone-formblock) | The backend add-on, for Plone 6.1 and 6.2 |
| [`@plone/volto-form-block`](packages/volto-form-block) | The add-on for Volto 19 |
| [`@plone/aurora-form-block`](packages/aurora-form-block) | The add-on for Plone Aurora, with Plone 6.2.4 or newer |
| [`@plone/form-block`](packages/form-block) | The logic that both frontend add-ons share |

## Develop

You need [uv](https://docs.astral.sh/uv/), Node.js 24 with pnpm, Git, Make, and [jq](https://jqlang.org/).

```shell
git clone https://github.com/plone/form-block.git
cd form-block
make install
make backend-create-site
```

Then start the backend and a frontend, each in its own terminal session.

```shell
make backend-start
make volto-start
make aurora-start
```

`make help` lists every command, and the [contributing guide](https://plone.github.io/form-block/contributing/) explains the repository, its tests, and the local Docker stack.

## Credits

This add-on started from [volto-form-block](https://github.com/collective/volto-form-block) and [collective.volto.formsupport](https://github.com/collective/collective.volto.formsupport), by **RedTurtle Technology**.
**kitconcept GmbH** developed the current version, sponsored by the **Fachhochschule Nordwestschweiz**.
These add-ons are not compatible with the forms of the original ones.
