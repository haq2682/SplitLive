// Join class names, skipping falsy ones
export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

// True when `className` already sets this property, so a component can drop its own default.
// Two classes for one property (p-3 and p-4) would otherwise depend on stylesheet order
export function overrides(className: string | undefined, pattern: RegExp) {
  return !!className && pattern.test(className);
}

export const sets = {
  padding: /(^|\s)p[xytrbl]?-/,
  alignSelf: /(^|\s)self-/,
  fontSize: /(^|\s)text-(xs|sm|base|lg|\d?xl|\[\d)/,
  lineHeight: /(^|\s)leading-/,
  fontFamily: /(^|\s)font-(body|title|brand|mono|mono-medium)(\s|$)/,
};
