import { JSONPath as jp } from 'jsonpath-plus';
import type FigmaDoc from './figma-doc';
import type { Instruction } from './parser';
import type { FigmaApiNode } from './figma-api';
import type { OperatorMap } from './lexer';
import FigmaNode from './figma-node';

// = exact match
// ~= exact word match
// |= matches up to first hyphen or end of value
// ^= starts with value
// $= ends with value
// *= contains value
type AttrPredicate = (lhs: string, rhs: string) => boolean;
const attrOps: { [key in keyof OperatorMap]: AttrPredicate } = {
  '=': (lhs, rhs) => '' + lhs === rhs,
  '~=': (lhs, rhs) => ('' + lhs).split(' ').includes(rhs),
  '|=': (lhs, rhs) => ('' + lhs).split('-')[0] === rhs,
  '^=': (lhs, rhs) => ('' + lhs).startsWith(rhs),
  '$=': (lhs, rhs) => ('' + lhs).endsWith(rhs),
  '*=': (lhs, rhs) => ('' + lhs).indexOf(rhs) !== -1,
};

interface Queryable {
  node: object;
  [key: string]: any;
}

export default function interpret(
  instruction: Instruction,
  doc: FigmaDoc,
  node: Queryable
): FigmaNode[] {
  // Always start by using the selector to find nodes
  // When possible, just use jsonpath
  let matches = [];

  const type = {
    '>': 'CANVAS',
    '#': 'FRAME',
    '%': 'GROUP',
    '&': null, // Component or ComponentSet
    '*': null, // Component instance
    $: null, // Generic type
  }[instruction.sigil];

  if (type) {
    const matchingType = jp({ path: `$..children[?(@.type=="${type}")]`, json: node.node });
    matches.push(...matchingType.filter((match: FigmaApiNode) => match.name === instruction.val));
  }

  if (instruction.sigil === '*') {
    // Component instances

    // First get the component id(s) for instruction.
    const ids = doc.componentsRl[instruction.val]
      ? [doc.componentsRl[instruction.val]]
      : doc.componentsFromSetRl[instruction.val];

    // Then get Instances with a matching componentId
    const matchingType = jp({ path: `$..children[?(@.type=="INSTANCE")]`, json: node.node });
    matches.push(
      ...matchingType.filter((match: FigmaApiNode) => (ids ?? []).includes(match.componentId))
    );
  }

  if (instruction.sigil === '&') {
    // Component or ComponentSet
    const matchingComponents = [
      ...jp({ path: `$..children[?(@.type=="COMPONENT")]`, json: node.node }),
      ...jp({ path: `$..children[?(@.type=="COMPONENT_SET")]`, json: node.node }),
    ];
    matches.push(...matchingComponents.filter((match) => match.name === instruction.val));
  }

  if (instruction.sigil === '$') {
    // Generic type
    const matchingType = jp({
      path: `$..children[?(@.type=="${instruction.val}")]`,
      json: node.node,
    });

    // Only include visible objects in the figma file
    // Note: when objects are visible, they may not have the visible property at all
    matches.push(...matchingType.filter((match: FigmaApiNode) => match.visible !== false));
  }

  // Then filter that set using the attribute selector
  if (instruction.attribute) {
    const { lhs, op, rhs } = instruction.attribute;
    if (instruction.attribute.sigil === '@') {
      // Component property match
      // Exit early if no current matches are component instances
      if (!matches.some((m) => m.type === 'INSTANCE')) {
        matches = [];
      } else {
        const componentPropertyCache: { [key: string]: string | null } = {};
        matches = matches.filter((m: FigmaApiNode) => {
          if (!m.componentId) return false;

          let propertyId = componentPropertyCache[m.componentId];

          if (propertyId === undefined) {
            // There can only be one component per ID
            const component = jp({
              path: `$..children[?(@.id=="${m.componentId}")]`,
              json: doc.node,
            })[0] as FigmaApiNode;
            if (!component) return false;

            propertyId =
              Object.keys(component.componentPropertyDefinitions).find((s) =>
                s.startsWith(lhs + '#')
              ) ?? null;

            componentPropertyCache[m.componentId] = propertyId;
          }

          // Component has no property match
          if (propertyId === null) return false;

          return attrOps[op]((m.componentProperties[propertyId]?.value ?? '') as string, rhs);
        });
      }
    } else {
      // Attribute match
      // First filter to objects with the attribute
      matches = matches.filter((m) => m[lhs] != null);

      // Then filter by the operation, if there is one
      if (op) {
        matches = matches.filter((m) => attrOps[op](m[lhs], rhs));
      }
    }
  }

  return matches.map((m) => new FigmaNode(doc, m));
}
