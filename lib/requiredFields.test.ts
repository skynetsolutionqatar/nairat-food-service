import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemaTypes } from '../sanity/schemaTypes';
import { REQUIRED_FIELDS } from '../sanity/lib/requiredFields';

interface SchemaField {
  name: string;
  validation?: (rule: unknown) => unknown;
}

/** Runs a field's validation against a stand-in rule and reports whether `required()` was called. */
function isRequired(field: SchemaField): boolean {
  if (!field.validation) return false;
  const calls: string[] = [];
  const rule: unknown = new Proxy(
    {},
    {
      get: (_target, method: string) => (..._args: unknown[]) => {
        calls.push(method);
        return rule;
      },
    },
  );
  field.validation(rule);
  return calls.includes('required');
}

function fieldsOf(typeName: string): SchemaField[] {
  const type = schemaTypes.find((candidate) => candidate.name === typeName) as unknown as { fields: SchemaField[] };
  assert.ok(type, `schema type "${typeName}" does not exist`);
  return type.fields;
}

for (const [typeName, names] of Object.entries(REQUIRED_FIELDS)) {
  test(`Studio requires every field the site cannot render without: ${typeName}`, () => {
    const fields = fieldsOf(typeName);
    const notRequired = names.filter((name) => {
      const field = fields.find((candidate) => candidate.name === name);
      assert.ok(field, `${typeName} has no field "${name}"`);
      return !isRequired(field);
    });
    assert.deepEqual(notRequired, [], `${typeName}: not marked required in the schema`);
  });
}

test('category pages also require the banner text and image that visitors see', () => {
  const fields = fieldsOf('categoryPage');
  for (const name of ['subtitle', 'badge', 'bannerImage']) {
    assert.ok(isRequired(fields.find((field) => field.name === name)!), `categoryPage.${name} is not required`);
  }
});
