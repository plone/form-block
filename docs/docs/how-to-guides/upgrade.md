---
myst:
  html_meta:
    "description": "Upgrade a project that uses Plone Form Block 1.0.0a5 or earlier."
    "property=og:description": "Upgrade a project that uses Plone Form Block 1.0.0a5 or earlier."
    "property=og:title": "Upgrade"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# ⬆️ Upgrade from 1.0.0a5 or earlier

This guide shows you how to upgrade a project that uses `plone.formblock` and `@plone/volto-form-block` 1.0.0a5 or earlier.
Upgrade both packages together, to the same version.

(upgrade-backend-label)=

## 🐍 Upgrade the backend

1.  Update the version of `plone.formblock` in your project, and install it.
1.  Restart Plone.
1.  Open {menuselection}`Site Setup --> Add-ons`, and upgrade {guilabel}`Form Block` when Plone offers it.

The add-on no longer has the `plone.formblock:initial` profile, which created example content.
Remove it from your scripts.
The example content is now in the demo of the repository.

(upgrade-volto-label)=

## 🌋 Upgrade the Volto add-on

`@plone/volto-form-block` now shares its logic with the Plone Aurora add-on, in the package `@plone/form-block`.
The configuration of the block does not change.

These modules are gone.
If your project imports them, import their functions from the new place.

| Old module | Now |
| --- | --- |
| `@plone/volto-form-block/helpers/date` | `@plone/form-block` |
| `@plone/volto-form-block/helpers/datatable` | `@plone/form-block/editor` |
| `@plone/volto-form-block/helpers/storage` | `@plone/form-block` |
| `@plone/volto-form-block/helpers/variables` | `@plone/form-block` |

The function `stripRequiredProperty` has no replacement.

(upgrade-customizations-label)=

## 🧹 Check your customizations

Compare the components that your project customizes with the new ones.
A customized `components/Blocks/SchemaForm/View` keeps the old behavior until you update it.
