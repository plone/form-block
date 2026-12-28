---
myst:
  html_meta:
    "description": "Add fields to a form, group them in fieldsets, check the answers, and write the thank you message."
    "property=og:description": "Add fields to a form, group them in fieldsets, check the answers, and write the thank you message."
    "property=og:title": "Build a form"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🧱 Build a form

This guide shows you how to add fields to a form, group them, and set what visitors see after they submit it.

(build-a-form-fields-label)=

## ➕ Add a field

`````{tab-set}
````{tab-item} Plone Aurora
1.  Select {guilabel}`Add a field` below the form, then select a type of field.
1.  Type its {guilabel}`Title`, and check {guilabel}`Required` when visitors must fill it in.
1.  Select {guilabel}`Add`.

Drag a field to move it.
The pencil edits it, and the menu next to the pencil duplicates, moves, or deletes it.

```{image} /_static/screenshots/aurora-field.png
:alt: The dialog that adds a text field to a form in Plone Aurora.
```
````

````{tab-item} Volto
1.  Select the form, then select {guilabel}`Add field`.
1.  Select its {guilabel}`Type`, and type its {guilabel}`Title`.
1.  Check {guilabel}`Required` when visitors must fill it in.
1.  Save the dialog.

Drag a field to move it.
The pencil edits it, and the cross deletes it.

```{image} /_static/screenshots/volto-field.png
:alt: The dialog that adds a text field to a form in Volto.
```
````
`````

{doc}`/reference/field-types` lists every type and its settings.

(build-a-form-fieldsets-label)=

## 🗂️ Group the fields

Add a fieldset to split a long form into parts.
In Plone Aurora, select {guilabel}`Add a fieldset` below the form.
In Volto, select the plus next to the names of the fieldsets.

To move a field to another fieldset, edit the field and change its fieldset.

(build-a-form-prefill-label)=

## 🔗 Fill in a field from a link

A field can take its value from the address of the page.

1.  Edit the field.
1.  Type a name, such as `source`, in {guilabel}`Query parameter` in Plone Aurora, or {guilabel}`Query Parameter Name` in Volto.
1.  Link to the page with that parameter, such as `/contact-us?source=newsletter`.

Use it with a {guilabel}`Hidden` field to know where your visitors come from.

(build-a-form-thanks-label)=

## 🙏 Write the thank you message

Open {guilabel}`Confirmation-Page` in the settings of the form.

-   {guilabel}`Success message` is the text above the answers.
-   {guilabel}`Thank you message` can include the answers.
    `${formfields}` lists all of them, and `${name}` shows the answer to the field with the id `name`.
-   {guilabel}`Forward user to` sends visitors to a page instead.
    They do not see the messages.

```{image} /_static/screenshots/volto-thank-you.png
:alt: The thank you message of a contact form in Volto, with the answers of the visitor.
```
