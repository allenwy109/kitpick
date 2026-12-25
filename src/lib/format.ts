export function plural(
  n: number,
  singular: string,
  pluralForm = singular + "s",
) {
  return n + " " + (n === 1 ? singular : pluralForm);
}
