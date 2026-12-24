import { describe, expect, it } from 'vitest';
import {
  applySettingsConditions,
  buildSettingsSchema,
  SETTINGS_MESSAGES,
  type SettingsMessages,
} from './settings';

const messages = Object.fromEntries(
  SETTINGS_MESSAGES.map((id) => [id, id]),
) as SettingsMessages;

const schema = buildSettingsSchema(messages);
const fields = (settings: typeof schema) =>
  settings.fieldsets.flatMap((fieldset) => fieldset.fields);

describe('buildSettingsSchema', () => {
  it('describes every field that it shows', () => {
    fields(schema).forEach((field) => {
      expect(schema.properties[field]?.title, field).toBeTruthy();
    });
    expect(schema.required).toEqual([]);
  });

  it('takes the configuration of the site', () => {
    const { properties } = buildSettingsSchema(messages, {
      defaultSender: 'site@example.org',
    });
    expect(properties.sender.default).toBe('site@example.org');
    expect(properties.sender_name.default).toBe('Plone');
  });
});

describe('applySettingsConditions', () => {
  it('hides the fields of the settings that are off', () => {
    const shown = fields(applySettingsConditions(schema, {}));
    expect(shown).not.toContain('recipients');
    expect(shown).not.toContain('data_wipe');
    expect(shown).not.toContain('cancel_label');
    expect(shown).not.toContain('sender');
  });

  it('shows the sender for either kind of email', () => {
    [{ send: true }, { send_confirmation: true }].forEach((data) => {
      expect(fields(applySettingsConditions(schema, data))).toContain('sender');
    });
  });

  it('shows every field when every setting is on', () => {
    const data = {
      show_cancel: true,
      send: true,
      send_confirmation: true,
      store: true,
    };
    const applied = applySettingsConditions(schema, data);
    expect(fields(applied)).toEqual(fields(schema));
    expect(applied.required).toEqual(['confirmation_recipients']);
  });

  it('requires that the form does something with its answers', () => {
    expect(applySettingsConditions(schema, {}).required).toEqual([
      'store',
      'send',
    ]);
  });

  it('takes the subject and the recipients from the page and the form', () => {
    const { properties } = applySettingsConditions(
      schema,
      {
        schema: {
          fieldsets: [],
          properties: { mail: { title: 'E-mail', factory: 'label_email' } },
        },
      },
      { title: 'Contact' },
    );
    expect(properties.subject.default).toBe('Contact');
    expect(properties.confirmation_recipients.choices).toEqual([
      ['mail', 'E-mail'],
    ]);
  });
});
