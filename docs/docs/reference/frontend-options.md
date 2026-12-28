---
myst:
  html_meta:
    "description": "The options of the form block for developers, in Volto and Plone Aurora."
    "property=og:description": "The options of the form block for developers, in Volto and Plone Aurora."
    "property=og:title": "Frontend options"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🖥️ Frontend options

Set the options in `config.blocks.blocksConfig.schemaForm`, in the configuration of your add-on.

(frontend-options-both-label)=

## 🤝 Options of both frontends

| Option | Default | Meaning |
| --- | --- | --- |
| `defaultSender` | `noreply@plone.org` | The sender of the emails of a new form |
| `defaultSenderName` | `Plone` | The name of that sender |
| `captchaProvidersVocabulary` | `plone.formblock.captcha.providers` | The vocabulary of {guilabel}`Captcha provider` |
| `mailTemplatesVocabulary` | `plone.formblock.mail.templates` | The vocabulary of {guilabel}`Mail template` |

(frontend-options-aurora-label)=

## 🌅 Options of Plone Aurora

| Option | Default | Meaning |
| --- | --- | --- |
| `fieldFactories` | All of {doc}`field-types` | The types that the form builder offers, in this order |
| `fieldComponents` | A component for each type | The component of each type. Yours are added to the default ones. |
| `captchaComponents` | A component for each provider | The component of each captcha provider. Yours are added to the default ones. |

The add-on exports the types `SchemaFormOptions`, `FormFieldComponent`, `FormFieldProps`, `CaptchaComponent`, and `CaptchaComponentProps`.

The browser calls these routes of the Plone Aurora app, instead of the REST API.
They use the Plone client of the request, with the credentials of the user.

| Route | Calls |
| --- | --- |
| `POST /@form-block-submit/<content path>` | `@schemaform-data` |
| `/@form-block-data/<content path>` | `@form-data`, and `@form-data-clear` |
| `GET /@form-block-export/<content path>` | `@form-data-export` |

(frontend-options-volto-label)=

## 🌋 Options of Volto

| Option | Default | Meaning |
| --- | --- | --- |
| `filterFactory` | All of {doc}`field-types` | The types that the form builder offers |
| `additionalFactory` | The types that Volto does not have | Types added to the ones of Volto, as `{value, label}` |
| `filterFactorySend` | `['static_text']` | The types whose answers are not submitted |
| `disableEnter` | `true` | Pressing {kbd}`Enter` in the block does not add a block |
| `component` | `null`, for the form of the add-on | The component of the form |
| `buttonComponent` | `null`, for the buttons of Volto | The component of the submit and cancel buttons |
| `widgets` | `null`, for the widgets of Volto | The component of each field |
| `innerWidgets` | None | The controls that the wrappers of the add-on draw |

(frontend-options-inner-widgets-label)=

### 🧩 Inner widgets

These are the names that the wrappers of the add-on look for:

-   `text`
-   `textarea`
-   `email`
-   `number`
-   `datetime`
-   `time`
-   `file`
-   `select`
-   `checkbox`
-   `checkboxGroup`
-   `checkboxGroupOption`
-   `radioGroup`
-   `radioGroupOption`
-   `hidden`
