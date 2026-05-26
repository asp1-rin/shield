import en from '../locales/en.json' with { type: 'json' };
const locales = { en: en };
export function t(key, vars = {}, lang = 'en') {
    const table = locales[lang] ?? locales.en;
    let template = table[key];
    if (template === undefined) {
        template = locales.en[key] ?? key;
    }
    return template.replace(/\{(\w+)\}/g, (_match, name) => {
        const v = vars[name];
        return v === undefined ? `{${name}}` : String(v);
    });
}
