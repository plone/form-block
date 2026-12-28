import { readFileSync } from 'node:fs';
import path from 'node:path';
import { FIELD_FACTORIES } from '@plone/form-block';
import { describe, expect, it } from 'vitest';
import { SchemaFormBlockSchema } from './SchemaForm/schema';

const docs = readFileSync(
  path.join(__dirname, 'SchemaForm', 'docs.block.md'),
  'utf-8',
);

describe('docs.block.md', () => {
  it('documents the block, with an example', () => {
    expect(docs).toMatch(/^---\nblock: schemaForm\n/);
    expect(docs).toContain('"@type": "schemaForm"');
  });

  it.each(
    SchemaFormBlockSchema().fieldsets.flatMap((fieldset) => fieldset.fields),
  )('documents the setting %s', (name) => {
    expect(docs).toContain(`\`${name}\``);
  });

  it.each([...FIELD_FACTORIES])('documents the field type %s', (factory) => {
    expect(docs).toContain(`\`${factory}\``);
  });
});
