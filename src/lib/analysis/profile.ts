import type { ModifierFinding, PillarScore, RedFlagFinding, ScoringResult, Signals, SleepProfile } from './types';

function sortPillars(pillars: ScoringResult['pillars']): PillarScore[] {
	return Object.values(pillars).sort((a, b) => b.score - a.score);
}

function pickComplaint(complaints: ScoringResult['complaints']): SleepProfile['complaint'] {
	return (Object.entries(complaints) as Array<[SleepProfile['complaint'], number]>).sort((a, b) => b[1] - a[1])[0][0];
}

function pickSecondaryPattern(scoring: ScoringResult): SleepProfile['secondaryPattern'] {
	const [, second] = scoring.patterns;
	const primary = scoring.patterns[0];
	if (!second) return null;
	if (second.confidence === 'possible') return null;
	if (primary.score - second.score > 2) return null;
	if (second.id === primary.id) return null;
	return second;
}

function activeItems<T extends ModifierFinding | RedFlagFinding>(items: T[]): T[] {
	return items.filter((item) => item.active);
}

export function buildProfile(signals: Signals, scoring: ScoringResult): SleepProfile {
	const dominantPillars = sortPillars(scoring.pillars).filter((pillar) => pillar.severity !== 'quiet').slice(0, 3);

	return {
		complaint: pickComplaint(scoring.complaints),
		primaryPattern: scoring.patterns[0],
		secondaryPattern: pickSecondaryPattern(scoring),
		dominantPillars,
		activeModifiers: activeItems(scoring.modifiers).sort((a, b) => b.evidence.length - a.evidence.length),
		activeRedFlags: activeItems(scoring.redFlags),
		severity: scoring.severity,
		chronicity: scoring.chronicity,
		notesExcerpt: signals.notesExcerpt
	};
}
