import { expect, test } from 'bun:test';
import lex, { type Token } from '../src/lexer';

const errCases = {
  // Basic inputs
  '': 'no input',
  ' ': 'selections must start with a sigil',

  // Selectors
  '#': 'sigils must be followed by a string',
  '#Foo Bar': 'selections must start with a sigil',
  '>(Hello': 'encountered unclosed str',
  '>(One)#(Two)': 'expected a seperator',
  '# Whitespace': 'sigils must be followed by a string',

  // Attributes
  '>Hello[': 'unexpected end of input while parsing attribute',
  '>(Hello)[': 'unexpected end of input while parsing attribute',
  '>(With Space)[': 'unexpected end of input while parsing attribute',
  '>F[]': 'expected an attribute name',
  '>F[foo bar]': 'expected attribute to end',
  '>F[foo=]': 'attribute operators must be followed by attribute values',
  '>F[foo~=|=]': 'cannot follow an attribute operator with another attribute operator',
  '>F[foo=bar]': 'attribute operators must be followed by attribute values',
  '>F[foo="bar"': 'unexpected end of input while parsing attribute',
  '>F[foo="bar" #SelectorTwo': 'expected attribute to end',
  '>F[@(Name Here)="bar" ': 'expected attribute to end',
  '>F[@@(Name Here)="bar" ': 'cannot follow an attribute sigil with another attribute sigil',
};

const tokenCases = {
  '>Page': [
    { token: '>', type: 'sigil' },
    { token: 'Page', type: 'str' },
  ],
  '#Page': [
    { token: '#', type: 'sigil' },
    { token: 'Page', type: 'str' },
  ],
  '%Page': [
    { token: '%', type: 'sigil' },
    { token: 'Page', type: 'str' },
  ],
  '*Page': [
    { token: '*', type: 'sigil' },
    { token: 'Page', type: 'str' },
  ],
  '&Page': [
    { token: '&', type: 'sigil' },
    { token: 'Page', type: 'str' },
  ],
  '>(Page 1)': [
    { token: '>', type: 'sigil' },
    { token: 'Page 1', type: 'str' },
  ],
  '>(Page 1) *Component': [
    { token: '>', type: 'sigil' },
    { token: 'Page 1', type: 'str' },
    { type: 'sep' },
    { token: '*', type: 'sigil' },
    { token: 'Component', type: 'str' },
  ],
  '>(Page 1) *Component[@(Variable name)~="foo bar"]': [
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
  '$LINE[strokeWeight="1"]': [
    { token: '$', type: 'sigil' },
    { token: 'LINE', type: 'str' },
    { type: 'attrStart' },
    { token: 'strokeWeight', type: 'str' },
    { token: '=', type: 'attrOp' },
    { token: '1', type: 'attrVal' },
    { type: 'attrEnd' },
  ],
  '$LINE[(multi word)="1"]': [
    { token: '$', type: 'sigil' },
    { token: 'LINE', type: 'str' },
    { type: 'attrStart' },
    { token: 'multi word', type: 'str' },
    { token: '=', type: 'attrOp' },
    { token: '1', type: 'attrVal' },
    { type: 'attrEnd' },
  ],
  '*Component[@(name)="Hello"]': [
    { token: '*', type: 'sigil' },
    { token: 'Component', type: 'str' },
    { type: 'attrStart' },
    { token: '@', type: 'aSigil' },
    { token: 'name', type: 'str' },
    { token: '=', type: 'attrOp' },
    { token: 'Hello', type: 'attrVal' },
    { type: 'attrEnd' },
  ],
};

for (let [s, err] of Object.entries(errCases)) {
  test(`Lexer has nice errors: '${s}'`, () => {
    expect(() => lex(s)).toThrow(err);
  });
}

for (let [s, tokens] of Object.entries(tokenCases)) {
  test(`Lexer produces proper tokens '${s}'`, () => {
    expect(lex(s)).toEqual(tokens as Token[]);
  });
}
