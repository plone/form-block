import { describe, expect, it } from 'vitest';
import { getInitialData } from './initialData';

describe('initial data', () => {
  it('has the settings that the backend sends emails with', () => {
    expect(getInitialData()).toMatchObject({
      sender: 'noreply@plone.org',
      sender_name: 'Plone',
      thankyou: '${formfields}',
      submit_label: 'Submit',
      schema: { properties: {} },
    });
  });
});
