import { expect, test } from 'bun:test';
import FILE_MOCK from './mocks/file.json';
import IMGS_MOCK from './mocks/image-fills.json';
import FigmaDoc from '../src/figma-doc';
import interpret from '../src/interpreter';
import type FigmaNode from '../src/figma-node';
import type { FigmaApiFill } from '../src/figma-api';

const doc = new FigmaDoc(FILE_MOCK, IMGS_MOCK);
const lineFrame = interpret({ sigil: '#', val: 'Many Lines' }, doc, doc)[0] as FigmaNode;
const lineFrameMock = FILE_MOCK.document?.children[0]?.children.find(
  (c) => c.name === 'Many Lines'
);

test('> matches pages (canvases)', () => {
  const match = interpret(
    {
      sigil: '>',
      val: 'Fruits',
    },
    doc,
    doc
  );

  expect(match[0]).toBeObject();
  expect(match[0]?.node.type).toBe('CANVAS');
  expect(match.length).toBe(1);

  expect(FILE_MOCK.document?.children[1]?.children.length).toBeGreaterThan(0);
  expect(match[0]?.children?.length).toBe(
    FILE_MOCK.document?.children[1]?.children.length as number
  );
});

test('# matches frames', () => {
  const match = interpret(
    {
      sigil: '#',
      val: 'Frame',
    },
    doc,
    doc
  );

  expect(match[0]).toBeObject();
  expect(match[0]?.node.type).toBe('FRAME');
  expect(match.length).toBe(1);

  const frame = FILE_MOCK.document?.children[0]?.children.find((c) => c.name === 'Frame');
  expect(frame).toBeObject();
  expect(match[0]?.children?.length).toBe(frame?.children?.length);
  expect(match[0]?.children?.[0]?.node.name).toBe(frame?.children?.[0]?.name);
});

test('% matches groups', () => {
  const match = interpret(
    {
      sigil: '%',
      val: 'Blocks Group',
    },
    doc,
    doc
  );

  expect(match[0]).toBeObject();
  expect(match[0]?.node.type).toBe('GROUP');
  expect(match.length).toBe(1);

  const group = FILE_MOCK.document?.children[0]?.children.find((c) => c.name === 'Blocks Group');
  expect(group).toBeObject();
  expect(match[0]?.children?.length).toBe(group?.children?.length);
});

test('& matches components and component sets', () => {
  const match = interpret(
    {
      sigil: '&',
      val: 'Card',
    },
    doc,
    doc
  );

  expect(match[0]).toBeObject();
  expect(match[0]?.node.type).toBe('COMPONENT');
  expect(match.length).toBe(1);

  const component = FILE_MOCK.document?.children[0]?.children.find(
    (c) => c.name === 'Card' && c.type === 'COMPONENT'
  );
  expect(component).toBeObject();
  expect(match[0]?.children?.length).toBe(component?.children?.length);
  expect(match[0]?.children?.[0]?.node.name).toBe(component?.children?.[0]?.name);
});

test('* matches component instances', () => {
  const match = interpret(
    {
      sigil: '*',
      val: 'Card',
    },
    doc,
    doc
  );

  expect(match[0]).toBeObject();
  expect(match[0]?.node.type).toBe('INSTANCE');
  expect(match.length).toBe(2);

  const instance = FILE_MOCK.document?.children[0]?.children.find(
    (c) => c.name === 'Card' && c.type === 'INSTANCE'
  ) as any;
  expect(match[0]?.text('Title')).toBe(instance?.componentProperties?.['Title#1:0']?.value);
  expect(match[0]?.text('Subtitle')).toBe(instance?.componentProperties?.['Subtitle#1:1']?.value);
});

test('$ matches objects by type', () => {
  const match = interpret(
    {
      sigil: '$',
      val: 'REGULAR_POLYGON',
    },
    doc,
    doc
  );

  const polygons = traverse(FILE_MOCK, (n) => n.type === 'REGULAR_POLYGON' && n.visible !== false);
  expect(match.length).toBe(polygons.length);
});

