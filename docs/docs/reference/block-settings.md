---
myst:
  html_meta:
    "description": "The settings of the form block, and the keys that store them."
    "property=og:description": "The settings of the form block, and the keys that store them."
    "property=og:title": "Settings of the block"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# ⚙️ Settings of the block

The block is stored with the type `schemaForm`.
Volto and Plone Aurora store the same keys.

(block-settings-default-label)=

## 📝 Default

| Setting | Key | Value |
| --- | --- | --- |
| Title | `title` | Text above the form |
| Description | `description` | Text below the title |
| Submit button label | `submit_label` | Text |
| Show cancel button | `show_cancel` | `true` or `false` |
| Cancel button label | `cancel_label` | Text, shown with {guilabel}`Show cancel button` |
| Captcha provider | `captcha` | Name of a provider, such as `honeypot` |

(block-settings-confirmation-label)=

## 🙏 Confirmation page

| Setting | Key | Value |
| --- | --- | --- |
| Forward user to | `forward_user_to` | List with one item, `[{"@id": "/thanks"}]` |
| Success message | `success` | Text |
| Thank you message | `thankyou` | Text, with the variables `${formfields}` and `${field_id}` |

(block-settings-mailing-label)=

## ✉️ Mailing

| Setting | Key | Value |
| --- | --- | --- |
| Send confirmation email | `send_confirmation` | `true` or `false` |
| Recipient | `confirmation_recipients` | The email field, as `${field_id}` |
| Fixed attachment | `fixed_attachment` | File attached to each confirmation |
| Mail template | `mail_template` | Name of a template |
| Send email to admin | `send` | `true` or `false` |
| Admin email | `recipients` | Addresses, separated by semicolons |
| Blind copy | `bcc` | Addresses, separated by semicolons |
| Admin info | `admin_info` | Text for the email to the administrators only |
| HTTP Headers | `httpHeaders` | Names of request headers, one per line |
| Sender | `sender` | Address |
| Sender name | `sender_name` | Text |
| Subject | `subject` | Text, with the variables `${field_id}` |
| Email header | `mail_header` | Rich text, `{"data": "<p>Hello</p>"}` |
| Email footer | `mail_footer` | Rich text, `{"data": "<p>Bye</p>"}` |

`sender`, `sender_name`, `bcc`, and `confirmation_recipients` take the variables `${field_id}`.
The answer must be a single email address, except in `sender_name`.

(block-settings-store-label)=

## 🗄️ Store data

| Setting | Key | Value |
| --- | --- | --- |
| Store data | `store` | `true` or `false` |
| Data wipe | `data_wipe` | Number of days after which an answer is expired, or `-1` for never |

(block-settings-schema-label)=

## 🧱 Schema

The key `schema` holds the fields of the form, as a [JSON Schema](https://json-schema.org/).

| Key | Value |
| --- | --- |
| `fieldsets` | List of `{"id", "title", "fields"}`, where `fields` lists the ids of the fields in order |
| `properties` | The fields, by id |
| `required` | List of the ids of the fields that visitors must fill in |

```json
{
  "@type": "schemaForm",
  "title": "Contact us",
  "submit_label": "Send",
  "store": true,
  "data_wipe": -1,
  "schema": {
    "fieldsets": [
      { "id": "default", "title": "Default", "fields": ["name", "email"] }
    ],
    "properties": {
      "name": {
        "id": "name",
        "title": "Your name",
        "factory": "label_text_field",
        "type": "string"
      },
      "email": {
        "id": "email",
        "title": "Your email",
        "factory": "label_email",
        "type": "string",
        "widget": "email"
      }
    },
    "required": ["name"]
  }
}
```
