---
myst:
  html_meta:
    "description": "The endpoints that plone.formblock adds to the REST API of Plone."
    "property=og:description": "The endpoints that plone.formblock adds to the REST API of Plone."
    "property=og:title": "REST API"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🔌 REST API

`plone.formblock` adds these endpoints to the {term}`plone.restapi` of the site.
Each address is relative to the page with the form.

| Endpoint | Does | Permission |
| --- | --- | --- |
| `POST @schemaform-data` | Submits a form | View |
| `GET @form-data` | Returns the stored answers | Modify portal content |
| `GET @form-data-export` | Returns the stored answers as CSV | Modify portal content |
| `DELETE @form-data-clear` | Deletes the stored answers | Modify portal content |
| `POST @validate-email-address` | Sends a code to an address | View |
| `POST @validate-email-token` | Checks a code | View |

(rest-api-submit-label)=

## ✉️ Submit a form

```http
POST /contact-us/@schemaform-data HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "block_id": "contact-form",
  "data": {
    "name": "Ada Lovelace",
    "email": "ada@example.com"
  }
}
```

| Key | Value |
| --- | --- |
| `block_id` | The id of the block, required |
| `data` | The answers, by the id of the field, required |
| `captcha` | `{"provider", "props", "token"}`, for a form with a captcha |
| `otp` | The code that the visitor received by email |

The backend ignores answers to fields that the form does not have.
The response has the answers, without the files.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "data": {
    "name": "Ada Lovelace",
    "email": "ada@example.com"
  }
}
```

A file is an object with its content.

```json
{
  "data": "UGxvbmU=",
  "encoding": "base64",
  "content-type": "text/plain",
  "filename": "note.txt"
}
```

(rest-api-submit-errors-label)=

### ⚠️ Errors

An answer that does not match the schema gives a `400` response.
Its `message` is a JSON list, with an error for each problem.

```json
{
  "message": "[{\"message\": \"'name' is a required property\"}]",
  "type": "BadRequest"
}
```

An error about one field also has its id in `field`.
A processor that fails gives a `500` response.

(rest-api-data-label)=

## 📖 Read the stored answers

`GET @form-data?block_id=contact-form` returns the answers of a form that stores them.

```json
{
  "@id": "http://localhost:8080/Plone/contact-us/@form-data",
  "items": [
    {
      "id": 1234,
      "block_id": { "label": "block_id", "value": "contact-form" },
      "date": { "label": "date", "value": "2026-05-04T10:30:00" },
      "name": { "label": "Your name", "value": "Ada Lovelace" },
      "__expired": false
    }
  ],
  "items_total": 1,
  "expired_total": 0
}
```

(rest-api-export-label)=

## 📤 Export the stored answers

`GET @form-data-export?block_id=contact-form` returns a CSV file, with a column for each field and the column `date`.
Without `block_id`, the file has the answers of every form of the page.

(rest-api-clear-label)=

## 🗑️ Delete the stored answers

`DELETE @form-data-clear` takes these keys in its body, and returns `204`.

| Body | Deletes |
| --- | --- |
| `{"block_id": "contact-form"}` | The answers of the form |
| `{"block_id": "contact-form", "expired": true}` | Its answers older than its {guilabel}`Data wipe` |
| `{}` | Every answer of the page |

(rest-api-verify-label)=

## 🔑 Verify an address

`POST @validate-email-address` sends a code to an address.
The form must send emails to an address that the visitor types.

```json
{
  "email": "ada@example.com",
  "uid": "contact-form"
}
```

`uid` is the id of the block.
The response is `204`, or `429` when the address received too many messages.
A code is valid for at least 5 minutes.
Send it as `otp` when you submit the form.

`POST @validate-email-token` checks a code before the submission.
It takes the same keys, with the code in `otp`.

An address receives at most 5 codes and unverified confirmations per hour, from each Plone process.

```{seealso}
{ref}`submissions-verified-label` explains what a verified address changes.
```
