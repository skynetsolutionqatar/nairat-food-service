/**
 * A failed or incomplete Sanity read must throw. Next.js then keeps serving the last good cached
 * page. Returning an empty value instead would cache an empty page.
 */
export class ContentFetchError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ContentFetchError';
  }
}

export function requireDocument<T>(name: string, document: T | null | undefined): T {
  if (document === null || document === undefined) {
    throw new ContentFetchError(`Sanity has no published "${name}" document.`);
  }
  return document;
}

export function requireItems<T>(name: string, items: T[] | null | undefined): T[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ContentFetchError(`Sanity returned no "${name}" items.`);
  }
  return items;
}

export function requireFields<T extends object>(name: string, document: T, fields: string[]): T {
  const record = document as Record<string, unknown>;
  const missing = fields.filter((field) => isBlank(record[field]));
  if (missing.length > 0) {
    throw new ContentFetchError(`"${name}" is missing required fields: ${missing.join(', ')}.`);
  }
  return document;
}

/** Checks every item of a list; the error names the first item that is incomplete. */
export function requireItemFields<T extends { _id?: string }>(name: string, items: T[], fields: string[]): T[] {
  for (const item of items) {
    const record = item as Record<string, unknown>;
    const missing = fields.filter((field) => isBlank(record[field]));
    if (missing.length > 0) {
      throw new ContentFetchError(`"${name}" item ${item._id ?? '(no id)'} is missing required fields: ${missing.join(', ')}.`);
    }
  }
  return items;
}

function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}
