import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FormBlockData } from '@plone/form-block';
import { expect, within } from '../../../.storybook/test';
import { everyField, shortForm } from '../../../testing/form';
import SchemaFormBlockEdit from './SchemaFormBlockEdit';

function Editor({ data }: { data: FormBlockData }) {
  const [value, setValue] = useState(data);
  return (
    <div className="plone-content w-180 max-w-full">
      <SchemaFormBlockEdit data={value} block="story" setBlock={setValue} />
    </div>
  );
}

const meta = {
  title: 'Editor/Form builder',
  component: Editor,
} satisfies Meta<typeof Editor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A form that the editor just added to the page. */
export const Empty: Story = { args: { data: {} } };

export const EveryField: Story = { args: { data: everyField } };

/** The settings of a field, in a dialog. */
export const FieldSettings: Story = {
  args: { data: shortForm },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Edit Name' }),
    );
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).getByLabelText('Id')).toHaveValue('name');
  },
};
