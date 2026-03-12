import FigmaDoc from './figma-doc';
import FigmaNode from './figma-node';
import lex from './lexer';
import parse, { type Instruction } from './parser';
import interpret from './interpreter';
import type { FigmaApiDoc, FigmaApiImgs } from './figma-api';

function _fq(instructions: Instruction[], doc: FigmaDoc, node: FigmaNode | FigmaDoc): FigmaNode[] {
  let matches = [node as FigmaNode];
  for (const inst of instructions) {
    // Process instruction on all matches
    // This will result in new matches
    const newMatches: FigmaNode[] = [];
    matches.forEach((d) => {
      newMatches.push(...interpret(inst, doc, d));
    });
    matches = newMatches;
  }
  return matches;
}

// fq allows for currying (returning a new function with a selector prebaked)
type CurriedFq = (doc: FigmaDoc, node?: FigmaNode) => FigmaNode[];
export function fq(selector: string): CurriedFq;
export function fq(selector: string, doc: FigmaDoc, node?: FigmaNode): FigmaNode[];
export function fq(selector: string, doc?: FigmaDoc, node?: FigmaNode): FigmaNode[] | CurriedFq {
  const instructions = parse(lex(selector));
  if (!doc) return (d: FigmaDoc, n?: FigmaNode) => _fq(instructions, d, n ?? d);
  return _fq(instructions, doc, node ?? doc);
}

export function compile(file: FigmaApiDoc, imgs: FigmaApiImgs): FigmaDoc {
  return new FigmaDoc(file, imgs);
}

// Standard usage:
// let doc = compile(await figmaFileApiCall(), await figmaImgsApiCall())
// let matches = fq('>Page1 *Widget', doc)
//
// Curried usage:
// let matcher = fq('>Page1 *Widget')
// let doc1 = compile(await figmaFileApiCall(), await figmaImgsApiCall())
// let doc2 = compile(await figmaFileApiCall(), await figmaImgsApiCall())
// let matches1 = matcher(doc1)
// let matches2 = matcher(doc2)
