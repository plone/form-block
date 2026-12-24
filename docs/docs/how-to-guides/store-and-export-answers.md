---
myst:
  html_meta:
    "description": "Store the answers of a form in the site, read and export them, and delete them."
    "property=og:description": "Store the answers of a form in the site, read and export them, and delete them."
    "property=og:title": "Store and export answers"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🗄️ Store and export answers

This guide shows you how to keep the answers of a form in the site, export them, and delete them.

(store-answers-enable-label)=

## 💾 Store the answers

1.  Open {guilabel}`Store data` in the settings of the form.
1.  Check {guilabel}`Store data`, and save the page.

The site stores the answers submitted from now on.
It does not store the files that visitors attach.
Send the form by email to receive them.

(store-answers-read-label)=

## 📖 Read and export the answers

Only users who can edit the page can read the answers.

`````{tab-set}
````{tab-item} Plone Aurora
1.  Edit the page, and select {guilabel}`Stored answers` above the form.
1.  Select {guilabel}`Export data` to download a CSV file.

```{image} /_static/screenshots/aurora-data.png
:alt: The stored answers of a contact form in Plone Aurora.
```
````

````{tab-item} Volto
1.  Edit the page, select the form, then select {guilabel}`Show Data`.
1.  Select {guilabel}`Export data` to download a CSV file.

```{image} /_static/screenshots/volto-data.png
:alt: The stored answers of a contact form in Volto.
```
````
`````

The export puts a `'` before a text that a spreadsheet would run as a formula.

(store-answers-delete-label)=

## 🗑️ Delete the answers

Select {guilabel}`Clear data` next to the answers to delete all of them.

{guilabel}`Data wipe` in the settings of the form is the number of days after which an answer is expired.
To delete the expired answers, call the REST API as a user who can edit the page.
Replace the address with the one of your page, and `contact-form` with the id of the block.

```shell
curl -X DELETE -u admin:admin -H "Accept: application/json" -H "Content-Type: application/json" -d '{"block_id": "contact-form", "expired": true}' http://localhost:8080/Plone/contact-us/@form-data-clear
```

```{warning}
The site does not delete expired answers on its own.
Schedule this call when your privacy policy sets a limit.
```
