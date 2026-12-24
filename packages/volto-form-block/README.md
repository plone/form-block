# Form block for Volto

[![npm](https://img.shields.io/npm/v/@plone/volto-form-block)](https://www.npmjs.com/package/@plone/volto-form-block)
[![Documentation](https://img.shields.io/badge/-Documentation-1f6feb?logo=readthedocs&logoColor=white&style=flat-square)](https://plone.github.io/form-block/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://plone.github.io/form-block/storybook/)
[![CI](https://github.com/plone/form-block/actions/workflows/main.yml/badge.svg)](https://github.com/plone/form-block/actions/workflows/main.yml)

`@plone/volto-form-block` adds a form block to Plone sites with [Volto](https://github.com/plone/volto).
Editors build a form on a page, and visitors fill it in.

![The form builder in Volto, with a contact form on the page and its settings in the sidebar](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-editor.png)

> **This package needs its counterpart.**
> Install [`plone.formblock`](https://pypi.org/project/plone.formblock/) on the Plone site: it checks each submission, sends the emails, and stores the answers.

## Features

- **14 types of fields**, in one or more fieldsets: text, email, number, choices, checkboxes, dates, files, and more.
- **Emails** to your team with each submission, and a confirmation to the visitor.
- **Stored answers**, which editors read next to the form, export as CSV, and delete.
- **Protection from spam** with a honeypot, your own questions, hCaptcha, or reCAPTCHA.
- **Your own look**: replace the form, its buttons, and the widget of each type of field.

| The form | The thank you message |
| --- | --- |
| ![A contact form in Volto](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-form.png) | ![The answers of the visitor, in the thank you message](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-thank-you.png) |

| Add a field | Read the stored answers |
| --- | --- |
| ![The dialog that adds a field](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-field.png) | ![The stored answers, in a table](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/volto-data.png) |

## Requirements

- Volto 19. The `@blocks-schema` endpoint describes the block from Volto 19.6.
- Plone 6.1 or 6.2, with [`plone.formblock`](https://pypi.org/project/plone.formblock/) in the same version as this package.

Does your site run Plone Aurora? Use [`@plone/aurora-form-block`](https://www.npmjs.com/package/@plone/aurora-form-block) instead.

## Install

Add the package to your project's add-on, `my-project` in this example.

```shell
pnpm --filter my-project add @plone/volto-form-block
```

List it in the `addons` of the `package.json` of your add-on.

```json
{
  "name": "my-project",
  "addons": ["@plone/volto-form-block"]
}
```

Then install the backend add-on, as [its guide](https://plone.github.io/form-block/how-to-guides/install-backend.html) shows.

## Configure and extend

Set the options of the block in the configuration of your add-on.

```ts
import type { ConfigType } from '@plone/registry';

export default function applyConfig(config: ConfigType) {
  config.blocks.blocksConfig.schemaForm = {
    ...config.blocks.blocksConfig.schemaForm,
    defaultSender: 'noreply@example.org',
    defaultSenderName: 'Example',
  };
  return config;
}
```

The documentation shows how to [add a type of field](https://plone.github.io/form-block/how-to-guides/add-a-field-type.html), and how to [change the look of the forms](https://plone.github.io/form-block/how-to-guides/change-the-look-in-volto.html).

## Documentation

- [Install the add-on](https://plone.github.io/form-block/how-to-guides/install-volto.html)
- [Build a form](https://plone.github.io/form-block/how-to-guides/build-a-form.html)
- [Frontend options](https://plone.github.io/form-block/reference/frontend-options.html)
- [Contribute](https://plone.github.io/form-block/contributing/)

Report problems in the [issue tracker](https://github.com/plone/form-block/issues).

## Credits

This add-on started from [volto-form-block](https://github.com/collective/volto-form-block) and [collective.volto.formsupport](https://github.com/collective/collective.volto.formsupport), by **RedTurtle Technology**.
**kitconcept GmbH** developed the current version, sponsored by the **Fachhochschule Nordwestschweiz**.

## License

MIT
