import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectRetailPartners } from './retailPartners';
import type { PartnerItem } from './contentTypes';

const partner = (id: string, category: PartnerItem['category']): PartnerItem => ({
  id,
  name: id,
  nameAr: id,
  description: id,
  category,
  image: `/${id}.svg`,
});

test('retail partners are every partner except local farms, in the original order', () => {
  const partners = [
    partner('almeera', 'hypermarket'),
    partner('mahaseel', 'agriculture'),
    partner('abc', 'wholesale'),
    partner('talabat', 'quick-commerce'),
  ];
  assert.deepEqual(selectRetailPartners(partners).map((item) => item.id), ['almeera', 'abc', 'talabat']);
});

test('no partners means no retail partners', () => {
  assert.deepEqual(selectRetailPartners([]), []);
});