test('FigmaNodes qualify as Queryables', () => {
  const matchFrame = interpret(
    {
      sigil: '#',
      val: 'Frame',
    },
    doc,
    doc
  );

  expect(matchFrame.length).toBe(1);

  const matchCircle = interpret(
    {
      sigil: '$',
      val: 'ELLIPSE',
    },
    doc,
    matchFrame[0] as FigmaNode
  );

  expect(matchCircle[0]).toBeObject();
  expect(matchCircle[0]?.node.type).toBe('ELLIPSE');
  expect(matchCircle.length).toBe(1);

  const frame = FILE_MOCK.document?.children[0]?.children.find((c) => c.name === 'Frame');
  const circle = frame?.children?.[0];
  expect(matchCircle[0]?.node.fills[0]).toEqual(circle?.fills[0] as FigmaApiFill);
});

test('Attribute op: = matches exactly', () => {
  const eqMatch = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'strokeWeight', op: '=', rhs: '4' },
    },
    doc,
    lineFrame
  );

  expect(eqMatch.length).toBe(
    (lineFrameMock?.children?.filter((c) => c.strokeWeight === 4) ?? []).length
  );
});

test('Attribute op: ~= matches a word', () => {
  const wordMatch1 = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'name', op: '~=', rhs: 'First' },
    },
    doc,
    lineFrame
  );

  const wordMatch2 = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'name', op: '~=', rhs: 'line' },
    },
    doc,
    lineFrame
  );

  expect(wordMatch1.length).toBe(1);
  expect(wordMatch2.length).toBe(1);

  let mockMatch = lineFrameMock?.children?.filter((c) => c.name === 'First line')?.[0];
  expect(wordMatch1[0]?.node.name).toBe(mockMatch?.name);
  expect(wordMatch2[0]?.node.name).toBe(mockMatch?.name);
});

test('Attribute op: |= matches to first -', () => {
  const slugMatch = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'name', op: '|=', rhs: 'slug' },
    },
    doc,
    lineFrame
  );

  expect(slugMatch.length).toBe(1);
  let mockMatch = lineFrameMock?.children?.filter((c) => c.name.startsWith('slug-'))?.[0];
  expect(slugMatch[0]?.node.name).toBe(mockMatch?.name);
});

test('Attribute op: ^= matches the start', () => {
  const slugMatch = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'name', op: '^=', rhs: 'Line 2' },
    },
    doc,
    lineFrame
  );

  expect(slugMatch.map((m) => m.node.name)).toEqual(
    lineFrameMock?.children?.filter((c) => c.name.startsWith('Line 2'))?.map((m) => m.name) ?? []
  );
});

test('Attribute op: $= matches the end', () => {
  const slugMatch = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'name', op: '$=', rhs: '4' },
    },
    doc,
    lineFrame
  );

  expect(slugMatch.map((m) => m.node.name)).toEqual(
    lineFrameMock?.children?.filter((c) => c.name.endsWith('4'))?.map((m) => m.name) ?? []
  );
});

test('Attribute op: *= matches within', () => {
  const slugMatch = interpret(
    {
      sigil: '$',
      val: 'LINE',
      attribute: { lhs: 'name', op: '*=', rhs: 'ine 1' },
    },
    doc,
    lineFrame
  );

  expect(slugMatch.map((m) => m.node.name)).toEqual(
    lineFrameMock?.children?.filter((c) => c.name.includes('ine 1'))?.map((m) => m.name) ?? []
  );
});

test('Attribute op with @ sigil matches component properties, not node properties', () => {
  const cardMatch = interpret(
    {
      sigil: '*',
      val: 'Card',
      attribute: { sigil: '@', lhs: 'Title', op: '=', rhs: 'Demons' },
    },
    doc,
    doc
  );

  expect(FILE_MOCK.document?.children[1]?.children.length).toBeGreaterThan(0);
  let componentId = Object.entries(FILE_MOCK.components).find(
    ([_id, def]) => def.name === 'Card'
  )?.[0];
  let page1 = FILE_MOCK.document?.children[0];
  let cardInstances = page1?.children?.filter((c: any) => c.componentId === componentId) ?? [];
  let demonsMock = cardInstances.find((c: any) =>
    Object.entries(c.componentProperties).some(
      ([id, prop]: [string, any]) => id.startsWith('Title#') && prop.value === 'Demons'
    )
  );

  expect(cardMatch?.[0]?.node.id).toBe(demonsMock?.id);
});

// Breadth-first traversal of FILE_MOCK
function traverse(doc: typeof FILE_MOCK, predicate: (n: any) => boolean) {
  let queue: any[] = [doc.document];
  let matches = [];

  while (queue.length) {
    let n = queue.shift();
    if (predicate(n)) matches.push(n);
    queue.push(...(n?.children ?? []));
  }

  return matches;
}
