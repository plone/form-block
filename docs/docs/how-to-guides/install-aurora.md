---
myst:
  html_meta:
    "description": "Install @plone/aurora-form-block in a Plone Aurora project."
    "property=og:description": "Install @plone/aurora-form-block in a Plone Aurora project."
    "property=og:title": "Install the add-on in a Plone Aurora project"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🌅 Install the add-on in a Plone Aurora project

This guide shows you how to add the form block to a Plone site with {term}`Aurora`.
The add-on is developed and tested with Plone Aurora 1.0.0-alpha.39, which needs Plone 6.2.4 or newer.

A site runs either Volto or Plone Aurora.
If your site runs Volto, follow {doc}`install-volto` instead.

(install-aurora-backend-label)=

## 🐍 Install the backend add-on

The forms need `plone.formblock` on the Plone site.
{doc}`install-backend` shows how to install it.

(install-aurora-dependency-label)=

## 📦 Add the dependency

Add `@plone/aurora-form-block` to the dependencies of your project's add-on, `my-project` in this guide.
Run the command from the folder of your Plone Aurora app.

```shell
pnpm --filter my-project add @plone/aurora-form-block
```

List the package in the `addons` key of the `package.json` of your add-on.

```json
{
  "name": "my-project",
  "addons": ["@plone/aurora-form-block"]
}
```

Your project's add-on must be in `registry.config.ts`, after the add-ons of Plone Aurora.

```ts
import { addons } from '@plone/aurora/registry.config';

addons.push('my-project');

export { addons };
```

(install-aurora-start-label)=

## 🚀 Start Plone Aurora

Start Plone Aurora, or build it, as you usually do.

```shell
pnpm start
```

The start command regenerates the loaders of the add-ons.

(install-aurora-sender-label)=

## ⚙️ Set the sender of the emails

New forms send their emails from `noreply@plone.org`, with the name `Plone`.
Set your own in the configuration of your add-on.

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

{ref}`frontend-options-aurora-label` lists every option.

(install-aurora-verify-label)=

## ✅ Verify

1.  Log in, and edit a page.
1.  Type `/form` in an empty line, and select {guilabel}`Form`.

The page shows an empty form, and the sidebar shows its settings.

```{image} /_static/screenshots/aurora-editor.png
:alt: The form builder in Plone Aurora, with the fields of a contact form on the page and the settings of the form in the sidebar.
```

```{seealso}
Forms that Volto saved work in Plone Aurora without changes.
{doc}`/concepts/architecture` explains why.
```
