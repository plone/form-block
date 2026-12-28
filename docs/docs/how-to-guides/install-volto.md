---
myst:
  html_meta:
    "description": "Install @plone/volto-form-block in a Volto project."
    "property=og:description": "Install @plone/volto-form-block in a Volto project."
    "property=og:title": "Install the add-on in a Volto project"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🌋 Install the add-on in a Volto project

This guide shows you how to add the form block to a Plone site with {term}`Volto`.
The add-on needs Volto 19.

A site runs either Volto or Plone Aurora.
If your site runs Plone Aurora, follow {doc}`install-aurora` instead.

(install-volto-backend-label)=

## 🐍 Install the backend add-on

The forms need `plone.formblock` on the Plone site.
{doc}`install-backend` shows how to install it.

(install-volto-dependency-label)=

## 📦 Add the dependency

Your Volto project has an add-on of its own, often called the policy package, in its `packages/` folder.
Add `@plone/volto-form-block` to the dependencies of your project's add-on, `my-project` in this guide.
Run the command from the folder of your Volto app.

```shell
pnpm --filter my-project add @plone/volto-form-block
```

List the package in the `addons` key of the `package.json` of your add-on.

```json
{
  "name": "my-project",
  "addons": ["@plone/volto-form-block"]
}
```

Do not add it to the top-level `package.json` of the Volto app.

(install-volto-start-label)=

## 🚀 Start Volto

Start Volto, or build it, as you usually do.

```shell
pnpm start
```

(install-volto-sender-label)=

## ⚙️ Set the sender of the emails

New forms send their emails from `noreply@plone.org`, with the name `Plone`.
Set your own in the configuration of your add-on.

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

Restart Volto to apply the change.
{ref}`frontend-options-volto-label` lists every option.

(install-volto-verify-label)=

## ✅ Verify

1.  Log in, and edit a page.
1.  Add a block, and select {guilabel}`Form`.

The page shows an empty form, and the sidebar shows its settings.

```{image} /_static/screenshots/volto-editor.png
:alt: The form builder in Volto, with the fields of a contact form on the page and the settings of the form in the sidebar.
```
