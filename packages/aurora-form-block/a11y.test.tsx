import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { createRoutesStub } from 'react-router';
import SchemaFormBlockEdit from './components/Blocks/SchemaForm/SchemaFormBlockEdit';
import { PublishedForm } from './components/PublishedForm/PublishedForm';
import { everyField } from './testing/form';

const violations = async (container: Element) =>
  (await axe(container)).violations.map(({ id, nodes }) => [
    id,
    nodes.map(({ html }) => html.slice(0, 200)),
  ]);

describe('accessibility', () => {
  it('has no violations in the published form, nor in its errors', async () => {
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <PublishedForm
            data={{
              ...everyField,
              captcha: 'honeypot',
              captcha_props: { provider: 'protected_1' },
            }}
            location={{ blockId: 'form', path: '/' }}
          />
        ),
      },
    ]);
    const { container } = render(<Stub />);
    expect(await violations(container)).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Join' }));
    await screen.findByRole('alert');
    expect(await violations(container)).toEqual([]);
  });

  it('has no violations in the form builder', async () => {
    const { container } = render(
      <SchemaFormBlockEdit data={everyField} block="form" setBlock={vi.fn()} />,
    );
    expect(await violations(container)).toEqual([]);
  });
});
