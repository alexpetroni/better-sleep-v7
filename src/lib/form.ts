import type { FormConfig, TranslateFn } from 'formcomp';

export function getFormConfig(translate: TranslateFn): FormConfig {
	return {
		steps: [
			{
				id: 'pattern',
				label: 'form.steps.pattern.label',
				intro: 'form.steps.pattern.intro',
				groups: [
					{
						id: 'schedule',
						label: 'form.groups.schedule.label',
						intro: 'form.groups.schedule.intro',
						renderMode: 'inline',
						layout: { columns: 2 },
						questions: [
							{ id: 'bedtime_work', type: 'time-input', label: 'form.questions.bedtimeWork', required: true, step: 900 },
							{ id: 'wake_work', type: 'time-input', label: 'form.questions.wakeWork', required: true, step: 900 },
							{ id: 'bedtime_free', type: 'time-input', label: 'form.questions.bedtimeFree', required: true, step: 900 },
							{ id: 'wake_free', type: 'time-input', label: 'form.questions.wakeFree', required: true, step: 900 }
						]
					},
					{
						id: 'symptoms',
						label: 'form.groups.symptoms.label',
						intro: 'form.groups.symptoms.intro',
						questions: [
							{
								id: 'symptoms',
								type: 'multi-select',
								label: 'form.questions.symptoms',
								required: true,
								options: [
									{ value: 'cant_fall', label: 'form.options.symptoms.cant_fall.label', description: 'form.options.symptoms.cant_fall.description' },
									{ value: 'wake_night', label: 'form.options.symptoms.wake_night.label', description: 'form.options.symptoms.wake_night.description' },
									{ value: 'wake_early', label: 'form.options.symptoms.wake_early.label', description: 'form.options.symptoms.wake_early.description' },
									{ value: 'unrefreshed', label: 'form.options.symptoms.unrefreshed.label', description: 'form.options.symptoms.unrefreshed.description' },
									{ value: 'sleepy_day', label: 'form.options.symptoms.sleepy_day.label', description: 'form.options.symptoms.sleepy_day.description' },
									{ value: 'schedule_shift', label: 'form.options.symptoms.schedule_shift.label', description: 'form.options.symptoms.schedule_shift.description' }
								]
							},
							{
								id: 'main_concern',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.mainConcern',
								required: true,
								options: [
									{ value: 'fall_asleep', label: 'form.options.mainConcern.fall_asleep.label' },
									{ value: 'stay_asleep', label: 'form.options.mainConcern.stay_asleep.label' },
									{ value: 'wake_early', label: 'form.options.mainConcern.wake_early.label' },
									{ value: 'not_restored', label: 'form.options.mainConcern.not_restored.label' },
									{ value: 'timing', label: 'form.options.mainConcern.timing.label' },
									{ value: 'sleepy_day', label: 'form.options.mainConcern.sleepy_day.label' }
								]
							},
							{
								id: 'duration',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.duration',
								required: true,
								options: [
									{ value: 'weeks', label: 'form.options.duration.weeks.label' },
									{ value: 'months', label: 'form.options.duration.months.label' },
									{ value: 'half_year', label: 'form.options.duration.half_year.label' },
									{ value: 'year_plus', label: 'form.options.duration.year_plus.label' }
								]
							}
						]
					},
					{
						id: 'details',
						label: 'form.groups.detailsNight.label',
						intro: 'form.groups.details.intro',
						questions: [
							{
								id: 'sleep_onset',
								type: 'single-select',
								label: 'form.questions.sleepOnset',
								required: true,
								condition: { questionId: 'symptoms', operator: 'includes', value: 'cant_fall' },
								options: [
									{ value: 'fast', label: 'form.options.sleepOnset.fast.label' },
									{ value: 'mid', label: 'form.options.sleepOnset.mid.label' },
									{ value: 'long', label: 'form.options.sleepOnset.long.label' },
									{ value: 'very_long', label: 'form.options.sleepOnset.very_long.label' }
								]
							},
							{
								id: 'wake_count',
								type: 'single-select',
								label: 'form.questions.wakeCount',
								required: true,
								condition: {
									operator: 'or',
									conditions: [
										{ questionId: 'symptoms', operator: 'includes', value: 'wake_night' },
										{ questionId: 'symptoms', operator: 'includes', value: 'wake_early' },
										{ questionId: 'symptoms', operator: 'includes', value: 'unrefreshed' }
									]
								},
								options: [
									{ value: 'rare', label: 'form.options.wakeCount.rare.label' },
									{ value: 'some', label: 'form.options.wakeCount.some.label' },
									{ value: 'many', label: 'form.options.wakeCount.many.label' },
									{ value: 'broken', label: 'form.options.wakeCount.broken.label' }
								]
							},
						]
					},
					{
						id: 'day-impact',
						label: 'form.groups.dayImpact.label',
						intro: 'form.groups.dayImpact.intro',
						questions: [
							{
								id: 'day_impact',
								type: 'scale',
								label: 'form.questions.dayImpact',
								required: true,
								min: 1,
								max: 10,
								minLabel: 'form.groups.dayImpact.min',
								maxLabel: 'form.groups.dayImpact.max'
							}
						]
					}
				]
			},
			{
				id: 'rhythm',
				label: 'form.steps.habits.label',
				intro: 'form.steps.habits.intro',
				groups: [
					{
						id: 'evening',
						label: 'form.groups.evening.label',
						intro: 'form.groups.evening.intro',
						questions: [
							{
								id: 'evening_habits',
								type: 'multi-select',
								label: 'form.questions.eveningHabits',
								required: true,
								options: [
									{ value: 'phone', label: 'form.options.eveningHabits.phone.label', description: 'form.options.eveningHabits.phone.description' },
									{ value: 'work', label: 'form.options.eveningHabits.work.label', description: 'form.options.eveningHabits.work.description' },
									{ value: 'stimulating', label: 'form.options.eveningHabits.stimulating.label', description: 'form.options.eveningHabits.stimulating.description' },
									{ value: 'caffeine', label: 'form.options.eveningHabits.caffeine.label', description: 'form.options.eveningHabits.caffeine.description' },
									{ value: 'alcohol', label: 'form.options.eveningHabits.alcohol.label', description: 'form.options.eveningHabits.alcohol.description' },
									{ value: 'late_meal', label: 'form.options.eveningHabits.late_meal.label', description: 'form.options.eveningHabits.late_meal.description' },
									{ value: 'nicotine', label: 'form.options.eveningHabits.nicotine.label', description: 'form.options.eveningHabits.nicotine.description' },
									{ value: 'none', label: 'form.options.eveningHabits.none.label', description: 'form.options.eveningHabits.none.description', exclusive: true }
								]
							}
						]
					},
					{
						id: 'room',
						label: 'form.groups.room.label',
						intro: 'form.groups.room.intro',
						questions: [
							{
								id: 'room_factors',
								type: 'multi-select',
								label: 'form.questions.roomFactors',
								required: true,
								options: [
									{ value: 'light', label: 'form.options.roomFactors.light.label', description: 'form.options.roomFactors.light.description' },
									{ value: 'noise', label: 'form.options.roomFactors.noise.label', description: 'form.options.roomFactors.noise.description' },
									{ value: 'temperature', label: 'form.options.roomFactors.temperature.label', description: 'form.options.roomFactors.temperature.description' },
									{ value: 'bed', label: 'form.options.roomFactors.bed.label', description: 'form.options.roomFactors.bed.description' },
									{ value: 'partner', label: 'form.options.roomFactors.partner.label', description: 'form.options.roomFactors.partner.description' },
									{ value: 'pets', label: 'form.options.roomFactors.pets.label', description: 'form.options.roomFactors.pets.description' },
									{ value: 'none', label: 'form.options.roomFactors.none.label', description: 'form.options.roomFactors.none.description', exclusive: true }
								]
							}
						]
					},
					{
						id: 'morning-light',
						label: 'form.groups.morningLight.label',
						intro: 'form.groups.morningLight.intro',
						questions: [
							{
								id: 'morning_light',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.morningLight',
								required: true,
								options: [
									{ value: 'strong', label: 'form.options.morningLight.strong.label' },
									{ value: 'some', label: 'form.options.morningLight.some.label' },
									{ value: 'low', label: 'form.options.morningLight.low.label' }
								]
							}
						]
					},
					{
						id: 'schedule-regularity',
						label: 'form.groups.scheduleRegularity.label',
						intro: 'form.groups.scheduleRegularity.intro',
						questions: [
							{
								id: 'schedule_regularity',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.scheduleRegularity',
								required: true,
								options: [
									{ value: 'steady', label: 'form.options.scheduleRegularity.steady.label' },
									{ value: 'mixed', label: 'form.options.scheduleRegularity.mixed.label' },
									{ value: 'chaotic', label: 'form.options.scheduleRegularity.chaotic.label' }
								]
							}
						]
					}
				]
			},
			{
				id: 'body',
				label: 'form.steps.body.label',
				intro: 'form.steps.body.intro',
				groups: [
					{
						id: 'biology-profile',
						label: 'form.groups.biology.label',
						intro: 'form.groups.biology.intro',
						questions: [
							{
								id: 'age_range',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.ageRange',
								required: true,
								options: [
									{ value: 'under_30', label: 'form.options.ageRange.under_30.label' },
									{ value: '30_39', label: 'form.options.ageRange.30_39.label' },
									{ value: '40_49', label: 'form.options.ageRange.40_49.label' },
									{ value: '50_59', label: 'form.options.ageRange.50_59.label' },
									{ value: '60_plus', label: 'form.options.ageRange.60_plus.label' }
								]
							},
							{
								id: 'sex',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.sex',
								required: true,
								options: [
									{ value: 'female', label: 'form.options.sex.female.label' },
									{ value: 'male', label: 'form.options.sex.male.label' },
									{ value: 'other', label: 'form.options.sex.other.label' },
									{ value: 'prefer_not', label: 'form.options.sex.prefer_not.label' }
								]
							},
							{
								id: 'reproductive_stage',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.reproductiveStage',
								required: true,
								condition: { questionId: 'sex', operator: 'equals', value: 'female' },
								options: [
									{ value: 'cycling', label: 'form.options.reproductiveStage.cycling.label' },
									{ value: 'pregnant_postpartum', label: 'form.options.reproductiveStage.pregnant_postpartum.label' },
									{ value: 'peri_menopause', label: 'form.options.reproductiveStage.peri_menopause.label' },
									{ value: 'post_menopause', label: 'form.options.reproductiveStage.post_menopause.label' },
									{ value: 'not_sure', label: 'form.options.reproductiveStage.not_sure.label' }
								]
							},
							{
								id: 'menopause_shift',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.menopauseShift',
								required: true,
								condition: {
									operator: 'or',
									conditions: [
										{ questionId: 'reproductive_stage', operator: 'equals', value: 'peri_menopause' },
										{ questionId: 'reproductive_stage', operator: 'equals', value: 'post_menopause' }
									]
								},
								options: [
									{ value: 'clear', label: 'form.options.menopauseShift.clear.label' },
									{ value: 'possible', label: 'form.options.menopauseShift.possible.label' },
									{ value: 'unclear', label: 'form.options.menopauseShift.unclear.label' }
								]
							},
							{
								id: 'body_context',
								type: 'multi-select',
								label: 'form.questions.bodyContext',
								required: true,
								options: [
									{ value: 'central_weight', label: 'form.options.bodyContext.central_weight.label', description: 'form.options.bodyContext.central_weight.description' },
									{ value: 'high_bp', label: 'form.options.bodyContext.high_bp.label', description: 'form.options.bodyContext.high_bp.description' },
									{ value: 'diabetes', label: 'form.options.bodyContext.diabetes.label', description: 'form.options.bodyContext.diabetes.description' },
									{ value: 'thyroid', label: 'form.options.bodyContext.thyroid.label', description: 'form.options.bodyContext.thyroid.description' },
									{ value: 'low_iron', label: 'form.options.bodyContext.low_iron.label', description: 'form.options.bodyContext.low_iron.description' },
									{ value: 'none', label: 'form.options.bodyContext.none.label', description: 'form.options.bodyContext.none.description', exclusive: true }
								]
							}
						]
					},
					{
						id: 'signals',
						label: 'form.groups.signals.label',
						intro: 'form.groups.signals.intro',
						questions: [
							{
								id: 'body_signals',
								type: 'multi-select',
								label: 'form.questions.bodySignals',
								required: true,
								options: [
									{ value: 'snore', label: 'form.options.bodySignals.snore.label', description: 'form.options.bodySignals.snore.description' },
									{ value: 'gasp', label: 'form.options.bodySignals.gasp.label', description: 'form.options.bodySignals.gasp.description' },
									{ value: 'drymouth', label: 'form.options.bodySignals.drymouth.label', description: 'form.options.bodySignals.drymouth.description' },
									{ value: 'reflux', label: 'form.options.bodySignals.reflux.label', description: 'form.options.bodySignals.reflux.description' },
									{ value: 'pain', label: 'form.options.bodySignals.pain.label', description: 'form.options.bodySignals.pain.description' },
									{ value: 'legs', label: 'form.options.bodySignals.legs.label', description: 'form.options.bodySignals.legs.description' },
									{ value: 'heat', label: 'form.options.bodySignals.heat.label', description: 'form.options.bodySignals.heat.description' },
									{ value: 'urinate', label: 'form.options.bodySignals.urinate.label', description: 'form.options.bodySignals.urinate.description' },
									{ value: 'surge', label: 'form.options.bodySignals.surge.label', description: 'form.options.bodySignals.surge.description' },
									{ value: 'congestion', label: 'form.options.bodySignals.congestion.label', description: 'form.options.bodySignals.congestion.description' },
									{ value: 'dreams', label: 'form.options.bodySignals.dreams.label', description: 'form.options.bodySignals.dreams.description' },
									{ value: 'none', label: 'form.options.bodySignals.none.label', description: 'form.options.bodySignals.none.description', exclusive: true }
								]
							}
						]
					},
					{
						id: 'restless',
						label: 'form.groups.restless.label',
						intro: 'form.groups.restless.intro',
						condition: { questionId: 'body_signals', operator: 'includes', value: 'legs' },
						questions: [
							{
								id: 'restless_relief',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.restlessRelief',
								required: true,
								options: [
									{ value: 'yes', label: 'form.options.restlessRelief.yes.label' },
									{ value: 'sometimes', label: 'form.options.restlessRelief.sometimes.label' },
									{ value: 'no', label: 'form.options.restlessRelief.no.label' }
								]
							}
						]
					}
				]
			},
			{
				id: 'load',
				label: 'form.steps.mind.label',
				intro: 'form.steps.mind.intro',
				groups: [
					{
						id: 'mindset',
						label: 'form.groups.mindset.label',
						intro: 'form.groups.mindset.intro',
						questions: [
							{
								id: 'mind_patterns',
								type: 'multi-select',
								label: 'form.questions.mindPatterns',
								required: true,
								options: [
									{ value: 'racing', label: 'form.options.mindPatterns.racing.label', description: 'form.options.mindPatterns.racing.description' },
									{ value: 'replay', label: 'form.options.mindPatterns.replay.label', description: 'form.options.mindPatterns.replay.description' },
									{ value: 'dread', label: 'form.options.mindPatterns.dread.label', description: 'form.options.mindPatterns.dread.description' },
									{ value: 'elsewhere', label: 'form.options.mindPatterns.elsewhere.label', description: 'form.options.mindPatterns.elsewhere.description' },
									{ value: 'clock', label: 'form.options.mindPatterns.clock.label', description: 'form.options.mindPatterns.clock.description' },
									{ value: 'body_alert', label: 'form.options.mindPatterns.body_alert.label', description: 'form.options.mindPatterns.body_alert.description' },
									{ value: 'avoidance', label: 'form.options.mindPatterns.avoidance.label', description: 'form.options.mindPatterns.avoidance.description' },
									{ value: 'none', label: 'form.options.mindPatterns.none.label', description: 'form.options.mindPatterns.none.description', exclusive: true }
								]
							}
						]
					},
					{
						id: 'stress-scale',
						label: 'form.groups.stressLevel.label',
						intro: 'form.groups.stressLevel.intro',
						questions: [
							{
								id: 'stress_level',
								type: 'scale',
								label: 'form.questions.stressLevel',
								required: true,
								min: 1,
								max: 10,
								minLabel: 'form.groups.stressLevel.min',
								maxLabel: 'form.groups.stressLevel.max'
							}
						]
					},
					{
						id: 'life-changes',
						label: 'form.groups.lifeChanges.label',
						intro: 'form.groups.lifeChanges.intro',
						questions: [
							{
								id: 'life_changes',
								type: 'multi-select',
								label: 'form.questions.lifeChanges',
								required: true,
								options: [
									{ value: 'grief_loss', label: 'form.options.lifeChanges.grief_loss.label', description: 'form.options.lifeChanges.grief_loss.description' },
									{ value: 'separation_divorce', label: 'form.options.lifeChanges.separation_divorce.label', description: 'form.options.lifeChanges.separation_divorce.description' },
									{ value: 'caregiving', label: 'form.options.lifeChanges.caregiving.label', description: 'form.options.lifeChanges.caregiving.description' },
									{ value: 'burnout', label: 'form.options.lifeChanges.burnout.label', description: 'form.options.lifeChanges.burnout.description' },
									{ value: 'job_or_money', label: 'form.options.lifeChanges.job_or_money.label', description: 'form.options.lifeChanges.job_or_money.description' },
									{ value: 'retirement', label: 'form.options.lifeChanges.retirement.label', description: 'form.options.lifeChanges.retirement.description' },
									{ value: 'move_instability', label: 'form.options.lifeChanges.move_instability.label', description: 'form.options.lifeChanges.move_instability.description' },
									{ value: 'family_illness', label: 'form.options.lifeChanges.family_illness.label', description: 'form.options.lifeChanges.family_illness.description' },
									{ value: 'none', label: 'form.options.lifeChanges.none.label', description: 'form.options.lifeChanges.none.description', exclusive: true }
								]
							}
						]
					},
					{
						id: 'safety-check',
						label: 'form.groups.safetyCheck.label',
						intro: 'form.groups.safetyCheck.intro',
						questions: [
							{
								id: 'safety',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.safety',
								required: true,
								options: [
									{ value: 'safe', label: 'form.options.safety.safe.label' },
									{ value: 'mixed', label: 'form.options.safety.mixed.label' },
									{ value: 'guarded', label: 'form.options.safety.guarded.label' }
								]
							}
						]
					},
					{
						id: 'morning-state',
						label: 'form.groups.morningState.label',
						intro: 'form.groups.morningState.intro',
						questions: [
							{
								id: 'morning_state',
								type: 'single-select',
								displayVariant: 'card',
								label: 'form.questions.morningState',
								required: true,
								options: [
									{ value: 'clear', label: 'form.options.morningState.clear.label' },
									{ value: 'wired', label: 'form.options.morningState.wired.label' },
									{ value: 'foggy', label: 'form.options.morningState.foggy.label' }
								]
							}
						]
					},
					{
						id: 'notes-block',
						label: 'form.questions.notes',
						questions: [
							{
								id: 'notes',
								type: 'textarea',
								label: 'form.questions.notes',
								placeholder: translate('form.questions.notesPlaceholder'),
								rows: 4
							}
						]
					}
				]
			}
		]
	};
}
