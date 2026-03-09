import { JSONPath as jp } from 'jsonpath-plus';
import type { FigmaApiNode, FigmaApiMap } from './figma-api';
import type FigmaDoc from './figma-doc';
import { fq } from './index';

export default class FigmaNode {
  doc: FigmaDoc;
  node: FigmaApiNode;

  #variants?: FigmaApiMap;
  #texts?: FigmaApiMap;
  #children?: FigmaNode[];

  constructor(doc: FigmaDoc, node: FigmaApiNode) {
    this.doc = doc;
    this.node = Object.freeze(node);
  }

  get children() {
    if (!this.node.children) return null;
    if (!this.#children) this.#children = this.node.children.map((c) => new FigmaNode(this.doc, c));

    return this.#children;
  }

  fq(selector: string) {
    return fq(selector, this.doc, this);
  }

  variant(name: string) {
    return this.variants[name];
  }

  text(name: string) {
    return this.texts[name];
  }

  get visible() {
    return this.node.visible !== false;
  }

  get variants(): FigmaApiMap {
    if (this.#variants) return this.#variants;
    const variants = Object.entries(this.node.componentProperties)
      .filter(([_, value]) => value.type === 'VARIANT')
      .reduce((hash, [key, val]) => {
        const hashKey = key.split('#')[0];
        if (hashKey) hash[hashKey] = val.value;
        return hash;
      }, {} as FigmaApiMap);
    this.#variants = variants;
    return variants;
  }

  get texts(): FigmaApiMap {
    if (this.#texts) return this.#texts;

    // Only texts that correspond to visible children should be included.
    // This matches the design properties view in Figma.

    const childrenWithPropRefs = jp({
      path: `$..children[?(@.componentPropertyReferences)]`,
      json: this.node,
    });

    const texts = Object.entries(this.node.componentProperties)
      .filter(([_, value]) => value.type === 'TEXT')
      .filter(([name]) =>
        childrenWithPropRefs.find(
          (child: FigmaApiNode) =>
            child.visible !== false && child.componentPropertyReferences.characters === name
        )
      )
      .reduce((hash, [key, val]) => {
        const hashKey = key.split('#')[0];
        if (hashKey) hash[hashKey] = val.value;
        return hash;
      }, {} as FigmaApiMap);
    this.#texts = texts;
    return texts;
  }

  get imageFills() {
    const fills = this.node.fills;
    if (!fills) return [];
    const imgFills = fills.filter((f) => f.imageRef);

    return imgFills.map((f) => ({
      hash: f.imageRef,
      url: this.doc.imgs[f.imageRef!],
    }));
  }
}
