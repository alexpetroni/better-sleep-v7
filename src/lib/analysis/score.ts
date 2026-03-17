import type {
	Confidence,
	ModifierFinding,
	Pillar,
	PillarScore,
	PrimaryComplaint,
	RedFlag,
	RedFlagFinding,
	ScoredPattern,
	ScoringResult,
	Severity,
	Signals,
	SleepPattern
} from './types';

function scoreMap<T extends string>(keys: T[]): Record<T, number> {
	return Object.fromEntries(keys.map((key) => [key, 0])) as Record<T, number>;
}

function contributorMap<T extends string>(keys: T[]): Record<T, string[]> {
	return Object.fromEntries(keys.map((key) => [key, [] as string[]])) as unknown as Record<T, string[]>;
}

function addScore<T extends string>(scores: Record<T, number>, contributors: Record<T, string[]>, key: T, amount: number, contributor: string) {
	scores[key] += amount;
	if (!contributors[key].includes(contributor)) contributors[key].push(contributor);
}

function severityFromScore(score: number): Severity {
	if (score >= 7) return 'major';
	if (score >= 4) return 'moderate';
	return 'quiet';
}

function confidenceFromScore(score: number): Confidence {
	if (score >= 8) return 'strong';
	if (score >= 5) return 'probable';
	return 'possible';
}

function sortPatterns(scores: Record<SleepPattern, number>, contributors: Record<SleepPattern, string[]>): ScoredPattern[] {
	return (Object.keys(scores) as SleepPattern[])
		.map((id) => ({ id, score: scores[id], confidence: confidenceFromScore(scores[id]), contributors: contributors[id] }))
		.sort((a, b) => b.score - a.score);
}

function buildPillars(scores: Record<Pillar, number>, contributors: Record<Pillar, string[]>): Record<Pillar, PillarScore> {
	return (Object.keys(scores) as Pillar[]).reduce<Record<Pillar, PillarScore>>((acc, id) => {
		acc[id] = { id, score: scores[id], severity: severityFromScore(scores[id]), contributors: contributors[id] };
		return acc;
	}, {} as Record<Pillar, PillarScore>);
}

function buildModifier(id: ModifierFinding['id'], points: number, evidence: string[]): ModifierFinding {
	return {
		id,
		active: points > 0,
		confidence: points >= 3 ? 'strong' : points >= 2 ? 'probable' : 'possible',
		evidence
	};
}

function buildRedFlag(id: RedFlag, active: boolean, evidence: string[]): RedFlagFinding {
	return { id, active, evidence };
}

function hasAny(items: string[], wanted: string[]) {
	return wanted.some((value) => items.includes(value));
}

function chronicityFromDuration(duration: string): ScoringResult['chronicity'] {
	if (duration === 'half_year' || duration === 'year_plus') return 'longstanding';
	if (duration === 'months') return 'established';
	return 'brief';
}

function severityFromImpact(signals: Signals): ScoringResult['severity'] {
	const base = signals.dayImpact;
	if (base >= 8 || (base >= 6 && signals.duration === 'year_plus')) return 'high';
	if (base >= 4 || signals.duration === 'half_year') return 'moderate';
	return 'mild';
}

