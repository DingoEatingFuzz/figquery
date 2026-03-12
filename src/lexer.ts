export const patterns = {
  sigil: /^[>#%*&$]/,
  aSigil: /^[@]/,
  strStart: '(',
  strEnd: ')',
  str: /^(.+?)\)/,
  slug: /^(.*?)([\s\[]|$)/,
  attrSlug: /^(.*?)[\s\]~|^$*=]/,
  attrStart: '[',
  attrEnd: ']',
  attrOp: /^[~|^$*]?=/,
  attrVal: /^"(.*?)"/,
  sep: ' ',
};

export type TokenType = keyof typeof patterns;

export type Sigil = '>' | '#' | '%' | '*' | '&' | '$';
export type ASigil = '@';

// This is only used to have an index map type.
// Would be nice to find a better way to express this
export type OperatorMap = {
  '=': unknown;
  '~=': unknown;
  '|=': unknown;
  '^=': unknown;
  '$=': unknown;
  '*=': unknown;
};
export type Operator = keyof OperatorMap;

export interface Token {
  type: TokenType;
  token?: string;
}

export interface SigilToken {
  type: TokenType;
  token?: Sigil;
}

export interface ASigilToken {
  type: TokenType;
  token?: ASigil;
}

export interface OperatorToken {
  type: TokenType;
  token?: Operator;
}

// Given a selector string, return tokens with values and types
export default function lex(input: string): Token[] {
  if (!input.length) throw parseErr('no input', input, 0);

  const tokens: Token[] = [];

  let ptr = 0;
  let len = input.length;

  let inString = false;
  let inAttribute = false;

  while (ptr < len) {
    if (inString) {
      const match = input.substring(ptr).match(patterns.str);
      if (!match || !match[1]) {
        throw parseErr('encountered unclosed str', input, ptr - 1);
      }

      tokens.push({ token: match[1], type: 'str' });
      ptr += match[0].length;
      inString = false;
      continue;
    }

    if (inAttribute) {
      // 1. check for attr sigil
      const sigil = input.substring(ptr).match(patterns.aSigil);

      if (sigil && tokens[tokens.length - 1]?.type === 'aSigil') {
        throw parseErr(
          'cannot follow an attribute sigil with another attribute sigil',
          input,
          ptr + 1
        );
      }
      if (sigil) {
        tokens.push({ token: sigil[0], type: 'aSigil' });
        ptr += 1;
        continue;
      }
      // 2. check for str start

      if (input[ptr] === patterns.strStart) {
        inString = true;

        ptr += 1;
        continue;
      }
      // 3. if not a string, check for slug
      if (tokens[tokens.length - 1]?.type === 'attrStart') {
        const lhs = input.substring(ptr).match(patterns.attrSlug);
        if (!lhs || !lhs[1]) {
          throw parseErr('expected an attribute name', input, ptr);
        }
        tokens.push({ token: lhs[1], type: 'str' });
        ptr += lhs[1].length;
        continue;
      }

      // 3. check for op
      const op = input.substring(ptr).match(patterns.attrOp);
      if (op && tokens[tokens.length - 1]?.type === 'attrOp') {
        throw parseErr(
          'cannot follow an attribute operator with another attribute operator',
          input,
          ptr
        );
      }
      // 4. if op, store op
      if (op) {
        tokens.push({ token: op[0], type: 'attrOp' });
        ptr += op[0].length;
        continue;
      }
      // 5. if prev token was an op, check for attrVal
      if (tokens[tokens.length - 1]?.type === 'attrOp') {
        const val = input.substring(ptr).match(patterns.attrVal);
        if (!val || !val[1]) {
          throw parseErr(
            'attribute operators must be followed by attribute values',
            input,

            ptr
          );
        }

        tokens.push({ token: val[1], type: 'attrVal' });
        ptr += val[0].length;
        continue;
      }
      // 5. close attr
      if (['attrVal', 'str'].includes(tokens[tokens.length - 1]?.type ?? '')) {
        if (input[ptr] !== patterns.attrEnd) {
          throw parseErr('expected attribute to end', input, ptr);
        }
        tokens.push({ type: 'attrEnd' });
        ptr += 1;
        inAttribute = false;
        continue;
      }
      throw parseErr('failed to parse attribute', input, ptr);
    }
    // If previous token is a sep, check for sigil
    if (tokens.length === 0 || tokens[tokens.length - 1]?.type === 'sep') {
      const sigil = input.substring(ptr).match(patterns.sigil);
      if (!sigil || !sigil[0]) {
        throw parseErr('selections must start with a sigil (one of [>#%*&])', input, ptr);
      }
      tokens.push({ token: sigil[0], type: 'sigil' });
      ptr += sigil[0].length;
      continue;
    }
    // If previous token is a sigil, check for string or slug
    if (tokens[tokens.length - 1]?.type === 'sigil') {
      // check for str start

      if (input[ptr] === patterns.strStart) {
        inString = true;

        ptr += 1;
        continue;
      }
      // if not a string, check for slug
      const slug = input.substring(ptr).match(patterns.slug);

      if (!slug || !slug[1]) {
        throw parseErr('sigils must be followed by a string', input, ptr);
      }
      tokens.push({ token: slug[1], type: 'str' });
      ptr += slug[1].length;
      continue;
    }

    // Check for attr start
    if (input[ptr] === patterns.attrStart) {
      tokens.push({ type: 'attrStart' });
      ptr += 1;
      inAttribute = true;
      continue;
    }
    // Check for sep
    if (input[ptr] === patterns.sep) {
      tokens.push({ type: 'sep' });
      ptr += 1;
    } else {
      throw parseErr('expected a seperator', input, ptr + 1);
    }
  }

  if (inString) {
    throw parseErr('unexpected end of input parsing string', input, input.length + 1);
  }
  if (inAttribute) {
    throw parseErr('unexpected end of input while parsing attribute', input, input.length + 1);
  }
  if (tokens[tokens.length - 1]?.type === 'sigil') {
    throw parseErr('sigils must be followed by a string', input, input.length + 1);
  }

  return tokens;
}

function parseErr(msg: string, input: string, ptr: number) {
  return new Error(`Parse error: ${msg} at index ${ptr}\n\n${diagram(input, ptr)}`);
}

function diagram(input: string, ptr: number) {
  return `'${input}'\n${' '.repeat(ptr)}^`;
}
