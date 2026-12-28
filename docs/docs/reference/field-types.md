---
myst:
  html_meta:
    "description": "The types of fields of the form block, their names, and their settings."
    "property=og:description": "The types of fields of the form block, their names, and their settings."
    "property=og:title": "Types of fields"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🧱 Types of fields

Each field has a `factory`, the name of its type.

| Type in Plone Aurora | `factory` | Answer | Settings |
| --- | --- | --- | --- |
| Text | `label_text_field` | Text | Minimum and maximum length, default value, placeholder |
| Text area | `textarea` | Text | Minimum and maximum length, default value, placeholder |
| Email | `label_email` | Email address | Minimum and maximum length, default value |
| Number | `number` | Number | Default value |
| Choice | `label_choice_field` | One of the choices | Choices, default value |
| Radio buttons | `radio_group` | One of the choices | Choices, default value |
| Checkboxes | `checkbox_group` | List of choices | Choices, default value |
| Yes or no | `label_boolean_field` | `true` or `false` | Default value |
| Date | `label_date_field` | Date, `2026-05-04` | Default value |
| Date and time | `label_datetime_field` | Date and time | Default value |
| Time | `time` | Time, `09:30` | Default value |
| File | `File Upload` | File | Maximum size, file types |
| Text to read | `static_text` | None | Text |
| Hidden | `hidden` | Text | Default value |

Volto shows other names for some of the types.
The `factory` is the same.

(field-types-common-label)=

## ⚙️ Settings of every field

| Setting | Key | Value |
| --- | --- | --- |
| Title | `title` | The label of the field |
| Description | `description` | Text below the field |
| Required | `required` of the schema | Visitors must fill in the field |
| Fieldset | `fieldsets` of the schema | The fieldset of the field |
| Id | `id` | The name of the field in emails, in the stored answers, and in variables |
| Query parameter | `queryParameterName` | The parameter of the address that fills in the field |

(field-types-own-label)=

## 🧩 Settings of some fields

| Setting | Key | Value |
| --- | --- | --- |
| Default value | `default` | The value the field starts with |
| Placeholder | `placeholder` | Text shown in the empty field |
| Minimum length | `minLength` | Number of characters |
| Maximum length | `maxLength` | Number of characters |
| Choices | `choices` | List of `[value, label]` |
| Maximum size | `size` | Number of bytes |
| File types | `accept` | Extensions or media types, such as `.pdf, image/*` |

`Text to read` keeps its text in `default`, and has no answer.
`Hidden` fields are not in the emails to the visitor.
