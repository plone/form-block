/**
 * Helpers for the `${field_id}` variables in the settings of a form.
 * @module helpers/variables
 */

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape a text for HTML. */
export const escapeHTML = (text: string): string =>
  text.replace(/[&<>"']/g, (character) => ENTITIES[character]);

const VARIABLE_PATTERN = /\$\{([^}]+)\}/g;

const hasOwn = (values: object, name: string): boolean =>
  Object.prototype.hasOwnProperty.call(values, name);

/**
 * Wrap a field id in the `${...}` marker the backend expects. An empty value is
 * returned as it is.
 */
export function wrapVariable(value?: string): string | undefined {
  return value ? '${' + value + '}' : value;
}

/**
 * Remove the `${...}` marker from a value. An empty value is returned as it is.
 */
export function unwrapVariable(value?: string): string | undefined {
  return value ? value.replace(/[${}]/g, '') : value;
}

/**
 * Replace the variables of an HTML template.
 *
 * It replaces all variables in one pass, so a variable inside a value is not
 * replaced. A variable without a value is removed, as the backend does.
 *
 * @param {string} template HTML with `${name}` variables.
 * @param {Object} values Values by name. They are text, and are escaped.
 * @param {Object} fragments HTML by name, inserted as it is. Never use it for
 *   something a visitor entered. It takes precedence over `values`.
 * @return {string} HTML with the variables replaced
 */
export function substituteVariables(
  template: string | undefined,
  values: Record<string, unknown>,
  fragments: Record<string, string> = {},
): string {
  return (template || '').replace(VARIABLE_PATTERN, (_match, name: string) => {
    if (hasOwn(fragments, name)) {
      return fragments[name];
    }
    return hasOwn(values, name) ? escapeHTML(String(values[name] ?? '')) : '';
  });
}
