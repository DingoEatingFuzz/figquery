import { expect, test } from 'bun:test';
import FigmaDoc from '../src/figma-doc';
import FILE_MOCK from './mocks/file.json';
import IMGS_MOCK from './mocks/image-fills.json';

test('the original API response can be accessed as raw', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
  expect(doc.raw).toEqual(FILE_MOCK);
});

test('raw is frozen', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
  expect(() => {
    doc.raw.document = {};
  }).toThrow('readonly');
});

test('the images map can be accessed at imgs', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
  expect(doc.imgs).toEqual(IMGS_MOCK.meta.images);
});

test('the images map is frozen', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
  expect(() => {
    doc.imgs.newProp = 'foo';
  }).toThrow('not extensible');
});

test('the root node (document) can be accessed as node', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
  expect(doc.node).toEqual(FILE_MOCK.document);
});

test('component IDs can be looked up by name in O(1) time with componentsRl', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
  expect(doc.componentsRl['Card']).toBe(
    Object.entries(FILE_MOCK.components).find(([_id, obj]) => obj.name === 'Card')?.[0]
  );
});

test('components for a set (variants) can be looked up by set name in O(1) time with componentsFromSetRl', () => {
  const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);

  const wellId = Object.entries(FILE_MOCK.componentSets).find(
    ([_id, obj]) => obj.name === 'Excessive Well'
  )?.[0];
  const allWells = Object.entries(FILE_MOCK.components).filter(
    ([_id, obj]: [string, any]) => obj.componentSetId === wellId
  );
  expect(doc.componentsFromSetRl['Excessive Well']).toEqual(allWells.map((n) => n[0]));
});
