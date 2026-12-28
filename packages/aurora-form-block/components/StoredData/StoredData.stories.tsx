import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from '../../.storybook/test';
import { StoredData } from './StoredData';

const answers = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  block_id: { value: 'story' },
  name: { label: 'Name', value: `Visitor ${index + 1}` },
  agree: { label: 'I accept the code of conduct', value: index % 2 === 0 },
  date: { label: 'Date', value: '2026-05-04T10:30:00' },
}));

const answering = (items: unknown[]) => () => {
  const original = window.fetch;
  window.fetch = async (input, init) =>
    String(input).startsWith('/@form-block-data')
      ? Response.json({ items })
      : original(input, init);
  return () => {
    window.fetch = original;
  };
};

const meta = {
  title: 'Editor/Stored answers',
  component: StoredData,
  args: { path: '/contact', blockId: 'story' },
  decorators: [
    (Story) => (
      <div className="plone-content w-180 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StoredData>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  beforeEach: answering(answers),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('12 answers')).toBeVisible();
  },
};

export const Empty: Story = { beforeEach: answering([]) };
