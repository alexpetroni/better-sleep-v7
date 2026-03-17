import type { RecommendationId, RecommendationPlan, Signals, SleepProfile } from './types';

function uniquePush(list: RecommendationId[], id: RecommendationId) {
	if (!list.includes(id)) list.push(id);
}

export function buildRecommendationPlan(signals: Signals, profile: SleepProfile): RecommendationPlan {
	const urgent: RecommendationId[] = [];
	const phase1: RecommendationId[] = [];
	const phase2: RecommendationId[] = [];
	const phase3: RecommendationId[] = [];

	for (const flag of profile.activeRedFlags) {
		switch (flag.id) {
			case 'possible_sleep_apnea':
				uniquePush(urgent, 'sleep_study');
				break;
			case 'possible_rls':
				uniquePush(urgent, 'rls_workup');
				break;
			case 'dream_enactment':
				uniquePush(urgent, 'neurology_followup');
				break;
			case 'marked_daytime_sleepiness':
				uniquePush(urgent, 'daytime_sleepiness_protection');
				break;
		}
	}

	if (profile.primaryPattern.id === 'rhythm_misalignment') {
		uniquePush(phase1, 'wake_anchor');
		uniquePush(phase2, 'screen_runway');
	} else if (profile.primaryPattern.id === 'conditioned_arousal') {
		uniquePush(phase1, 'screen_runway');
		uniquePush(phase1, 'stimulus_control');
		uniquePush(phase2, 'nervous_system_offload');
	} else if (profile.primaryPattern.id === 'fragmented_sleep') {
		uniquePush(phase1, 'room_reset');
		if (signals.bodySignals.some((item) => ['pain', 'urinate'].includes(item))) uniquePush(phase2, 'pain_or_bladder_review');
	} else if (profile.primaryPattern.id === 'body_driven_disruption') {
		if (profile.activeModifiers.some((item) => item.id === 'hormonal_transition')) uniquePush(phase1, 'hormonal_review');
		if (signals.bodySignals.some((item) => ['reflux', 'surge'].includes(item)) || signals.eveningHabits.some((item) => ['late_meal', 'alcohol'].includes(item))) {
			uniquePush(phase1, 'digestion_timing');
		}
		if (signals.bodySignals.some((item) => ['pain', 'urinate'].includes(item))) uniquePush(phase2, 'pain_or_bladder_review');
		if (phase1.length === 0) uniquePush(phase1, 'wake_anchor');
	} else if (profile.primaryPattern.id === 'early_activation') {
		uniquePush(phase1, 'wake_anchor');
		uniquePush(phase1, 'nervous_system_offload');
		uniquePush(phase2, 'screen_runway');
	}

	if (profile.activeModifiers.some((item) => item.id === 'conditioned_bed_association')) uniquePush(phase2, 'stimulus_control');
	if (profile.activeModifiers.some((item) => item.id === 'reflux_or_metabolic_instability')) uniquePush(phase2, 'digestion_timing');
	if (profile.activeModifiers.some((item) => item.id === 'pain_fragmentation')) uniquePush(phase2, 'pain_or_bladder_review');
	if (profile.activeModifiers.some((item) => item.id === 'hormonal_transition') && !phase1.includes('hormonal_review')) uniquePush(phase2, 'hormonal_review');
	if (profile.activeModifiers.some((item) => item.id === 'life_transition_load')) uniquePush(phase2, 'life_load_reset');
	if (profile.dominantPillars.some((pillar) => pillar.id === 'environment')) uniquePush(phase1, 'room_reset');
	if (profile.dominantPillars.some((pillar) => pillar.id === 'rhythm')) uniquePush(phase1, 'wake_anchor');
	if (profile.dominantPillars.some((pillar) => pillar.id === 'arousal')) uniquePush(phase2, 'nervous_system_offload');
	if (signals.eveningHabits.some((item) => ['phone', 'work', 'stimulating'].includes(item))) uniquePush(phase1, 'screen_runway');

	uniquePush(phase3, 'wake_anchor');
	if (profile.primaryPattern.id !== 'rhythm_misalignment') uniquePush(phase3, 'nervous_system_offload');

	return { urgent, phase1: phase1.slice(0, 3), phase2: phase2.slice(0, 3), phase3: phase3.slice(0, 2) };
}
