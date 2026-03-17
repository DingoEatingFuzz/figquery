import { expect, test } from 'bun:test';
import { compile, fq } from '../src/index';
import FILE_MOCK from './mocks/file.json';
import IMGS_MOCK from './mocks/image-fills.json';
import FigmaDoc from '../src/figma-doc';

test('compile takes API responses and creates a FigmaDoc', () => {
  const doc = compile(FILE_MOCK, IMGS_MOCK);
  const doc2 = new FigmaDoc(FILE_MOCK, IMGS_MOCK);

  expect(doc.raw).toEqual(doc2.raw);
});

test('fq takes a selector and a doc and returns matches', () => {
  const doc = compile(FILE_MOCK, IMGS_MOCK);
  const matches = fq('#(Many Lines) $LINE[strokeWeight="4"]', doc);

  const lineFrame = FILE_MOCK.document?.children[0]?.children.find((c) => c.name === 'Many Lines');
  const thickLines = lineFrame?.children?.filter((l) => l.strokeWeight === 4) ?? [];
  expect(matches.length).toBe(thickLines.length);
  expect(matches.map((m) => m.node.name)).toEqual(thickLines.map((l) => l.name));
});

test('fq when given an optional node only looks for matches in the node', () => {
  const doc = compile(FILE_MOCK, IMGS_MOCK);
  const lines = fq('#(Many Lines)', doc)[0];
  expect(lines).toBeObject();

  const matches = fq('$LINE[strokeWeight="4"]', doc, lines);

  const lineFrame = FILE_MOCK.document?.children[0]?.children.find((c) => c.name === 'Many Lines');
  const thickLines = lineFrame?.children?.filter((l) => l.strokeWeight === 4) ?? [];
  expect(matches.length).toBe(thickLines.length);
  expect(matches.map((m) => m.node.name)).toEqual(thickLines.map((l) => l.name));
});

test('fq when only given a selector returns a new function that will exec the selector against a doc and node', () => {
  const doc = compile(FILE_MOCK, IMGS_MOCK);
  const getPolygons = fq('$REGULAR_POLYGON');

  const cards = fq('*Card', doc);
  let polys = cards.map((c) => getPolygons(doc, c));

  let cardComponent = FILE_MOCK.document?.children[0]?.children?.find(
    (c) => c.type === 'COMPONENT' && c.name === 'Card'
  );
  let cardMocks = FILE_MOCK.document?.children[0]?.children?.filter(
    (c: any) => c.type === 'INSTANCE' && c.componentId === cardComponent?.id
  );

  let visiblePolygons = (c: any) => c.type === 'REGULAR_POLYGON' && c.visible !== false;
  expect(polys[0]?.length).toBe(cardMocks?.[0]?.children?.filter(visiblePolygons).length);
  expect(polys[1]?.length).toBe(cardMocks?.[1]?.children?.filter(visiblePolygons).length);
});
