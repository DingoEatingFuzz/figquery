/*
 * Figma API Types
 *
 * This a set of minimally viable types for the Figma JSON Api.
 * The ethos of typing in this project is to lean into Javascript
 * (or "dynamic typing" if you must). None of these types are exposed
 * to users of FigQuery, which itself is well typed.
 */
export type FigmaApiDoc = {
  document: object;
  [key: string]: unknown;
};

export type FigmaApiMap = {
  [key: string]: unknown;
};

export type FigmaApiImgs = {
  meta: {
    images: FigmaImgMap;
  };
};

export type FigmaImgMap = {
  [key: string]: string;
};

export type FigmaApiNode = {
  name: string;
  type: string;
  componentId?: string;
  children: FigmaApiNode[];
  visible: boolean;
  componentProperties: {
    [key: string]: {
      type: string;
      value: unknown;
    };
  };
  componentPropertyDefinitions: {
    [key: string]: {
      type: string;
      defaultValue: unknown;
    };
  };
  componentPropertyReferences: {
    characters: string;
  };
  fills: FigmaApiFill[];
  [key: string]: unknown;
};

export type FigmaApiFill = {
  imageRef?: string;
};
