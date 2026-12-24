---
myst:
  html_meta:
    "description": "Set up a honeypot, questions, hCaptcha, or reCAPTCHA, and use it in a form."
    "property=og:description": "Set up a honeypot, questions, hCaptcha, or reCAPTCHA, and use it in a form."
    "property=og:title": "Protect a form from spam"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🛡️ Protect a form from spam

This guide shows you how to set up a captcha provider and use it in a form.
Install the extra of the provider first, as {ref}`install-backend-steps-label` shows.

(protect-setup-label)=

## ⚙️ Set up a provider

`````{tab-set}
````{tab-item} Honeypot
The honeypot is a field that visitors do not see.
Bots fill it in, and the site refuses their answers.
It has no settings in the site.

The field is named `protected_1`.
Set `HONEYPOT_FIELD` in the environment of Plone to use another name, then restart Plone.
````

````{tab-item} Questions
Visitors answer a question that you wrote.

1.  Open `@@norobots-controlpanel` in the backend of your site.
1.  Type a question in each line, followed by `::` and the answers you accept, separated by semicolons.

```text
What is 4 + 4 ?::8;eight
```
````

````{tab-item} hCaptcha
1.  Get a pair of keys from [hCaptcha](https://www.hcaptcha.com/).
1.  Open `@@hcaptcha-settings` in the backend of your site, and type both keys.

The form can show a checkbox, or stay invisible until hCaptcha needs an answer.
They are two providers: {guilabel}`HCaptcha` and {guilabel}`HCaptcha Invisible`.
````

````{tab-item} reCAPTCHA
1.  Get a pair of keys for reCAPTCHA version 3 from Google.
1.  Open `@@recaptcha-settings` in the backend of your site, and type both keys.

Visitors see no question.
Google gives each of them a score.
````
`````

(protect-use-label)=

## 🧩 Use the provider in a form

1.  Edit the page, and select the form.
1.  Select the provider in {guilabel}`Captcha provider`, in the settings of the form.
1.  Save the page.

The list has the providers that are installed and set up.

(protect-verify-label)=

## ✅ Verify

Open the page as a visitor, and submit the form.
The site checks the captcha on the server.
A program that calls the REST API without it receives an error.
