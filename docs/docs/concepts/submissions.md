---
myst:
  html_meta:
    "description": "The path of a submission, from the browser to the emails and the stored answers, and how the visitor is protected."
    "property=og:description": "The path of a submission, from the browser to the emails and the stored answers, and how the visitor is protected."
    "property=og:title": "What happens to a submission"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 📨 What happens to a submission

A submission goes through the same steps in both frontends.

```{mermaid}
:alt: The form checks the answers and submits them. The backend keeps the answers of known fields, checks them, checks the captcha, notifies an event, and runs the processors, which send emails and store the answers.
:caption: The path of a submission

flowchart TD
    form["The form checks the answers"] --> known["Keep the answers of known fields"]
    known --> schema["Check them against the schema"]
    schema --> captcha["Check the captcha"]
    captcha --> event["Notify the event"]
    event --> email["Send the emails"]
    email --> store["Store the answers"]
    store --> own["Run your processors"]
```

(submissions-twice-label)=

## 🔁 Why the answers are checked twice

The form checks the answers to help the visitor.
It shows what is wrong next to each field, before anything is sent.

Those checks do not protect the site.
Anyone can call the REST API without the form.
The backend checks everything again, against the schema stored in the page.

(submissions-text-label)=

## 🧼 Answers are text

An answer appears in the thank you message, in emails, and in a CSV file.
In each of them, the add-on treats it as text.
HTML in an answer is shown as the visitor typed it.
A formula in an answer does not run in a spreadsheet.

(submissions-verified-label)=

## 🔑 Why a confirmation leaves out the answers

A form that confirms submissions sends an email to an address that anyone can type.
If that email had the answers, a stranger could use the form to send their own text to anyone, in the name of your site.

The add-on sends the answers only to an address that the visitor proved to own.
The visitor receives a code by email, and the code is sent with the submission.
Without a code, the confirmation has only the texts that the editor wrote.
The number of messages to one address is limited too.

The backend supports the codes, and the forms do not ask for them yet.
A frontend of your own can use the endpoints in {ref}`rest-api-verify-label`.

(submissions-privacy-label)=

## 🔒 Where the answers live

Stored answers are in the database of Plone, with the page that has the form.
Whoever can edit the page can read them.

An answer can expire, and the site does not delete it on its own.
{ref}`store-answers-delete-label` shows how to delete expired answers.

A form that only sends emails keeps nothing in the site.
