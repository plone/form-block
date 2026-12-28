---
myst:
  html_meta:
    "description": "Draw the fields, the form, and its buttons with your own components in Volto."
    "property=og:description": "Draw the fields, the form, and its buttons with your own components in Volto."
    "property=og:title": "Change the look of the forms in Volto"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🎨 Change the look of the forms in Volto

This guide shows you how to draw the fields, the form, and its buttons with your own components in Volto.
Set each of them in `config.blocks.blocksConfig.schemaForm`, in the configuration of your add-on.

(volto-look-form-label)=

## 🧱 Replace the form and its buttons

```ts
import FormComponent from './components/FormComponent';
import FormButton from './components/FormButton';

config.blocks.blocksConfig.schemaForm = {
  ...config.blocks.blocksConfig.schemaForm,
  component: FormComponent,
  buttonComponent: FormButton,
};
```

`component` receives `children`, `onSubmit`, and `error`.
`buttonComponent` draws the submit and the cancel buttons, and receives `primary`, `secondary`, `type`, `title`, and `onClick`.

(volto-look-widgets-label)=

## 🧩 Replace the widgets

Two options choose what draws a field.

`widgets`
:   Chooses the component of a field, from its data.
    It looks in `widget`, then uses `choices` for a field with choices, then looks in `type`, and uses `default` for the rest.

`innerWidgets`
:   The controls that the wrappers of this add-on draw, by name.
    The wrappers handle the label, the value, and the errors.

The add-on ships a wrapper for each type of field.
This example draws every text field with your own control.

```ts
import TextWrapper from '@plone/volto-form-block/components/Wrappers/TextWrapper';
import TextField from './components/TextField';

config.blocks.blocksConfig.schemaForm = {
  ...config.blocks.blocksConfig.schemaForm,
  widgets: {
    widget: {},
    type: {},
    default: TextWrapper,
  },
  innerWidgets: {
    text: TextField,
  },
};
```

{ref}`frontend-options-inner-widgets-label` lists the names.
A wrapper whose control is missing throws an error with its name.

(volto-look-verify-label)=

## ✅ Verify

Restart Volto, and open a page with a form.
Check the form both as a visitor and in the editor: the same components draw both.
