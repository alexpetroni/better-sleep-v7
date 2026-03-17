import en from './en.json';
import ro from './ro.json';

export const locales = ['en', 'ro'] as const;

export type Locale = (typeof locales)[number];

const messages = { en, ro } as const;

function getValue(obj: Record<string, unknown>, key: string): unknown {
	return key.split('.').reduce<unknown>((acc, part) => {
		if (acc && typeof acc === 'object' && part in acc) {
			return (acc as Record<string, unknown>)[part];
		}

		return undefined;
	}, obj);
}

export function getMessages(locale: Locale) {
	return messages[locale];
}

export function createTranslator(locale: Locale) {
	const dictionary = getMessages(locale) as Record<string, unknown>;

	return (key: string, params: Record<string, string | number> = {}) => {
		const value = getValue(dictionary, key);

		if (typeof value !== 'string') {
			return key;
		}

		return value.replace(/\{(\w+)\}/g, (_, token: string) => {
			const replacement = params[token];
			return replacement === undefined ? `{${token}}` : String(replacement);
		});
	};
}
