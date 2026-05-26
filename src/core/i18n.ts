import en from '../locales/en.json' with { type: 'json' };

type Locales = Record<string, Record<string, string>>;
const locales: Locales = { en: en as Record<string, string> };

export function t(key: string, vars: Record<string, string | number> = {}, lang = 'en'): string {
  const table = locales[lang] ?? locales.en!;
  let template = table[key];
  if (template === undefined) {
    template = locales.en![key] ?? key;
  }
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const v = vars[name];
    return v === undefined ? `{${name}}` : String(v);
  });
}
