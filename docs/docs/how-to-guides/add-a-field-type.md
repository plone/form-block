---
myst:
  html_meta:
    "description": "Add your own type of field to the form builder and the published form, in Volto and Plone Aurora."
    "property=og:description": "Add your own type of field to the form builder and the published form, in Volto and Plone Aurora."
    "property=og:title": "Add a type of field"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🧩 Add a type of field

This guide shows you how to add a type of field to the form block, with a list of countries as the example.
You need an add-on of your own, with the form block installed.

The backend needs no change.
It checks the answer against the JSON schema of the field.

(add-field-aurora-label)=

## 🌅 In Plone Aurora

1.  Write the component of the field, in `components/CountryField.tsx`.
    It receives the field, its value, and what is wrong with it.

    ```tsx
    import { TextField } from '@plone/quanta';
    import type { FormFieldProps } from '@plone/aurora-form-block';

    export const CountryField = ({
      id,
      field,
      value,
      onChange,
      isRequired,
      isDisabled,
      errorMessage,
    }: FormFieldProps) => (
      <TextField
        name={id}
        label={field.title}
        description={field.description}
        autoComplete="country-name"
        isRequired={isRequired}
        isDisabled={isDisabled}
        validationBehavior="aria"
        isInvalid={!!errorMessage}
        errorMessage={errorMessage}
        value={String(value ?? '')}
        onChange={(country) => onChange(country || undefined)}
      />
    );
    ```

1.  Register the type in the configuration of your add-on.

    ```ts
    import type { ConfigType } from '@plone/registry';
    import { FIELD_FACTORIES } from '@plone/form-block';
    import { CountryField } from './components/CountryField';

    export default function install(config: ConfigType) {
      Object.assign(config.blocks.blocksConfig.schemaForm, {
        fieldFactories: [...FIELD_FACTORIES, 'country'],
        fieldComponents: { country: CountryField },
      });
      return config;
    }
    ```

    Add `@plone/form-block` to the dependencies of your add-on, since it imports it.

1.  Name the type in the translations of your add-on, in `locales/en/common.json`.

    ```json
    {
      "formBlock": {
        "factories": {
          "country": "Country"
        }
      }
    }
    ```

The form builder now offers {guilabel}`Country` in {guilabel}`Add a field`.
A type that the block does not know stores a text, and has the settings of a text field.

(add-field-volto-label)=

## 🌋 In Volto

1.  Register the data that a new field starts with, and its own settings, in the configuration of your add-on.
    Return an empty object when the type has no settings of its own.

    ```ts
    config.registerUtility({
      name: 'country',
      type: 'fieldFactoryInitialData',
      method: () => ({
        type: 'string',
        factory: 'country',
        choices: [
          ['BR', 'Brazil'],
          ['DE', 'Germany'],
          ['IT', 'Italy'],
        ],
      }),
    });

    config.registerUtility({
      name: 'country',
      type: 'fieldFactoryProperties',
      method: () => ({}),
    });
    ```

1.  Offer the type in the form builder.

    ```ts
    const schemaForm = config.blocks.blocksConfig.schemaForm;

    config.blocks.blocksConfig.schemaForm = {
      ...schemaForm,
      additionalFactory: [
        ...schemaForm.additionalFactory,
        { value: 'country', label: 'Country' },
      ],
      filterFactory: [...schemaForm.filterFactory, 'country'],
    };
    ```

Volto draws the field with the widget that matches its data.
A field with `choices` is a select.
{doc}`change-the-look-in-volto` shows how to draw it with your own component.

(add-field-verify-label)=

## ✅ Verify

1.  Edit a page with a form, and add a field of the new type.
1.  Save the page, and submit the form.
1.  Read the answer in the stored answers.
