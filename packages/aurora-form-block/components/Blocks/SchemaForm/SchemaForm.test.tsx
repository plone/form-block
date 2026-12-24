import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import config from '@plone/registry';
import { WidgetContextProvider } from '@plone/cmsui/components/Form/WidgetContext';
import { TextWidget } from '@plone/cmsui/components/TextWidget/TextWidget';
import { TextareaWidget } from '@plone/cmsui/components/TextareaWidget/TextareaWidget';
import { BooleanWidget } from '@plone/cmsui/components/BooleanWidget/BooleanWidget';
import { SelectWidget } from '@plone/cmsui/components/SelectWidget/SelectWidget';
import type { FormBlockData } from '@plone/form-block';
import { shortForm } from '../../../testing/form';
import SchemaFormBlockEdit from './SchemaFormBlockEdit';
import { SchemaFormBlockSchema } from './schema';

config.registerDefaultWidget(TextWidget);
config.registerWidget({ key: 'choices', definition: SelectWidget });
config.registerWidget({ key: 'type', definition: { boolean: BooleanWidget } });
config.registerWidget({
  key: 'widget',
  definition: { textarea: TextareaWidget },
});

let current: FormBlockData;

function Editor({
  data,
  onSelectBlock,
}: {
  data: FormBlockData;
  onSelectBlock?: () => void;
}) {
  const [value, setValue] = useState(data);
  current = value;
  return (
    <WidgetContextProvider mode="edit" path="/contact">
      <SchemaFormBlockEdit
        data={value}
        block="form"
        setBlock={setValue}
        onSelectBlock={onSelectBlock}
      />
    </WidgetContextProvider>
  );
}

const press = (
  name: string,
  scope = screen as Pick<typeof screen, 'getByRole'>,
) => fireEvent.click(scope.getByRole('button', { name }));
const action = async (title: string, name: string) => {
  press(`Actions for ${title}`);
  fireEvent.click(await screen.findByRole('menuitem', { name }));
};
const fields = () => current.schema?.fieldsets[0].fields;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the settings of the form block', () => {
  const fieldNames = (data?: FormBlockData) =>
    SchemaFormBlockSchema(data ? { formData: data } : {}).fieldsets.flatMap(
      (fieldset) => fieldset.fields,
    );

  it('describes every setting without a block', () => {
    expect(fieldNames()).toEqual(
      expect.arrayContaining(['cancel_label', 'data_wipe', 'recipients']),
    );
  });

  it('hides the settings of what is off', () => {
    expect(fieldNames({ send: true })).toContain('recipients');
    expect(fieldNames({})).not.toContain('recipients');
  });

  it('offers the email fields as variables, and finds the vocabularies', () => {
    const { properties } = SchemaFormBlockSchema({
      formData: {
        schema: {
          fieldsets: [],
          properties: { email: { title: 'Email', factory: 'label_email' } },
        },
      },
    });
    expect(properties.confirmation_recipients.choices).toEqual([
      ['${email}', 'Email'],
    ]);
    expect(properties.captcha.vocabulary).toEqual({
      '@id': '/@vocabularies/plone.formblock.captcha.providers',
    });
  });
});

