---
myst:
  html_meta:
    "description": "Run the demo of Plone Form Block, build a contact form in Plone Aurora, submit it, and read the stored answer."
    "property=og:description": "Run the demo of Plone Form Block, build a contact form in Plone Aurora, submit it, and read the stored answer."
    "property=og:title": "Publish your first form"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 📝 Publish your first form

In this tutorial, we will run the demo of this repository and build a contact form.
Then we will fill it in as a visitor, and read the answer as an editor.

The demo is a Plone site with `plone.formblock` installed, and the Plone Aurora app of this repository.

(first-form-requirements-label)=

## 📋 Check the requirements

You need these tools on your computer:

-   Git, GNU Make, and [jq](https://jqlang.org/)
-   [uv](https://docs.astral.sh/uv/)
-   Node.js 24, with pnpm through Corepack

(first-form-install-label)=

## 📦 Install the demo

Clone the repository, and install the backend and both apps.

```shell
git clone https://github.com/plone/form-block.git
cd form-block
make install
```

The first install takes several minutes.
It checks out Volto and installs the dependencies of every package.

(first-form-start-label)=

## 🚀 Start the demo

Create the demo sites once.

```shell
make backend-create-site
```

Start the backend.

```shell
make backend-start
```

In a second terminal session, start Plone Aurora.

```shell
make aurora-start
```

Open `http://localhost:3100/login` in your browser, and log in with `admin` as user name and password.
Notice the pages {guilabel}`Event registration` and {guilabel}`Captchas` in the navigation.
They are examples of forms that come with the demo.

(first-form-add-label)=

## ➕ Add a page with a form

1.  Open `http://localhost:3100/@@add?type=Document` to add a page.
1.  Type `Contact us` as its title, then press {kbd}`Enter`.
1.  Type `/form`, and select {guilabel}`Form` in the menu.

The page now has an empty form, with the message {guilabel}`This form has no fields yet`.
The sidebar shows the settings of the form.

(first-form-fields-label)=

## 🧱 Add two fields

1.  Select {guilabel}`Add a field`, then {guilabel}`Text`.
1.  Type `Your name` in {guilabel}`Title`, check {guilabel}`Required`, and select {guilabel}`Add`.
1.  Select {guilabel}`Add a field` again, then {guilabel}`Text area`.
1.  Type `Message` in {guilabel}`Title`, and select {guilabel}`Add`.

```{image} /_static/screenshots/aurora-field.png
:alt: The dialog that adds a text field to a form in Plone Aurora.
```

Notice that the form on the page already looks as visitors will see it.
The red mark next to `Your name` tells them that the field is required.

(first-form-store-label)=

## 🗄️ Store the answers

1.  In the sidebar, open {guilabel}`Store data`.
1.  Check {guilabel}`Store data`.
1.  Select the check mark in the toolbar to save the page.

(first-form-submit-label)=

## ✉️ Submit the form

The page now shows the form as visitors see it.

1.  Select {guilabel}`Submit` without typing anything.
    Notice that the form asks you to fill in your name.
1.  Type your name and a message.
1.  Select {guilabel}`Submit`.

The form shows a thank you message with your answers.

```{image} /_static/screenshots/aurora-thank-you.png
:alt: The thank you message of a contact form in Plone Aurora, with the answers of the visitor.
```

(first-form-read-label)=

## 📬 Read the answer

1.  Edit the page again.
1.  Select {guilabel}`Stored answers` above the form.

```{image} /_static/screenshots/aurora-data.png
:alt: The stored answers of a contact form in Plone Aurora, in a table with the Export data and Clear data actions.
```

Your answer is in the table.
{guilabel}`Export data` downloads it as a CSV file.

You published a form and read its first answer.
To add the block to your own site, follow {doc}`/how-to-guides/install-backend`, then the guide of your frontend.
