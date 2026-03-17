import type { Locale } from '$lib/i18n';
import type { Responses, Signals } from './types';

function getStep(responses: Responses, stepId: string) {
	return responses[stepId] ?? {};
}

function getArray(value: unknown): string[] {
	return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function getString(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

function getNumber(value: unknown): number {
	return typeof value === 'number' ? value : 0;
}

function parseTime(value: string): number | null {
	const [hours, minutes] = value.split(':').map(Number);
	if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
	return hours * 60 + minutes;
}

function diffMinutes(a: number | null, b: number | null): number {
	if (a === null || b === null) return 0;
	const raw = Math.abs(a - b);
	return Math.min(raw, 1440 - raw);
}

function cleanNotes(value: string): string {
	return value.replace(/\s+/g, ' ').trim();
}

function buildNotesExcerpt(notes: string): string | null {
	if (!notes) return null;
	if (notes.length <= 160) return notes;
	return `${notes.slice(0, 157).trimEnd()}...`;
}

export function extractSignals(responses: Responses, locale: Locale): Signals {
	const pattern = getStep(responses, 'pattern');
	const rhythm = getStep(responses, 'rhythm');
	const body = getStep(responses, 'body');
	const load = getStep(responses, 'load');

	const workBedMinutes = parseTime(getString(pattern.bedtime_work));
	const freeBedMinutes = parseTime(getString(pattern.bedtime_free));
	const workWakeMinutes = parseTime(getString(pattern.wake_work));
	const freeWakeMinutes = parseTime(getString(pattern.wake_free));
	const notes = cleanNotes(getString(load.notes));

	return {
		locale,
		symptoms: getArray(pattern.symptoms),
		mainConcern: getString(pattern.main_concern),
		duration: getString(pattern.duration),
		sleepOnset: getString(pattern.sleep_onset),
		wakeCount: getString(pattern.wake_count),
		dayImpact: getNumber(pattern.day_impact),
		eveningHabits: getArray(rhythm.evening_habits),
		roomFactors: getArray(rhythm.room_factors),
		ageRange: getString(body.age_range),
		sex: getString(body.sex),
		reproductiveStage: getString(body.reproductive_stage),
		menopauseShift: getString(body.menopause_shift),
		bodyContext: getArray(body.body_context),
		lifeChanges: getArray(load.life_changes),
		morningLight: getString(rhythm.morning_light),
		scheduleRegularity: getString(rhythm.schedule_regularity),
		bodySignals: getArray(body.body_signals),
		restlessRelief: getString(body.restless_relief),
		mindPatterns: getArray(load.mind_patterns),
		stressLevel: getNumber(load.stress_level),
		safety: getString(load.safety),
		morningState: getString(load.morning_state),
		notes,
		notesExcerpt: buildNotesExcerpt(notes),
		workBedMinutes,
		freeBedMinutes,
		workWakeMinutes,
		freeWakeMinutes,
		scheduleShiftMinutes: Math.max(
			diffMinutes(workBedMinutes, freeBedMinutes),
			diffMinutes(workWakeMinutes, freeWakeMinutes)
		)
	};
}
