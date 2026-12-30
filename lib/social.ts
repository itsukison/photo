export const windowSeconds = 90 * 86400;
export function sourceCode(value: unknown) {
  return typeof value === 'string' && /^[a-z][a-z0-9_]{1,63}$/.test(value) ? value : null;
}
export function browserKey(value?: string) {
  return value && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)
    ? value
    : null;
}
export function optedOut(headers: Headers) {
  return headers.get('sec-gpc') === '1' || headers.get('dnt') === '1';
}
