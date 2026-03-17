import type { Locale } from '$lib/i18n';

export type Responses = Record<string, Record<string, unknown>>;

export type PrimaryComplaint =
	| 'sleep_onset'
	| 'sleep_maintenance'
	| 'early_waking'
	| 'unrefreshing_sleep'
	| 'rhythm_instability'
	| 'daytime_sleepiness';

export type SleepPattern =
	| 'conditioned_arousal'
	| 'fragmented_sleep'
	| 'early_activation'
	| 'rhythm_misalignment'
	| 'body_driven_disruption';

export type Pillar = 'rhythm' | 'arousal' | 'environment' | 'body';

export type Modifier =
	| 'breathing_risk'
	| 'restless_legs_pattern'
	| 'reflux_or_metabolic_instability'
	| 'pain_fragmentation'
	| 'thermal_or_hormonal_disruption'
	| 'conditioned_bed_association'
	| 'hormonal_transition'
	| 'life_transition_load';

export type RedFlag =
	| 'possible_sleep_apnea'
	| 'possible_rls'
	| 'dream_enactment'
	| 'marked_daytime_sleepiness';

export type Confidence = 'strong' | 'probable' | 'possible';
export type Severity = 'quiet' | 'moderate' | 'major';
export type Chronicity = 'brief' | 'established' | 'longstanding';
export type RecommendationId =
	| 'sleep_study'
	| 'neurology_followup'
	| 'rls_workup'
	| 'wake_anchor'
	| 'screen_runway'
	| 'stimulus_control'
	| 'room_reset'
	| 'digestion_timing'
	| 'pain_or_bladder_review'
	| 'hormonal_review'
	| 'life_load_reset'
	| 'nervous_system_offload'
	| 'daytime_sleepiness_protection';

export interface Signals {
	locale: Locale;
	symptoms: string[];
	mainConcern: string;
	duration: string;
	sleepOnset: string;
	wakeCount: string;
	dayImpact: number;
	eveningHabits: string[];
	roomFactors: string[];
	ageRange: string;
	sex: string;
	reproductiveStage: string;
	menopauseShift: string;
	bodyContext: string[];
	lifeChanges: string[];
	morningLight: string;
	scheduleRegularity: string;
	bodySignals: string[];
	restlessRelief: string;
	mindPatterns: string[];
	stressLevel: number;
	safety: string;
	morningState: string;
	notes: string;
	notesExcerpt: string | null;
	workBedMinutes: number | null;
	freeBedMinutes: number | null;
	workWakeMinutes: number | null;
	freeWakeMinutes: number | null;
	scheduleShiftMinutes: number;
}

export interface ScoredPattern {
	id: SleepPattern;
	score: number;
	confidence: Confidence;
	contributors: string[];
}

export interface PillarScore {
	id: Pillar;
	score: number;
	severity: Severity;
	contributors: string[];
}

export interface ModifierFinding {
	id: Modifier;
	active: boolean;
	confidence: Confidence;
	evidence: string[];
}

export interface RedFlagFinding {
	id: RedFlag;
	active: boolean;
	evidence: string[];
}

export interface ScoringResult {
	complaints: Record<PrimaryComplaint, number>;
	patterns: ScoredPattern[];
	pillars: Record<Pillar, PillarScore>;
	modifiers: ModifierFinding[];
	redFlags: RedFlagFinding[];
	severity: 'mild' | 'moderate' | 'high';
	chronicity: Chronicity;
}

export interface SleepProfile {
	complaint: PrimaryComplaint;
	primaryPattern: ScoredPattern;
	secondaryPattern: ScoredPattern | null;
	dominantPillars: PillarScore[];
	activeModifiers: ModifierFinding[];
	activeRedFlags: RedFlagFinding[];
	severity: ScoringResult['severity'];
	chronicity: Chronicity;
	notesExcerpt: string | null;
}

export interface RecommendationPlan {
	urgent: RecommendationId[];
	phase1: RecommendationId[];
	phase2: RecommendationId[];
	phase3: RecommendationId[];
}

export interface SleepResult {
	headline: string;
	dek: string;
	sections: {
		whereYouAre: string;
		feedingLoop: string;
		suggestions: string;
		honestVersion: string;
	};
	metadata: {
		primaryPattern: string;
		secondaryPattern: string | null;
		flags: string[];
	};
}
