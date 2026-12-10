export type ParityValue = string | number | boolean | null | undefined | ParityValue[] | ParityObject;

export interface ParityObject {
  [key: string]: ParityValue;
}

export interface ParityDocument extends ParityObject {
  _id: string;
  _type: string;
}

export type ParityFindingKind =
  | 'missing-document'
  | 'missing-field'
  | 'differs'
  | 'extra-document'
  | 'duplicate-document';

export interface ParityFinding {
  kind: ParityFindingKind;
  documentId: string;
  path: string;
}

const FAILING_KINDS: ParityFindingKind[] = ['missing-document', 'missing-field', 'duplicate-document'];
const SINGLETON_SUFFIX = '-singleton';
const DRAFT_PREFIX = 'drafts.';

export function hasFailures(findings: ParityFinding[]): boolean {
  return findings.some((finding) => FAILING_KINDS.includes(finding.kind));
}

export function compareDocuments(
  expectedDocuments: ParityDocument[],
  actualDocuments: ParityDocument[],
): ParityFinding[] {
  const published = actualDocuments.filter((doc) => !doc._id.startsWith(DRAFT_PREFIX));
  const actualById = new Map(published.map((doc) => [doc._id, doc]));
  const expectedIds = new Set(expectedDocuments.map((doc) => doc._id));

  const findings = expectedDocuments.flatMap((expected) => {
    const actual = actualById.get(expected._id);
    if (!actual) return [{ kind: 'missing-document' as const, documentId: expected._id, path: '' }];
    return compareValues(expected, actual, '').map((finding) => ({
      ...finding,
      documentId: expected._id,
    }));
  });

  const singletonTypes = new Set(
    expectedDocuments.filter((doc) => doc._id.endsWith(SINGLETON_SUFFIX)).map((doc) => doc._type),
  );
  // A second document of a singleton type can be read by queries instead of the real one.
  const extras = published
    .filter((doc) => !expectedIds.has(doc._id))
    .map((doc) => ({
      kind: singletonTypes.has(doc._type) ? ('duplicate-document' as const) : ('extra-document' as const),
      documentId: doc._id,
      path: '',
    }));

  return [...findings, ...extras];
}

type PathFinding = Omit<ParityFinding, 'documentId'>;

function compareValues(expected: ParityValue, actual: ParityValue, path: string): PathFinding[] {
  if (isEmpty(expected)) return [];
  if (isEmpty(actual)) return [{ kind: 'missing-field', path }];
  if (Array.isArray(expected)) return compareArrays(expected, actual, path);
  if (isObject(expected)) return compareObjects(expected, actual, path);
  return expected === actual ? [] : [{ kind: 'differs', path }];
}

function compareObjects(expected: ParityObject, actual: ParityValue, path: string): PathFinding[] {
  if (!isObject(actual)) return [{ kind: 'differs', path }];
  return Object.keys(expected)
    .filter((key) => !key.startsWith('_'))
    .flatMap((key) => compareValues(expected[key], actual[key], joinPath(path, key)));
}

function compareArrays(expected: ParityValue[], actual: ParityValue, path: string): PathFinding[] {
  if (!Array.isArray(actual)) return [{ kind: 'differs', path }];
  const keyed = expected.every(hasKey) && actual.every(hasKey);
  return expected.flatMap((item, index) => {
    const label = keyed ? (item as ParityObject)._key : String(index);
    const match = keyed
      ? actual.find((candidate) => (candidate as ParityObject)._key === label)
      : actual[index];
    return compareValues(item, match, `${path}[${label}]`);
  });
}

function hasKey(value: ParityValue): boolean {
  return isObject(value) && typeof value._key === 'string';
}

function isObject(value: ParityValue): value is ParityObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEmpty(value: ParityValue): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function joinPath(parent: string, key: string): string {
  return parent ? `${parent}.${key}` : key;
}
