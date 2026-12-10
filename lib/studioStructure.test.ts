import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { StructureBuilder } from 'sanity/structure';
import { schemaTypes } from '../sanity/schemaTypes';
import { structure } from '../sanity/structure';
import { PRODUCT_CATEGORY_SLUGS } from './productCategories';

/** A stand-in for Sanity's structure builder that records the navigation tree. */
interface TreeNode {
  kind: 'list' | 'item' | 'document' | 'documentList' | 'divider';
  props: Record<string, unknown[]>;
  children: TreeNode[];
}

function createNode(kind: TreeNode['kind']): TreeNode {
  const target: TreeNode = { kind, props: {}, children: [] };
  const proxy: TreeNode = new Proxy(target, {
    get(object, property: string) {
      if (property in object) return object[property as keyof TreeNode];
      return (...args: unknown[]) => {
        object.props[property] = args;
        if (property === 'child') object.children.push(args[0] as TreeNode);
        if (property === 'items') object.children.push(...(args[0] as TreeNode[]));
        return proxy;
      };
    },
  });
  return proxy;
}

const fakeBuilder = {
  list: () => createNode('list'),
  listItem: () => createNode('item'),
  document: () => createNode('document'),
  documentList: () => createNode('documentList'),
  divider: () => createNode('divider'),
  documentTypeListItem: (type: string) => {
    const item = createNode('item');
    item.props.title = [type];
    item.children.push(Object.assign(createNode('documentList'), {}));
    item.children[0].props.filter = [`_type == "${type}"`];
    return item;
  },
  documentTypeList: (type: string) => {
    const list = createNode('documentList');
    list.props.filter = [`_type == "${type}"`];
    return list;
  },
} as unknown as StructureBuilder;

const root = structure(fakeBuilder, {} as never) as unknown as TreeNode;

function walk(node: TreeNode, visit: (node: TreeNode) => void): void {
  visit(node);
  node.children.forEach((child) => walk(child, visit));
}

const titleOf = (node: TreeNode): string => String(node.props.title?.[0] ?? '');

function section(title: string): TreeNode {
  const found = root.children.find((item) => titleOf(item) === title);
  assert.ok(found, `Studio has no top-level section "${title}"`);
  return found;
}

function documentsIn(node: TreeNode): string[] {
  const ids: string[] = [];
  walk(node, (n) => n.kind === 'document' && ids.push(String(n.props.documentId?.[0])));
  return ids;
}

function listFiltersIn(node: TreeNode): string[] {
  const filters: string[] = [];
  walk(node, (n) => n.kind === 'documentList' && filters.push(String(n.props.filter?.[0])));
  return filters;
}

test('every document type in the schema can be reached in Studio', () => {
  const reached = new Set<string>();
  walk(root, (node) => {
    if (node.kind === 'document') reached.add(String(node.props.schemaType?.[0]));
    if (node.kind === 'documentList') {
      const match = /_type == "(\w+)"/.exec(String(node.props.filter?.[0]));
      if (match) reached.add(match[1]);
    }
  });
  const unreachable = schemaTypes.map((type) => type.name).filter((name) => !reached.has(name));
  assert.deepEqual(unreachable, [], 'these document types cannot be opened from Studio');
});

test('no title carries a count that would go stale', () => {
  const titles: string[] = [];
  walk(root, (node) => titles.push(titleOf(node), String(node.props.title?.[0] ?? '')));
  assert.deepEqual(titles.filter((title) => /\(\d+\)/.test(title)), []);
});

test('each page keeps its own lists next to its page document', () => {
  const expectations: Array<[string, string[], string[]]> = [
    ['Home', ['homePage-singleton'], ['partner']],
    ['Company', ['companyPage-singleton', 'companyProfile-singleton'], []],
    ['Sourcing & Quality', ['qualityPage-singleton'], ['qualityCert']],
    ['Services', ['servicesPage-singleton'], ['service']],
    ['Partners', ['partnersPage-singleton'], ['partner']],
    ['Contact Us', ['contactPage-singleton', 'companyProfile-singleton'], []],
    ['Privacy Policy', ['privacyPage-singleton'], []],
    ['Terms & Conditions', ['termsPage-singleton'], []],
  ];
  for (const [title, documents, lists] of expectations) {
    const node = section(title);
    assert.deepEqual(documentsIn(node).sort(), [...documents].sort(), `${title}: documents`);
    for (const type of lists) {
      assert.ok(
        listFiltersIn(node).some((filter) => filter.includes(`_type == "${type}"`)),
        `${title} has no list of ${type}`,
      );
    }
  }
});

test('site-wide settings are one click from the top of Studio', () => {
  assert.deepEqual(documentsIn(section('Site Settings')), ['siteSettings-singleton']);
});

test('each product category has its banner document and its own product list', () => {
  const products = section('Our Products');
  for (const slug of PRODUCT_CATEGORY_SLUGS) {
    const category = products.children[0].children.find((item) => documentsIn(item).includes(`categoryPage-${slug}`));
    assert.ok(category, `no group for category ${slug}`);
    assert.ok(
      listFiltersIn(category).some((filter) => filter.includes('_type == "product"') && filter.includes(`"${slug}"`)),
      `${slug} has no product list`,
    );
  }
});
