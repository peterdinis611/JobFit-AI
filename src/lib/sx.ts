import * as stylex from "@stylexjs/stylex";

export type XStyle = stylex.StyleXStyles;

export function sx(
  className: string | undefined,
  ...styles: Array<XStyle | null | undefined | false>
) {
  const compiled = stylex.props(...styles);
  if (!className) return compiled;
  return {
    className: compiled.className ? `${compiled.className} ${className}` : className,
    style: compiled.style,
  };
}
