import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRoutesStub } from 'react-router';
import { expect } from '../../.storybook/test';
import { everyField, shortForm } from '../../testing/form';
import { PublishedForm } from './PublishedForm';

const meta = {
  title: 'Form/Published form',
  component: PublishedForm,
  args: { location: { blockId: 'story', path: '/contact' } },
  decorators: [
    // The form reads the URL, and goes to another page.
    (Story) => {
      const Stub = createRoutesStub([
        { path: '*', Component: () => <Story /> },
      ]);
      return (
        <div className="plone-content w-160 max-w-full">
          <Stub />
        </div>
      );
    },
  ],
} satisfies Meta<typeof PublishedForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every type of field, in two fieldsets. */
export const EveryField: Story = { args: { data: everyField } };

/** The visitor left a required field empty. */
export const Errors: Story = {
  args: { data: shortForm },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Submit' }));
    await expect(await canvas.findByText('Fill in this field.')).toBeVisible();
  },
};

/** The question of the No Robots captcha. */
export const NoRobots: Story = {
  args: {
    data: {
      ...shortForm,
      captcha: 'norobots-captcha',
      captcha_props: {
        provider: 'norobots-captcha',
        title: 'What is 10 + 4?',
      },
    },
  },
};
