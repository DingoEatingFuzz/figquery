import type { FigmaApiDoc, FigmaImgMap, FigmaApiImgs } from './figma-api';

type Component = {
  name: string;
  componentSetId: string;
};

type ComponentIndex = {
  [key: string]: string;
};

type ComponentSetIndex = {
  [key: string]: string[];
};

type ComponentSetMap = {
  [key: string]: [string, Component][];
};

export default class FigmaDoc {
  raw: FigmaApiDoc;
  imgs: FigmaImgMap;
  componentsRl: ComponentIndex;
  componentsFromSetRl: ComponentSetIndex;

  constructor(file: FigmaApiDoc, imgs: FigmaApiImgs) {
    this.raw = Object.freeze(file);
    this.imgs = Object.freeze(imgs.meta.images);

    const components = Object.entries(this.raw.components!) as [string, Component][];
    this.componentsRl = components.reduce((hash, [id, obj]: [string, Component]) => {
      // This will overwrite duplicates; generally fine
      hash[obj.name] = id;
      return hash;
    }, {} as ComponentIndex);

    const componentsBySet = components.reduce((hash, [id, obj]: [string, Component]) => {
      if (hash[obj.componentSetId]) {
        hash[obj.componentSetId]!.push([id, obj]);
      } else {
        hash[obj.componentSetId] = [[id, obj]];
      }

      return hash;
    }, {} as ComponentSetMap);

    this.componentsFromSetRl = (
      Object.entries(this.raw.componentSets!) as [string, Component][]
    ).reduce((hash, [id, obj]: [string, Component]) => {
      if (componentsBySet[id]) hash[obj.name] = componentsBySet[id].map((c) => c[0]);
      return hash;
    }, {} as ComponentSetIndex);
  }

  get node() {
    return this.raw.document;
  }
}