export function scoreSignals(signals: Signals): ScoringResult {
	const complaintKeys: PrimaryComplaint[] = [
		'sleep_onset',
		'sleep_maintenance',
		'early_waking',
		'unrefreshing_sleep',
		'rhythm_instability',
		'daytime_sleepiness'
	];
	const patternKeys: SleepPattern[] = [
		'conditioned_arousal',
		'fragmented_sleep',
		'early_activation',
		'rhythm_misalignment',
		'body_driven_disruption'
	];
	const pillarKeys: Pillar[] = ['rhythm', 'arousal', 'environment', 'body'];

	const complaints = scoreMap(complaintKeys);
	const patternScores = scoreMap(patternKeys);
	const patternContributors = contributorMap(patternKeys);
	const pillarScores = scoreMap(pillarKeys);
	const pillarContributors = contributorMap(pillarKeys);

	for (const symptom of signals.symptoms) {
		switch (symptom) {
			case 'cant_fall':
				complaints.sleep_onset += 4;
				addScore(patternScores, patternContributors, 'conditioned_arousal', 3, 'cant_fall');
				addScore(pillarScores, pillarContributors, 'arousal', 2, 'cant_fall');
				break;
			case 'wake_night':
				complaints.sleep_maintenance += 4;
				addScore(patternScores, patternContributors, 'fragmented_sleep', 3, 'wake_night');
				break;
			case 'wake_early':
				complaints.early_waking += 4;
				addScore(patternScores, patternContributors, 'early_activation', 3, 'wake_early');
				break;
			case 'unrefreshed':
				complaints.unrefreshing_sleep += 4;
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'unrefreshed');
				addScore(patternScores, patternContributors, 'fragmented_sleep', 1, 'unrefreshed');
				addScore(pillarScores, pillarContributors, 'body', 2, 'unrefreshed');
				break;
			case 'sleepy_day':
				complaints.daytime_sleepiness += 4;
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'sleepy_day');
				addScore(pillarScores, pillarContributors, 'body', 2, 'sleepy_day');
				break;
			case 'schedule_shift':
				complaints.rhythm_instability += 4;
				addScore(patternScores, patternContributors, 'rhythm_misalignment', 4, 'schedule_shift');
				addScore(pillarScores, pillarContributors, 'rhythm', 3, 'schedule_shift');
				break;
		}
	}

	if (signals.mainConcern) {
		const concernMap: Record<string, PrimaryComplaint> = {
			fall_asleep: 'sleep_onset',
			stay_asleep: 'sleep_maintenance',
			wake_early: 'early_waking',
			not_restored: 'unrefreshing_sleep',
			timing: 'rhythm_instability',
			sleepy_day: 'daytime_sleepiness'
		};
		const mapped = concernMap[signals.mainConcern];
		if (mapped) complaints[mapped] += 5;
	}

	if (signals.sleepOnset === 'long') {
		complaints.sleep_onset += 2;
		addScore(patternScores, patternContributors, 'conditioned_arousal', 2, 'sleep_onset_long');
	}
	if (signals.sleepOnset === 'very_long') {
		complaints.sleep_onset += 3;
		addScore(patternScores, patternContributors, 'conditioned_arousal', 3, 'sleep_onset_very_long');
	}

	if (signals.wakeCount === 'some') {
		complaints.sleep_maintenance += 1;
		addScore(patternScores, patternContributors, 'fragmented_sleep', 1, 'wake_count_some');
	}
	if (signals.wakeCount === 'many') {
		complaints.sleep_maintenance += 2;
		addScore(patternScores, patternContributors, 'fragmented_sleep', 2, 'wake_count_many');
	}
	if (signals.wakeCount === 'broken') {
		complaints.sleep_maintenance += 3;
		complaints.unrefreshing_sleep += 2;
		addScore(patternScores, patternContributors, 'fragmented_sleep', 3, 'wake_count_broken');
	}

	if (signals.scheduleShiftMinutes >= 90) {
		complaints.rhythm_instability += 2;
		addScore(patternScores, patternContributors, 'rhythm_misalignment', 2, 'schedule_shift_minutes');
		addScore(pillarScores, pillarContributors, 'rhythm', 2, 'schedule_shift_minutes');
	}
	if (signals.scheduleShiftMinutes >= 180) {
		addScore(patternScores, patternContributors, 'rhythm_misalignment', 2, 'schedule_shift_large');
	}

	if (signals.morningLight === 'some') addScore(pillarScores, pillarContributors, 'rhythm', 1, 'morning_light_some');
	if (signals.morningLight === 'low') {
		addScore(patternScores, patternContributors, 'rhythm_misalignment', 2, 'morning_light_low');
		addScore(pillarScores, pillarContributors, 'rhythm', 2, 'morning_light_low');
	}

	if (signals.scheduleRegularity === 'mixed') {
		addScore(patternScores, patternContributors, 'rhythm_misalignment', 2, 'schedule_mixed');
		addScore(pillarScores, pillarContributors, 'rhythm', 2, 'schedule_mixed');
	}
	if (signals.scheduleRegularity === 'chaotic') {
		addScore(patternScores, patternContributors, 'rhythm_misalignment', 4, 'schedule_chaotic');
		addScore(pillarScores, pillarContributors, 'rhythm', 3, 'schedule_chaotic');
	}

	if (signals.lifeChanges.includes('retirement')) {
		addScore(patternScores, patternContributors, 'rhythm_misalignment', 2, 'retirement');
		addScore(pillarScores, pillarContributors, 'rhythm', 2, 'retirement');
	}

	for (const habit of signals.eveningHabits) {
		switch (habit) {
			case 'phone':
			case 'work':
			case 'stimulating':
				addScore(patternScores, patternContributors, 'conditioned_arousal', 2, habit);
				addScore(pillarScores, pillarContributors, 'arousal', 1, habit);
				addScore(pillarScores, pillarContributors, 'rhythm', 1, habit);
				break;
			case 'caffeine':
				addScore(patternScores, patternContributors, 'rhythm_misalignment', 1, 'caffeine');
				addScore(pillarScores, pillarContributors, 'rhythm', 2, 'caffeine');
				break;
			case 'alcohol':
			case 'late_meal':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 1, habit);
				addScore(patternScores, patternContributors, 'fragmented_sleep', 1, habit);
				addScore(pillarScores, pillarContributors, 'body', 2, habit);
				break;
			case 'nicotine':
				addScore(pillarScores, pillarContributors, 'arousal', 1, 'nicotine');
				addScore(pillarScores, pillarContributors, 'rhythm', 1, 'nicotine');
				break;
		}
	}

	for (const factor of signals.roomFactors) {
		addScore(patternScores, patternContributors, 'fragmented_sleep', 1, factor);
		addScore(pillarScores, pillarContributors, 'environment', 2, factor);
	}

	for (const context of signals.bodyContext) {
		switch (context) {
			case 'central_weight':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'central_weight');
				addScore(pillarScores, pillarContributors, 'body', 2, 'central_weight');
				break;
			case 'high_bp':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 1, 'high_bp');
				addScore(pillarScores, pillarContributors, 'body', 1, 'high_bp');
				break;
			case 'diabetes':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'diabetes');
				addScore(patternScores, patternContributors, 'early_activation', 1, 'diabetes');
				addScore(pillarScores, pillarContributors, 'body', 2, 'diabetes');
				break;
			case 'thyroid':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'thyroid');
				addScore(pillarScores, pillarContributors, 'body', 2, 'thyroid');
				break;
			case 'low_iron':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 1, 'low_iron');
				addScore(pillarScores, pillarContributors, 'body', 1, 'low_iron');
				break;
		}
	}

	if (signals.sex === 'female' && ['peri_menopause', 'post_menopause'].includes(signals.reproductiveStage)) {
		addScore(patternScores, patternContributors, 'body_driven_disruption', 3, 'menopause_transition');
		addScore(patternScores, patternContributors, 'early_activation', 1, 'menopause_transition');
		addScore(pillarScores, pillarContributors, 'body', 2, 'menopause_transition');
	}
	if (signals.menopauseShift === 'clear') {
		addScore(patternScores, patternContributors, 'body_driven_disruption', 3, 'menopause_shift_clear');
		addScore(patternScores, patternContributors, 'fragmented_sleep', 1, 'menopause_shift_clear');
		addScore(pillarScores, pillarContributors, 'body', 2, 'menopause_shift_clear');
	}
	if (signals.menopauseShift === 'possible') {
		addScore(patternScores, patternContributors, 'body_driven_disruption', 1, 'menopause_shift_possible');
		addScore(pillarScores, pillarContributors, 'body', 1, 'menopause_shift_possible');
	}
	if (signals.sex === 'female' && signals.reproductiveStage === 'pregnant_postpartum') {
		addScore(patternScores, patternContributors, 'fragmented_sleep', 2, 'pregnant_postpartum');
		addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'pregnant_postpartum');
		addScore(pillarScores, pillarContributors, 'body', 2, 'pregnant_postpartum');
	}

	for (const thought of signals.mindPatterns) {
		switch (thought) {
			case 'racing':
			case 'replay':
				addScore(patternScores, patternContributors, 'conditioned_arousal', 2, thought);
				addScore(pillarScores, pillarContributors, 'arousal', 2, thought);
				break;
			case 'dread':
			case 'elsewhere':
			case 'clock':
			case 'avoidance':
				addScore(patternScores, patternContributors, 'conditioned_arousal', 3, thought);
				addScore(pillarScores, pillarContributors, 'arousal', 2, thought);
				break;
			case 'body_alert':
				addScore(patternScores, patternContributors, 'early_activation', 2, 'body_alert');
				addScore(patternScores, patternContributors, 'conditioned_arousal', 1, 'body_alert');
				addScore(pillarScores, pillarContributors, 'arousal', 2, 'body_alert');
				break;
		}
	}

	if (signals.stressLevel >= 7) {
		addScore(patternScores, patternContributors, 'early_activation', 2, 'stress_high');
		addScore(patternScores, patternContributors, 'conditioned_arousal', 1, 'stress_high');
		addScore(pillarScores, pillarContributors, 'arousal', 2, 'stress_high');
	}
	if (signals.stressLevel >= 9) {
		addScore(pillarScores, pillarContributors, 'arousal', 1, 'stress_very_high');
	}

	if (signals.safety === 'mixed') addScore(pillarScores, pillarContributors, 'arousal', 1, 'safety_mixed');
	if (signals.safety === 'guarded') {
		addScore(patternScores, patternContributors, 'early_activation', 2, 'safety_guarded');
		addScore(patternScores, patternContributors, 'conditioned_arousal', 1, 'safety_guarded');
		addScore(pillarScores, pillarContributors, 'arousal', 3, 'safety_guarded');
	}

	if (signals.morningState === 'wired') {
		addScore(patternScores, patternContributors, 'early_activation', 2, 'morning_wired');
		addScore(patternScores, patternContributors, 'conditioned_arousal', 1, 'morning_wired');
	}
	if (signals.morningState === 'foggy') {
		complaints.daytime_sleepiness += 2;
		addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'morning_foggy');
		addScore(pillarScores, pillarContributors, 'body', 1, 'morning_foggy');
	}

	for (const change of signals.lifeChanges) {
		switch (change) {
			case 'grief_loss':
			case 'separation_divorce':
			case 'caregiving':
			case 'burnout':
			case 'job_or_money':
			case 'move_instability':
			case 'family_illness':
				addScore(patternScores, patternContributors, 'early_activation', 2, change);
				addScore(patternScores, patternContributors, 'conditioned_arousal', 1, change);
				addScore(pillarScores, pillarContributors, 'arousal', 2, change);
				break;
			case 'retirement':
				addScore(patternScores, patternContributors, 'rhythm_misalignment', 1, 'retirement_life_change');
				addScore(pillarScores, pillarContributors, 'rhythm', 1, 'retirement_life_change');
				break;
		}
	}

	for (const signal of signals.bodySignals) {
		switch (signal) {
			case 'snore':
			case 'gasp':
			case 'drymouth':
			case 'congestion':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 3, signal);
				addScore(patternScores, patternContributors, 'fragmented_sleep', 1, signal);
				addScore(pillarScores, pillarContributors, 'body', 3, signal);
				break;
			case 'reflux':
			case 'surge':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, signal);
				addScore(patternScores, patternContributors, 'early_activation', 1, signal);
				addScore(pillarScores, pillarContributors, 'body', 2, signal);
				break;
			case 'pain':
			case 'urinate':
				addScore(patternScores, patternContributors, 'fragmented_sleep', 2, signal);
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, signal);
				addScore(pillarScores, pillarContributors, 'body', 2, signal);
				break;
			case 'legs':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 3, 'legs');
				addScore(patternScores, patternContributors, 'fragmented_sleep', 1, 'legs');
				addScore(pillarScores, pillarContributors, 'body', 3, 'legs');
				break;
			case 'heat':
				addScore(patternScores, patternContributors, 'early_activation', 1, 'heat');
				addScore(patternScores, patternContributors, 'body_driven_disruption', 2, 'heat');
				addScore(pillarScores, pillarContributors, 'body', 2, 'heat');
				break;
			case 'dreams':
				addScore(patternScores, patternContributors, 'body_driven_disruption', 1, 'dreams');
				break;
		}
	}

	const breathingPoints =
		['snore', 'gasp', 'drymouth', 'congestion'].filter((item) => signals.bodySignals.includes(item)).length +
		['central_weight', 'high_bp'].filter((item) => signals.bodyContext.includes(item)).length +
		((signals.ageRange === '50_59' || signals.ageRange === '60_plus') ? 1 : 0) +
		(signals.sex === 'male' ? 1 : 0);
	const restlessPoints = signals.bodySignals.includes('legs')
		? (signals.restlessRelief === 'yes' ? 3 : signals.restlessRelief === 'sometimes' ? 2 : 1) + (signals.bodyContext.includes('low_iron') ? 1 : 0)
		: 0;
	const refluxPoints = ['reflux', 'surge'].filter((item) => signals.bodySignals.includes(item)).length + ['late_meal', 'alcohol'].filter((item) => signals.eveningHabits.includes(item)).length;
	const painPoints = ['pain', 'urinate'].filter((item) => signals.bodySignals.includes(item)).length;
	const thermalPoints =
		(signals.bodySignals.includes('heat') ? 2 : 0) +
		(['peri_menopause', 'post_menopause'].includes(signals.reproductiveStage) ? 1 : 0) +
		(signals.menopauseShift === 'clear' ? 1 : 0);
	const bedAssociationPoints = ['dread', 'elsewhere', 'clock', 'avoidance'].filter((item) => signals.mindPatterns.includes(item)).length;
	const hormonalTransitionPoints =
		(['peri_menopause', 'post_menopause'].includes(signals.reproductiveStage) ? 2 : 0) +
		(signals.reproductiveStage === 'pregnant_postpartum' ? 2 : 0) +
		(signals.bodySignals.includes('heat') ? 1 : 0) +
		(signals.symptoms.includes('wake_night') || signals.symptoms.includes('wake_early') ? 1 : 0) +
		(signals.menopauseShift === 'clear' ? 2 : signals.menopauseShift === 'possible' ? 1 : 0);
	const lifeTransitionPoints = signals.lifeChanges.filter((item) => item !== 'none').length;

	const modifiers: ModifierFinding[] = [
		buildModifier('breathing_risk', breathingPoints, ['snore', 'gasp', 'drymouth', 'congestion'].filter((item) => signals.bodySignals.includes(item))),
		buildModifier('restless_legs_pattern', restlessPoints, signals.bodySignals.includes('legs') ? ['legs', signals.restlessRelief || 'relief_unknown'].filter(Boolean) : []),
		buildModifier('reflux_or_metabolic_instability', refluxPoints, ['reflux', 'surge', 'late_meal', 'alcohol'].filter((item) => signals.bodySignals.includes(item) || signals.eveningHabits.includes(item))),
		buildModifier('pain_fragmentation', painPoints, ['pain', 'urinate'].filter((item) => signals.bodySignals.includes(item))),
		buildModifier('thermal_or_hormonal_disruption', thermalPoints, signals.bodySignals.includes('heat') ? ['heat'] : []),
		buildModifier('conditioned_bed_association', bedAssociationPoints, ['dread', 'elsewhere', 'clock', 'avoidance'].filter((item) => signals.mindPatterns.includes(item))),
		buildModifier('hormonal_transition', hormonalTransitionPoints, [signals.reproductiveStage, 'heat'].filter((item) => item && item !== 'cycling' && item !== 'not_sure' && (item === 'heat' ? signals.bodySignals.includes('heat') : true))),
		buildModifier('life_transition_load', lifeTransitionPoints, signals.lifeChanges.filter((item) => item !== 'none'))
	];

	const markedDaySleepiness = complaints.daytime_sleepiness >= 5 || (signals.symptoms.includes('sleepy_day') && signals.dayImpact >= 7);
	const redFlags: RedFlagFinding[] = [
		buildRedFlag('possible_sleep_apnea', breathingPoints >= 2 && (markedDaySleepiness || signals.symptoms.includes('unrefreshed')), ['snore', 'gasp', 'drymouth', 'congestion'].filter((item) => signals.bodySignals.includes(item))),
		buildRedFlag('possible_rls', restlessPoints >= 2, ['legs', signals.restlessRelief || 'relief_unknown'].filter(Boolean)),
		buildRedFlag('dream_enactment', signals.bodySignals.includes('dreams'), signals.bodySignals.includes('dreams') ? ['dreams'] : []),
		buildRedFlag('marked_daytime_sleepiness', markedDaySleepiness && signals.dayImpact >= 7, ['sleepy_day', signals.morningState].filter(Boolean))
	];

	return {
		complaints,
		patterns: sortPatterns(patternScores, patternContributors),
		pillars: buildPillars(pillarScores, pillarContributors),
		modifiers,
		redFlags,
		severity: severityFromImpact(signals),
		chronicity: chronicityFromDuration(signals.duration)
	};
}