describe('SchemaFormBlockEdit', () => {
  it('stores the defaults of a new form', async () => {
    render(<Editor data={{ '@type': 'schemaForm' }} />);
    expect(screen.getByText('This form has no fields yet.')).toBeVisible();
    await waitFor(() =>
      expect(current).toMatchObject({
        '@type': 'schemaForm',
        sender: 'noreply@plone.org',
        thankyou: '${formfields}',
      }),
    );
  });

  it('adds a field', async () => {
    render(<Editor data={shortForm} />);
    press('Add a field');
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Radio buttons' }),
    );
    const dialog = within(
      await screen.findByRole('dialog', { name: 'Add Radio buttons' }),
    );
    fireEvent.change(dialog.getByLabelText('Title'), {
      target: { value: 'Favourite colour' },
    });
    fireEvent.change(dialog.getByLabelText('Choices'), {
      target: { value: 'Red\nBlue' },
    });
    fireEvent.click(dialog.getByRole('checkbox', { name: 'Required' }));
    press('Add', dialog);
    await waitFor(() =>
      expect(fields()).toEqual(['name', 'message', 'favourite_colour']),
    );
    expect(current.schema?.properties.favourite_colour).toEqual({
      id: 'favourite_colour',
      title: 'Favourite colour',
      factory: 'radio_group',
      type: 'string',
      widget: 'radio_group',
      values: ['Red', 'Blue'],
      choices: [
        ['Red', 'Red'],
        ['Blue', 'Blue'],
      ],
    });
    expect(current.schema?.required).toEqual(['name', 'favourite_colour']);
  });

  it('does not add a field without a title', async () => {
    render(<Editor data={shortForm} />);
    press('Add a field');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Number' }));
    const dialog = within(
      await screen.findByRole('dialog', { name: 'Add Number' }),
    );
    press('Add', dialog);
    await waitFor(() => expect(dialog.getByLabelText('Title')).toBeInvalid());
    expect(fields()).toEqual(['name', 'message']);
  });

  it('edits a field', async () => {
    render(<Editor data={shortForm} />);
    press('Edit Name');
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByLabelText('Id')).toHaveValue('name');
    fireEvent.change(dialog.getByLabelText('Title'), {
      target: { value: 'Full name' },
    });
    press('Save', dialog);
    await waitFor(() =>
      expect(current.schema?.properties.name.title).toBe('Full name'),
    );
  });

  it('moves, duplicates and removes a field', async () => {
    render(<Editor data={shortForm} />);
    await action('Message', 'Move up');
    expect(fields()).toEqual(['message', 'name']);
    await action('Name', 'Duplicate');
    expect(fields()).toEqual(['message', 'name', 'name_1']);
    await action('Message', 'Remove');
    const dialog = within(
      await screen.findByRole('dialog', { name: 'Remove Message?' }),
    );
    press('Remove', dialog);
    await waitFor(() => expect(fields()).toEqual(['name', 'name_1']));
  });

  it('adds and renames a fieldset', async () => {
    render(<Editor data={shortForm} />);
    press('Add a fieldset');
    let dialog = within(await screen.findByRole('dialog'));
    fireEvent.change(dialog.getByLabelText('Title'), {
      target: { value: 'Visit' },
    });
    press('Add', dialog);
    await screen.findByRole('heading', { name: 'Visit' });
    press('Rename Visit');
    dialog = within(await screen.findByRole('dialog'));
    fireEvent.change(dialog.getByLabelText('Title'), {
      target: { value: 'Your visit' },
    });
    press('Save', dialog);
    await screen.findByRole('heading', { name: 'Your visit' });
    expect(current.schema?.fieldsets[1]).toEqual({
      id: 'visit',
      title: 'Your visit',
      fields: [],
    });
  });

  it('selects the block when the editor presses one of its buttons', () => {
    const onSelectBlock = vi.fn();
    render(<Editor data={shortForm} onSelectBlock={onSelectBlock} />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Edit Name' }));
    expect(onSelectBlock).toHaveBeenCalled();
  });

  it('keeps its keys away from the page editor', () => {
    const onKeyDown = vi.fn();
    render(
      <div role="presentation" onKeyDown={onKeyDown}>
        <Editor data={shortForm} />
      </div>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Edit Name' }), {
      key: 'Enter',
    });
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('shows the stored answers, and clears them', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'DELETE'
        ? new Response(null, { status: 204 })
        : Response.json({
            items: [
              {
                id: 1,
                block_id: { value: 'form' },
                name: { label: 'Name', value: 'Ada' },
              },
            ],
          }),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<Editor data={shortForm} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Stored answers' }));
    expect(await screen.findByText('1 answer')).toBeVisible();
    expect(screen.getByRole('rowheader', { name: 'Ada' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Export data' })).toHaveAttribute(
      'href',
      '/@form-block-export/contact?block_id=form',
    );
    press('Clear data');
    press('Clear data', within(await screen.findByRole('dialog')));
    expect(await screen.findByText('0 answers')).toBeVisible();
  });

  it('has no stored answers to show for a form that stores none', () => {
    render(<Editor data={{ ...shortForm, store: false }} />);
    expect(screen.queryByRole('radio')).toBeNull();
  });
});
