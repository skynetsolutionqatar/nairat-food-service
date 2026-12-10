export interface Fallback {
  file: string;
  line: number;
  field: string;
  literal: string;
}

export type FallbackStatus = 'same' | 'differs' | 'not-in-sanity';

export interface ClassifiedFallback extends Fallback {
  status: FallbackStatus;
}

export type FieldValueIndex = Map<string, string[]>;

const MINIMUM_LITERAL_LENGTH = 3;

// identifier ( ?. | . ) field ( || | ?? ) 'single' | "double" | `backtick`
const FALLBACK_PATTERN =
  /\b[A-Za-z_]\w*(?:\?\.|\.)([A-Za-z_]\w*)\s*(?:\|\||\?\?)\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\])*)`)/g;

export function extractFallbacks(source: string, file: string): Fallback[] {
  return source.split('\n').flatMap((text, index) =>
    [...text.matchAll(FALLBACK_PATTERN)]
      .map((match) => ({
        file,
        line: index + 1,
        field: match[1],
        literal: unescape(match[2] ?? match[3] ?? match[4] ?? ''),
      }))
      .filter((fallback) => fallback.literal.trim().length >= MINIMUM_LITERAL_LENGTH),
  );
}

export function indexFieldValues(documents: unknown[]): FieldValueIndex {
  const index: FieldValueIndex = new Map();
  documents.forEach((document) => collectValues(document, index));
  return index;
}

export function classifyFallbacks(
  fallbacks: Fallback[],
  index: FieldValueIndex,
): ClassifiedFallback[] {
  return fallbacks.map((fallback) => ({ ...fallback, status: statusOf(fallback, index) }));
}

function statusOf(fallback: Fallback, index: FieldValueIndex): FallbackStatus {
  const values = index.get(fallback.field);
  if (!values) return 'not-in-sanity';
  return values.includes(fallback.literal.trim()) ? 'same' : 'differs';
}

function collectValues(node: unknown, index: FieldValueIndex): void {
  if (Array.isArray(node)) {
    node.forEach((item) => collectValues(item, index));
    return;
  }
  if (typeof node !== 'object' || node === null) return;
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('_')) continue;
    if (typeof value === 'string') addValue(index, key, value);
    else collectValues(value, index);
  }
}

function addValue(index: FieldValueIndex, key: string, value: string): void {
  const trimmed = value.trim();
  if (trimmed === '') return;
  index.set(key, [...(index.get(key) ?? []), trimmed]);
}

function unescape(text: string): string {
  return text.replace(/\\(.)/g, '$1');
}
