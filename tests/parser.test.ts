import { expect, test } from 'bun:test';
import parse, { type Instruction } from '../src/parser';
import { type Token } from '../src/lexer';

const instructionCases = {
  '>Page': {
    in: [
      { token: '>', type: 'sigil' },
      { token: 'Page', type: 'str' },
    ],
    out: [{ sigil: '>', val: 'Page' }],
  },
  '#Page': {
    in: [
      { token: '#', type: 'sigil' },
      { token: 'Page', type: 'str' },
    ],
    out: [{ sigil: '#', val: 'Page' }],
  },
  '%Page': {
    in: [
      { token: '%', type: 'sigil' },
      { token: 'Page', type: 'str' },
    ],
    out: [{ sigil: '%', val: 'Page' }],
  },
  '*Page': {
    in: [
      { token: '*', type: 'sigil' },
      { token: 'Page', type: 'str' },
    ],
    out: [{ sigil: '*', val: 'Page' }],
  },
  '&Page': {
    in: [
      { token: '&', type: 'sigil' },
      { token: 'Page', type: 'str' },
    ],
    out: [{ sigil: '&', val: 'Page' }],
  },
  '>(Page 1)': {
    in: [
      { token: '>', type: 'sigil' },
      { token: 'Page 1', type: 'str' },
    ],
    out: [{ sigil: '>', val: 'Page 1' }],
  },
  '>(Page 1) *Component': {
    in: [
      { token: '>', type: 'sigil' },
      { token: 'Page 1', type: 'str' },
      { type: 'sep' },
      { token: '*', type: 'sigil' },
      { token: 'Component', type: 'str' },
    ],
    out: [
      { sigil: '>', val: 'Page 1' },
      { sigil: '*', val: 'Component' },
    ],
  },
  '>(Page 1) *Component[@(Variable name)~="foo bar"]': {
    in: [
      { token: '>', type: 'sigil' },
      { token: 'Page 1', type: 'str' },
      { type: 'sep' },
      { token: '*', type: 'sigil' },
      { token: 'Component', type: 'str' },
      { type: 'attrStart' },
      { token: '@', type: 'aSigil' },
      { token: 'Variable name', type: 'str' },
      { token: '~=', type: 'attrOp' },
      { token: 'foo bar', type: 'attrVal' },
      { type: 'attrEnd' },
    ],
    out: [
      { sigil: '>', val: 'Page 1' },
      {
        sigil: '*',
        val: 'Component',
        attribute: {
          sigil: '@',
          lhs: 'Variable name',
          op: '~=',
          rhs: 'foo bar',
        },
      },
    ],
  },
  '$LINE[strokeWeight="1"]': {
    in: [
      { token: '$', type: 'sigil' },
      { token: 'LINE', type: 'str' },
      { type: 'attrStart' },
      { token: 'strokeWeight', type: 'str' },
      { token: '=', type: 'attrOp' },
      { token: '1', type: 'attrVal' },
      { type: 'attrEnd' },
    ],
    out: [
      {
        sigil: '$',
        val: 'LINE',
        attribute: {
          lhs: 'strokeWeight',
          op: '=',
          rhs: '1',
        },
      },
    ],
  },
};

for (let [s, instructions] of Object.entries(instructionCases)) {
  test(`Parser produces proper instructions '${s}'`, () => {
    expect(parse(instructions.in as Token[])).toEqual(instructions.out as Instruction[]);
  });
}
