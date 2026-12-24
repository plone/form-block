---
myst:
  html_meta:
    "description": "Add your own captcha provider to the backend and to the frontend of your site."
    "property=og:description": "Add your own captcha provider to the backend and to the frontend of your site."
    "property=og:title": "Add a captcha provider"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🤖 Add a captcha provider

This guide shows you how to add a captcha provider, with a code word as the example.
The backend offers and checks the captcha.
The frontend draws it.

(captcha-backend-label)=

## 🐍 Check the captcha in the backend

1.  Write the provider in `codeword.py`, in your package.

    ```python
    from plone.formblock.captcha import CaptchaSupport
    from zExceptions import BadRequest


    class CodewordSupport(CaptchaSupport):
        """Asks for the code word of the event."""

        name = "Code word"

        def isEnabled(self) -> bool:
            return True

        def serialize(self) -> dict:
            return {"provider": "codeword"}

        def verify(self, form_data: dict | None = None) -> None:
            data = (form_data or {}).get("data") or {}
            if data.get("captchaWidget") != "plone":
                raise BadRequest("This is not the code word.")
    ```

    `serialize` returns what the frontend needs, such as a public key.
    Everyone can read it.

1.  Register it with a name, in the `configure.zcml` of your package.

    ```xml
    <configure xmlns="http://namespaces.zope.org/zope">

      <adapter
          factory=".codeword.CodewordSupport"
          provides="plone.formblock.interfaces.ICaptchaSupport"
          for="* zope.publisher.interfaces.browser.IBrowserRequest"
          name="codeword"
          />

    </configure>
    ```

1.  Restart Plone.

(captcha-frontend-label)=

## 🎨 Draw the captcha in the frontend

`````{tab-set}
````{tab-item} Plone Aurora
Write a component that sets the value of `captchaWidget`, and register it with the name of the provider.

```tsx
import { TextField } from '@plone/quanta';
import { CAPTCHA_FIELD } from '@plone/form-block';
import type { ConfigType } from '@plone/registry';
import type { CaptchaComponentProps } from '@plone/aurora-form-block';

const Codeword = ({ value, onChange, errorMessage }: CaptchaComponentProps) => (
  <TextField
    label="Code word"
    isRequired
    validationBehavior="aria"
    isInvalid={!!errorMessage}
    errorMessage={errorMessage}
    value={String(value ?? '')}
    onChange={(word) => onChange(CAPTCHA_FIELD, word || undefined)}
  />
);

export default function install(config: ConfigType) {
  Object.assign(config.blocks.blocksConfig.schemaForm, {
    captchaComponents: { codeword: Codeword },
  });
  return config;
}
```
````

````{tab-item} Volto
Register a widget with the name of the provider.
It receives what `serialize` returned in `captcha_props`.

```tsx
import type { ConfigType } from '@plone/registry';
import TextWidget from '@plone/volto/components/manage/Widgets/TextWidget';

const Codeword = ({ id, value, onChange }) => (
  <TextWidget
    id={id}
    title="Code word"
    required
    value={value}
    onChange={onChange}
  />
);

export default function applyConfig(config: ConfigType) {
  config.registerWidget({
    key: 'widget',
    definition: { codeword: Codeword },
  });
  return config;
}
```
````
`````

The value can also be a function that returns a token.
The form calls it when the visitor submits, for tokens that are valid for a short time.

(captcha-verify-label)=

## ✅ Verify

1.  Select {guilabel}`Code word` in {guilabel}`Captcha provider`, in the settings of a form.
1.  Submit the form with a wrong word.
    The form shows the message of the backend.
1.  Submit it with the right word.
