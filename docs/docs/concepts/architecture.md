---
myst:
  html_meta:
    "description": "How the four packages of Plone Form Block fit together, and why Volto and Plone Aurora share their data."
    "property=og:description": "How the four packages of Plone Form Block fit together, and why Volto and Plone Aurora share their data."
    "property=og:title": "Architecture"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🏗️ Architecture

Plone Form Block has one backend, two frontends, and a core that both frontends share.

```{mermaid}
:alt: The Volto and Plone Aurora add-ons both use the core. The Volto add-on calls the REST API of plone.formblock, and the Plone Aurora add-on calls it through the routes of the Plone Aurora app.
:caption: How the four packages work together

flowchart LR
    core["@plone/form-block<br/>the logic"]
    volto["@plone/volto-form-block"]
    aurora["@plone/aurora-form-block"]
    routes["Routes of the<br/>Plone Aurora app"]
    backend["plone.formblock<br/>on the Plone site"]
    volto --> core
    aurora --> core
    volto -- REST API --> backend
    aurora --> routes -- REST API --> backend
```

(architecture-core-label)=

## 🧠 Why a shared core

A form behaves the same in both frontends.
The rules for that behavior are in `@plone/form-block`: how a field is added, when an answer is wrong, and what is submitted.
The add-ons only draw it, each with the components of its frontend.
The Volto add-on uses the widgets of Volto.
The Plone Aurora add-on uses Quanta and the CMS UI.

The alternative was to copy the logic from one add-on to the other.
Two copies would soon answer the same question in two ways.

(architecture-bundles-label)=

## 🪶 What visitors download

A form has two audiences.
Everyone fills it in, and only editors build it.

A bundler can't split one module between two files.
The core therefore has separate entries for visitors and for editors.
In both frontends, the form builder and the stored answers load only when someone edits a page.

(architecture-data-label)=

## 🗂️ One format of data

Both frontends store the block with the type `schemaForm` and the same keys.
A site can move from Volto to Plone Aurora and keep its forms.

The two frontends store a page in different ways.
Volto keeps each block in the `blocks` of the page.
Plone Aurora keeps the whole page in one document, and the form is a node of it.
The backend finds the form in both.

(architecture-routes-label)=

## 🛣️ Why Plone Aurora has routes

The browser of a Volto site calls the REST API itself.
In Plone Aurora, the server of the app talks to Plone, and the session of the user is in a cookie that scripts can't read.
The add-on brings routes that the browser calls instead.
They pass the request on with the credentials of the user.
