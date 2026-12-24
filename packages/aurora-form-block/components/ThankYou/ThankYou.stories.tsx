import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FormSchema } from '@plone/form-block';
import { everyField } from '../../testing/form';
import { ThankYou } from './ThankYou';

const meta = {
  title: 'Form/Thank you message',
  component: ThankYou,
  decorators: [
    (Story) => (
      <div className="plone-content w-160 max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    data: everyField,
    schema: everyField.schema as FormSchema,
    submission: {
      name: 'Ada <b>Lovelace</b>',
      topics: ['Volto', 'Aurora'],
      agree: true,
      arrival: '2026-05-04',
    },
  },
} satisfies Meta<typeof ThankYou>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The variables take the answers, which are escaped. */
export const Default: Story = {};
