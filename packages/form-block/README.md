# @plone/form-block

[![npm](https://img.shields.io/npm/v/@plone/form-block)](https://www.npmjs.com/package/@plone/form-block)
[![Documentation](https://img.shields.io/badge/-Documentation-1f6feb?logo=readthedocs&logoColor=white&style=flat-square)](https://plone.github.io/form-block/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://plone.github.io/form-block/storybook/)
[![CI](https://github.com/plone/form-block/actions/workflows/main.yml/badge.svg)](https://github.com/plone/form-block/actions/workflows/main.yml)

`@plone/form-block` is the logic of the form block of [Plone](https://plone.org): the schema of a form, the checks of the answers, the form builder, and the stored answers.
It has no components, and does not depend on React, Volto, or Plone Aurora.

![A contact form in Plone Aurora](https://raw.githubusercontent.com/plone/form-block/main/docs/docs/_static/screenshots/aurora-form.png)

> **You do not install this package yourself.**
> It comes with the add-on of your frontend: [`@plone/volto-form-block`](https://www.npmjs.com/package/@plone/volto-form-block) for Volto, or [`@plone/aurora-form-block`](https://www.npmjs.com/package/@plone/aurora-form-block) for Plone Aurora.
> Both need their counterpart on the Plone site, [`plone.formblock`](https://pypi.org/project/plone.formblock/).

## Entries

| Entry | For |
| --- | --- |
| `@plone/form-block` | The published form, which every visitor downloads |
| `@plone/form-block/editor` | The form builder and the stored answers |
| `@plone/form-block/settings` | The settings of the block |

Import from `@plone/form-block/editor` only in code that loads with the editor.

```ts
import { emptySchema, validateForm } from '@plone/form-block';
import { addField } from '@plone/form-block/editor';

const schema = addField(emptySchema(), {
  factory: 'label_email',
  title: 'Your email',
  required: true,
});

validateForm(schema, {});
```

The [reference](https://plone.github.io/form-block/reference/core-api.html) lists the functions.

## License

MIT
