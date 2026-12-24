import { describe, expect, it } from 'vitest';
import { locateForms } from './locateForms';

describe('locateForms', () => {
  const content = () =>
    ({
      '@id': '/contact',
      blocks: {
        main: {
          '@type': 'plate',
          value: [
            { type: 'p', children: [{ text: '' }] },
            {
              type: 'grid',
              children: [
                { type: 'ploneBlock', '@type': 'schemaForm', id: 'inside' },
              ],
            },
          ],
        },
        volto: { '@type': 'schemaForm' },
      },
    }) as never;
  const locate = async (url: string) => {
    const page = content() as {
      blocks: {
        main: { value: Array<{ children: Array<{ location?: unknown }> }> };
        volto: { location?: unknown };
      };
    };
    await locateForms({
      content: page as never,
      request: new Request(`http://localhost${url}`),
    });
    return [
      page.blocks.main.value[1].children[0].location,
      page.blocks.volto.location,
    ];
  };

  it('tells each form its block and its path', async () => {
    await expect(locate('/contact')).resolves.toEqual([
      { blockId: 'inside', path: '/contact' },
      { blockId: 'volto', path: '/contact' },
    ]);
  });

  it('leaves the content of the editor alone, which saves it', async () => {
    await expect(locate('/@@edit/contact')).resolves.toEqual([
      undefined,
      undefined,
    ]);
  });
});
