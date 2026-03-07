export enum STATE {
  Foo = 1,
  Bar,
  Baz,
}

export function yep(s: STATE, msg: string): string {
  console.log(`[${s}]: ${msg}`);
  return `[${s}]: ${msg}`;
}

yep(STATE.Bar, 'testing');
