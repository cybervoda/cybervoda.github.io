import strings from '../data/strings.en.json';

const table: Record<string, string> = strings;

/** Visible string for a key; throws on a missing key so a typo fails the build. */
export function t(key: string): string {
  const value = table[key];
  if (value === undefined) throw new Error(`Missing string key: "${key}" in strings.en.json`);
  return value;
}
