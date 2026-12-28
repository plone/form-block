---
myst:
  html_meta:
    "description": "Plone Form Block adds a form block to Plone sites with Volto or Plone Aurora: editors build forms, and visitors fill them in."
    "property=og:description": "Plone Form Block adds a form block to Plone sites with Volto or Plone Aurora: editors build forms, and visitors fill them in."
    "property=og:title": "Plone Form Block"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 📝 Plone Form Block

Plone Form Block adds a form block to Plone sites.
Editors build a form on a page, and visitors fill it in.

```{image} /_static/screenshots/aurora-editor.png
:alt: The form builder in Plone Aurora, with the fields of a contact form on the page and the settings of the form in the sidebar.
```

With the block, you can:

-   🧱 Build forms with 14 types of fields, in one or more fieldsets.
-   ✉️ Send each submission by email, and a confirmation to the visitor.
-   🗄️ Store the submissions in the site, and export them as a CSV file.
-   🛡️ Protect a form from spam with a honeypot, a question, hCaptcha, or reCAPTCHA.
-   🧩 Add your own types of fields, captcha providers, and actions.

(index-frontend-label)=

## 🧭 Choose your frontend

A Plone site runs one frontend: Volto or Plone Aurora.
Plone Form Block has an add-on for each, with the same features.
Install only the add-on of the frontend your site runs.

````{grid} 1 1 2 2
:gutter: 3

```{grid-item-card} 🌋 Volto
:link: how-to-guides/install-volto
:link-type: doc
:img-top: /_static/screenshots/volto-form.png
:img-alt: A contact form in Volto.

Install `@plone/volto-form-block`, for sites on Volto 19.
```

```{grid-item-card} 🌅 Plone Aurora
:link: how-to-guides/install-aurora
:link-type: doc
:img-top: /_static/screenshots/aurora-form.png
:img-alt: A contact form in Plone Aurora.

Install `@plone/aurora-form-block`, for sites on Plone Aurora 1.0, in alpha.
```
````

Both add-ons need the backend add-on, `plone.formblock`, on the Plone site.
It checks each submission, sends the emails, and stores the answers.
{doc}`how-to-guides/install-backend` shows how to install it.

(index-packages-label)=

## 📦 Packages

The project publishes four packages, released together with the same version.

| Package | What it is | License |
| --- | --- | --- |
| [`plone.formblock`](https://pypi.org/project/plone.formblock/) | The backend add-on | GPL version 2 |
| [`@plone/volto-form-block`](https://www.npmjs.com/package/@plone/volto-form-block) | The add-on for sites with Volto | MIT |
| `@plone/aurora-form-block` | The add-on for sites with Plone Aurora | MIT |
| `@plone/form-block` | The logic that both frontend add-ons share | MIT |

`@plone/form-block` comes with either frontend add-on.
You do not install it yourself.

(index-docs-label)=

## 📚 Documentation

````{grid} 1 1 2 2
:gutter: 3

```{grid-item-card} 🎓 Tutorials
:link: tutorials/index
:link-type: doc

Run the demo of this repository and publish your first form.
```

```{grid-item-card} 🛠️ How-to guides
:link: how-to-guides/index
:link-type: doc

Install the add-ons, send emails, store answers, stop spam, and extend the block.
```

```{grid-item-card} 📖 Reference
:link: reference/index
:link-type: doc

The settings of the block, the types of fields, the REST API, and the options for developers.
```

```{grid-item-card} 💡 Concepts
:link: concepts/index
:link-type: doc

How the packages fit together, and what happens to a submission.
```
````

To work on this project, read {doc}`contributing/index`.

```{toctree}
:maxdepth: 2
:hidden: true

tutorials/index
how-to-guides/index
reference/index
concepts/index
```

```{toctree}
:caption: Appendices
:maxdepth: 1
:hidden: true

contributing/index
glossary
```
