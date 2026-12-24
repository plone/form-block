# Form block for Plone Aurora

[![npm](https://img.shields.io/npm/v/@plone/aurora-form-block)](https://www.npmjs.com/package/@plone/aurora-form-block)
[![Documentation](https://img.shields.io/badge/-Documentation-1f6feb?logo=readthedocs&logoColor=white&style=flat-square)](https://plone.github.io/form-block/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://plone.github.io/form-block/storybook/)
[![CI](https://github.com/plone/form-block/actions/workflows/main.yml/badge.svg)](https://github.com/plone/form-block/actions/workflows/main.yml)

`@plone/aurora-form-block` adds a form block to Plone sites with [Plone Aurora](https://github.com/plone/aurora).
Editors build a form on a page, and visitors fill it in.

![The form builder in Plone Aurora, with a contact form on the page and its settings in the sidebar](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/aurora-editor.png)

> **This package needs its counterpart.**
> Install [`plone.formblock`](https://pypi.org/project/plone.formblock/) on the Plone site: it checks each submission, sends the emails, and stores the answers.

## Features

- **14 types of fields**, in one or more fieldsets: text, email, number, choices, checkboxes, dates, files, and more.
- **Emails** to your team with each submission, and a confirmation to the visitor.
- **Stored answers**, which editors read next to the form, export as CSV, and delete.
- **Protection from spam** with a honeypot, your own questions, hCaptcha, or reCAPTCHA.
- **Made with Plone Aurora's own components**: Quanta and the CMS UI.
- **Works with the forms of Volto**: a site that moves to Plone Aurora keeps them.

| The form | The thank you message |
| --- | --- |
| ![A contact form in Plone Aurora](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/aurora-form.png) | ![The answers of the visitor, in the thank you message](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/aurora-thank-you.png) |

| Add a field | Read the stored answers |
| --- | --- |
| ![The dialog that adds a field](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/aurora-field.png) | ![The stored answers, in a table](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/aurora-data.png) |

## Requirements

- Plone Aurora 1.0, in alpha. The add-on is developed and tested with 1.0.0-alpha.39.
- Plone 6.2.4 or newer, with [`plone.formblock`](https://pypi.org/project/plone.formblock/) in the same version as this package.

Does your site run Volto? Use [`@plone/volto-form-block`](https://www.npmjs.com/package/@plone/volto-form-block) instead.

## Install

Add the package to your project's add-on, `my-project` in this example.

```shell
pnpm --filter my-project add @plone/aurora-form-block
```

List it in the `addons` of the `package.json` of your add-on.

```json
{
  "name": "my-project",
  "addons": ["@plone/aurora-form-block"]
}
```

Then install the backend add-on, as [its guide](https://plone.github.io/form-block/how-to-guides/install-backend.html) shows.

## Configure and extend

Set the options of the block in the configuration of your add-on.

```ts
import type { ConfigType } from '@plone/registry';

export default function install(config: ConfigType) {
  Object.assign(config.blocks.blocksConfig.schemaForm, {
    defaultSender: 'noreply@example.org',
    defaultSenderName: 'Example',
  });
  return config;
}
```

The documentation shows how to [add a type of field](https://plone.github.io/form-block/how-to-guides/add-a-field-type.html), and how to [add a captcha provider](https://plone.github.io/form-block/how-to-guides/add-a-captcha-provider.html).

## Documentation

- [Install the add-on](https://plone.github.io/form-block/how-to-guides/install-aurora.html)
- [Build a form](https://plone.github.io/form-block/how-to-guides/build-a-form.html)
- [Frontend options](https://plone.github.io/form-block/reference/frontend-options.html)
- [Contribute](https://plone.github.io/form-block/contributing/)

Report problems in the [issue tracker](https://github.com/plone/form-block/issues).

## Credits

This add-on started from [volto-form-block](https://github.com/collective/volto-form-block) and [collective.volto.formsupport](https://github.com/collective/collective.volto.formsupport), by **RedTurtle Technology**.
**kitconcept GmbH** developed the current version, sponsored by the **Fachhochschule Nordwestschweiz**.

## License

MIT
