import { describe, expect, it } from 'vitest';
import * as editor from './editor';
import * as visitor from './index';
import * as settings from './settings';

describe('the entries of the package', () => {
  it('keep the code for editors out of what visitors download', () => {
    const forEditors = [...Object.keys(editor), ...Object.keys(settings)];
    expect(forEditors).toContain('addField');
    expect(forEditors).toContain('buildSettingsSchema');
    expect(Object.keys(visitor).filter((n) => forEditors.includes(n))).toEqual(
      [],
    );
  });
});
