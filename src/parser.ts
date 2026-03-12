import type {
  Sigil,
  Token,
  SigilToken,
  ASigilToken,
  ASigil,
  Operator,
  OperatorToken,
} from './lexer';

export interface Instruction {
  sigil: Sigil;
  val: string;
  attribute?: {
    sigil?: ASigil;
    lhs: string;
    op: Operator;
    rhs: string;
  };
}

// Instructions are procedurally built, so this builder type
// where all props are optional is used internally.
interface InstructionBuilder {
  sigil?: Sigil;
  val?: string;
  attribute?: {
    sigil?: ASigil;
    lhs?: string;
    op?: Operator;
    rhs?: string;
  };
}

// Given a list of tokens, return a set of instructions
export default function parse(tokens: Token[]): Instruction[] {
  const instructions: Instruction[] = [];
  let instruction: InstructionBuilder = {};
  let inAttribute = false;

  for (let t of tokens) {
    if (t.type === 'sep') {
      instructions.push(instruction as Instruction);
      instruction = {};
    } else if (t.type === 'sigil') {
      instruction.sigil = (t as SigilToken).token;
    } else if (t.type === 'attrStart') {
      inAttribute = true;
      instruction.attribute = {};
    } else if (t.type === 'attrEnd') {
      inAttribute = false;
    } else if (t.type === 'aSigil') {
      instruction.attribute!.sigil = (t as ASigilToken).token;
    } else if (t.type === 'attrOp') {
      instruction.attribute!.op = (t as OperatorToken).token;
    } else if (t.type === 'attrVal') {
      instruction.attribute!.rhs = t.token ?? '';
    } else if (t.type === 'str') {
      if (inAttribute) {
        instruction.attribute!.lhs = t.token ?? '';
      } else {
        instruction.val = t.token;
      }
    }
  }

  instructions.push(instruction as Instruction);

  return instructions;
}
