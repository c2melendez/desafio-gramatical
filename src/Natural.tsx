import {notation,typeset} from './notation.mjs';

// Keep the original string for button names, scoring and independent verification.
export function natural(text: string | undefined) {
  if (!text) return text;
  const parts = notation(text);
  if (!parts.some(part => part.math)) return text;
  return parts.map(({raw,math},i) => math ?
    <span key={i} data-adm92="" ref={node => { if (node) typeset(node,math); }}>{raw}</span> : raw);
}
