---
myst:
  html_meta:
    "description": "The functions of @plone/form-block, the logic that the Volto and Plone Aurora add-ons share."
    "property=og:description": "The functions of @plone/form-block, the logic that the Volto and Plone Aurora add-ons share."
    "property=og:title": "Core API"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 📦 Core API

`@plone/form-block` has the logic of the form block, without components.
It does not depend on React, Volto, or Plone Aurora.

The package has three entries.
Only the first one belongs in the code that visitors download.

(core-api-visitors-label)=

## 🙋 `@plone/form-block`

| Function | Does |
| --- | --- |
| `normalizeSchema(schema)` | Fills in what an older or incomplete schema lacks |
| `emptySchema()` | Returns the schema of a new form |
| `getInitialValues(schema, …)` | Returns the values that a form starts with, from the defaults, the address, and the draft |
| `validateForm(schema, values)` | Returns what is wrong with each answer |
| `prepareSubmission(schema, values, …)` | Returns the answers to submit |
| `parseSubmissionError(body)` | Reads the errors of the backend |
| `getSummary(schema, values)` | Lists the answers with their labels |
| `formatAnswer(…)` | Writes an answer as a text |
| `substituteVariables(template, values)` | Replaces `${field_id}` in a text, and escapes the answers |
| `saveDraft`, `getDraft`, `clearStoredFormState` | Keep the answers of an unfinished form in the browser |

`FIELD_FACTORIES` lists the types of fields.
The types `FormBlockData`, `FormSchema`, `FormFieldset`, `FormField`, and `FormValues` describe the data of the block.

(core-api-editor-label)=

## ✏️ `@plone/form-block/editor`

| Function | Does |
| --- | --- |
| `addField`, `editField`, `duplicateField`, `moveField`, `removeField` | Return a schema with the field changed |
| `addFieldset`, `renameFieldset`, `moveFieldset`, `removeFieldset` | Return a schema with the fieldset changed |
| `getFieldSettings(schema, id)` | Returns the settings of a field, for its form |
| `getFactorySettings(factory)` | Lists the settings that a type of field has |
| `buildColumnOrder`, `getFieldMeta`, `selectBlockItems` | Prepare the stored answers for a table |

(core-api-settings-label)=

## ⚙️ `@plone/form-block/settings`

| Function | Does |
| --- | --- |
| `buildSettingsSchema(messages, options)` | Returns the schema of the settings of the block |
| `applySettingsConditions(schema, data)` | Hides the settings that do not apply to a form |

(core-api-example-label)=

## 💡 Example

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

The [Storybook](https://plone.github.io/form-block/storybook/) shows the components that use these functions.
