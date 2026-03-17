import type { Locale } from '$lib/i18n';
import { extractSignals } from './extract';
import { buildNarrativeResult } from './narrative';
import { buildProfile } from './profile';
import { buildRecommendationPlan } from './recommendations';
import { scoreSignals } from './score';
import type { Responses, SleepResult } from './types';

export type { SleepResult } from './types';

export function createSleepResult(responses: Responses, locale: Locale): SleepResult {
	const signals = extractSignals(responses, locale);
	const scoring = scoreSignals(signals);
	const profile = buildProfile(signals, scoring);
	const plan = buildRecommendationPlan(signals, profile);
	return buildNarrativeResult(locale, profile, plan, signals);
}
