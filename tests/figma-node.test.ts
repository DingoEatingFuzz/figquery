import { expect, test } from 'bun:test';
import FigmaDoc from '../src/figma-doc';
import FigmaNode from '../src/figma-node';
import FILE_MOCK from './mocks/file.json';
import IMGS_MOCK from './mocks/image-fills.json';
import type { FigmaApiNode } from '../src/figma-api';
import { fq } from '../src';

const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
const mockChild = FILE_MOCK.document.children[0] as unknown as FigmaApiNode;

test('the original API JSON can be accessed at node', () => {
  const node = new FigmaNode(doc, mockChild);
  expect(node.node).toEqual(mockChild);
});

test('the originating doc can be accessed from doc', () => {
  const node = new FigmaNode(doc, mockChild);
  expect(node.doc).toBe(doc);
});

test('children returns FigmaNodes for each child in the API response', () => {
  const node = new FigmaNode(doc, mockChild);

  expect(node.children.length).toBe(mockChild.children.length);
  for (let idx = 0; idx < node.children.length; idx++) {
    expect(node.children[idx]?.node).toEqual(mockChild.children[idx]);
  }
});

test('fq is a convenience method for querying children', () => {
  const node = new FigmaNode(doc, mockChild);
  expect(node.fq('#(Many Lines)')).toEqual(fq('#(Many Lines)', doc, node));
});

test('variant returns a component variant by name', () => {
  const node = new FigmaNode(doc, mockChild);
  const component = node.fq('*(Excessive Well)[name="Test Well"]')[0];

  expect(component).toBeObject();
  expect(component?.variant('Color')).toBe(
    mockChild.children.find((c) => c.name === 'Test Well')?.componentProperties?.Color?.value
  );
});

test('text returns a text component property value by name (when visible)', () => {
  const node = new FigmaNode(doc, mockChild);
  const component1 = node.fq('*Card[name="Demons"]')[0];
  const component2 = node.fq('*Card[name="Beowulf"]')[0];

  expect(component1?.text('Subtitle')).toBe(
    Object.entries(
      mockChild.children.find((c) => c.name === 'Demons')?.componentProperties ?? {}
    ).find(([key]) => key.startsWith('Subtitle'))?.[1].value
  );
  expect(component2?.text('Subtitle')).toBeUndefined();
});

test('boolean returns a boolean component property value by name', () => {
  const node = new FigmaNode(doc, mockChild);
  const component1 = node.fq('*Card[name="Bluets"]')[0];
  const component2 = node.fq('*Card[name="Beowulf"]')[0];

  expect(component1?.boolean('isBookmarked')).toBe(
    Object.entries(
      mockChild.children.find((c) => c.name === 'Bluets')?.componentProperties ?? {}
    ).find(([key]) => key.startsWith('isBookmarked'))?.[1].value
  );
  expect(component2?.boolean('isBookmarked')).toBe(
    Object.entries(
      mockChild.children.find((c) => c.name === 'Beowulf')?.componentProperties ?? {}
    ).find(([key]) => key.startsWith('isBookmarked'))?.[1].value
  );
});

test('variants returns all variants', () => {
  const node = new FigmaNode(doc, mockChild);
  const component = node.fq('*(Excessive Well)[name="Test Well"]')[0];
  expect(component?.variants).toEqual({
    Color: 'Info',
  });
});

test('texts returns all visible component properties of type TEXT', () => {
  const node = new FigmaNode(doc, mockChild);
  const component1 = node.fq('*Card[name="Demons"]')[0];
  const component2 = node.fq('*Card[name="Beowulf"]')[0];

  expect(component1?.texts).toEqual({
    Title: 'Demons',
    Subtitle: 'Fyodor Dostoevsky',
  });

  expect(component2?.texts).toEqual({
    Title: 'Beowulf',
  });
});

test('booleans returns all component properties of type BOOLEAN', () => {
  const node = new FigmaNode(doc, mockChild);
  const component1 = node.fq('*Card[name="Bluets"]')[0];
  const component2 = node.fq('*Card[name="Beowulf"]')[0];

  expect(component1?.booleans).toEqual({ isBookmarked: false });
  expect(component2?.booleans).toEqual({ isBookmarked: true });
});

test('imageFills zips imageRef fills for the node with image URLs from the doc', () => {
  const fruitPage = FILE_MOCK.document.children[1] as unknown as FigmaApiNode;
  const node = new FigmaNode(doc, fruitPage);
  const apple = node.fq('$RECTANGLE[name="Apple"]')[0];

  expect(apple?.imageFills).toEqual(
    fruitPage.children
      .find((c) => c.name === 'Apple')
      ?.fills.map((f) => ({
        hash: f.imageRef,
        url: doc.imgs[f.imageRef ?? ''],
      }))
  );
});
