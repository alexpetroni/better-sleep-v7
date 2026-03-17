import { createTranslator, type Locale } from '$lib/i18n';
import type {
	Pillar,
	RecommendationId,
	RecommendationPlan,
	Signals,
	SleepProfile,
	SleepResult,
	SleepPattern
} from './types';

const PHASE_HEADINGS = {
			en: {
		one: 'First layer: steady the floor',
		two: 'Second layer: remove the pressure points',
		three: 'Third layer: only after that'
	},
	ro: {
		one: 'Primul strat: stabilizeaza baza',
		two: 'Al doilea strat: scoate punctele de presiune',
		three: 'Al treilea strat: abia dupa aceea'
	}
} as const;

function joinParagraphs(parts: Array<string | null | undefined>) {
	return parts.filter(Boolean).join('\n\n');
}

function joinList(items: string[], locale: Locale) {
	if (items.length === 0) return '';
	if (items.length === 1) return items[0];
	if (items.length === 2) return `${items[0]} ${locale === 'ro' ? 'si' : 'and'} ${items[1]}`;
	return `${items.slice(0, -1).join(', ')}, ${locale === 'ro' ? 'si' : 'and'} ${items.at(-1)}`;
}

function patternLabel(locale: Locale, pattern: SleepPattern) {
	const labels = {
		en: {
			conditioned_arousal: 'Conditioned arousal',
			fragmented_sleep: 'Fragmented sleep',
			early_activation: 'Early-morning activation',
			rhythm_misalignment: 'Rhythm misalignment',
			body_driven_disruption: 'Body-driven sleep disruption'
		},
		ro: {
			conditioned_arousal: 'Hiperactivare conditionata',
			fragmented_sleep: 'Somn fragmentat',
			early_activation: 'Activare prea devreme dimineata',
			rhythm_misalignment: 'Ritm dereglat',
			body_driven_disruption: 'Tulburare de somn condusa de corp'
		}
	} as const;

	return labels[locale][pattern];
}

function pillarLabel(locale: Locale, pillar: Pillar) {
	const labels = {
		en: { rhythm: 'rhythm', arousal: 'arousal', environment: 'environment', body: 'body' },
		ro: { rhythm: 'ritm', arousal: 'activare', environment: 'mediu', body: 'corp' }
	} as const;

	return labels[locale][pillar];
}

function durationLabel(locale: Locale, duration: Signals['duration']) {
	const labels = {
		en: {
			weeks: 'for the last couple of weeks',
			months: 'for a few months',
			half_year: 'for roughly six months to a year',
			year_plus: 'for more than a year',
			'': 'for a while'
		},
		ro: {
			weeks: 'de doar cateva saptamani',
			months: 'de cateva luni',
			half_year: 'de cam sase luni pana la un an',
			year_plus: 'de mai mult de un an',
			'': 'de ceva vreme'
		}
	} as const;

	return labels[locale][duration as keyof (typeof labels)[typeof locale]] ?? labels[locale][''];
}

function evidencePhrases(locale: Locale, signals: Signals) {
	const phrases: string[] = [];
	if (signals.scheduleShiftMinutes >= 90 || signals.scheduleRegularity === 'chaotic') phrases.push(locale === 'ro' ? 'programul tau se muta prea mult' : 'your schedule shifts too much');
	if (signals.morningLight === 'low') phrases.push(locale === 'ro' ? 'dimineata nu primeste suficienta lumina reala' : 'morning is not giving your system enough real light');
	if (signals.eveningHabits.some((item) => ['phone', 'work', 'stimulating'].includes(item))) phrases.push(locale === 'ro' ? 'seara ramane prea stimulanta' : 'evenings stay too stimulating');
	if (signals.roomFactors.some((item) => ['noise', 'light', 'temperature', 'partner', 'pets'].includes(item))) phrases.push(locale === 'ro' ? 'camera rupe somnul in mod repetat' : 'the room keeps breaking the night apart');
	if (signals.bodySignals.some((item) => ['snore', 'gasp', 'drymouth', 'reflux', 'pain', 'legs', 'heat', 'urinate', 'surge'].includes(item))) phrases.push(locale === 'ro' ? 'corpul trimite semnale reale in timpul noptii' : 'the body is sending real signals during the night');
	if (signals.mindPatterns.some((item) => ['racing', 'replay', 'dread', 'elsewhere', 'clock', 'avoidance', 'body_alert'].includes(item)) || signals.safety === 'guarded') {
		phrases.push(locale === 'ro' ? 'sistemul ramane prea activ la culcare' : 'the system stays too activated at bedtime');
	}
	if (signals.lifeChanges.some((item) => item !== 'none')) {
		phrases.push(locale === 'ro' ? 'somnul s-a schimbat pe fundal de presiune umana reala' : 'sleep shifted on the background of real life pressure');
	}
	if (signals.bodyContext.some((item) => item !== 'none') || ['peri_menopause', 'post_menopause', 'pregnant_postpartum'].includes(signals.reproductiveStage)) {
		phrases.push(locale === 'ro' ? 'biologia nu este neutra in cazul tau' : 'biology is not neutral in your case');
	}
	if (signals.menopauseShift === 'clear') {
		phrases.push(locale === 'ro' ? 'schimbarea somnului s-a suprapus clar cu tranzitia hormonala' : 'the sleep shift lined up clearly with the hormonal transition');
	}
	return phrases.slice(0, 3);
}

function recommendationText(locale: Locale, id: RecommendationId, profile: SleepProfile, signals: Signals) {
	const map = {
			en: {
				sleep_study:
				`I would settle the breathing question early. Snoring, gasping, dry mouth, blocked nasal breathing, and heavy next-day sleepiness are not background noise. If the airway is part of the problem, the rest of the plan helps, but only up to a point.`,
			neurology_followup:
				`The dream-enactment signal deserves proper follow-up. Talking, shouting, kicking, or physically acting out dreams is specific enough that I would not leave it in the vague category of bad sleep. It is worth bringing to a sleep specialist or neurologist directly.`,
			rls_workup:
				`The leg restlessness pattern is strong enough that I would treat it like a proper clue, not an odd side issue. If stillness makes the legs unbearable and movement helps, this stops being generic sleep hygiene. Iron status and medication review move much closer to the center of the picture.`,
			wake_anchor:
				`I would lock one wake time first and protect it even after rough nights. Not a heroic wake time. Just one you can live with. Then get real outdoor light in the first hour after waking. It is still one of the cleanest ways to tell the body, plainly, that the day has started.`,
			screen_runway:
				`I would create a proper evening runway: 60 to 90 minutes with no work, no endless scrolling, and nothing that keeps the system lit up. This is not a purity rule. It is just a way of keeping the whole day from climbing into bed with you.`,
			stimulus_control:
				`If bed has started to mean effort, waiting, or sleep math, I would work directly on that association. Go to bed when sleepiness is real, not just when the clock says so. If you lie there long enough to start pushing, get up, keep the light low, do something boring, and come back only when drowsiness returns.`,
			room_reset:
				`I would make the room boring for the brain: darker, quieter, cooler, and less interrupted. This is also the moment to get practical about comfort: a pillow that is actually supporting you, bedding that runs cooler, a mattress that is not fighting your body, blackout curtains or a sleep mask, and earplugs or steady background sound if noise is part of the story.`,
			digestion_timing:
				`Because digestion or overnight metabolic swings look relevant here, I would quiet the second half of the night: earlier dinner, lighter dinner, and less alcohol close to bed. The goal is not a perfect diet. The goal is a quieter night.`,
			pain_or_bladder_review:
				`If pain, body discomfort, or bathroom trips are repeatedly waking you, I would get concrete about those mechanisms instead of hoping broad sleep advice will cover them. This is where positioning, pain control, fluid timing, or targeted follow-up start to matter.`,
			hormonal_review:
				`Hormones deserve a more direct place in the interpretation than they usually get. If this is happening around perimenopause, menopause, pregnancy, or postpartum, the point is not to blame everything on hormones. It is to stop acting as if they are irrelevant when they can clearly change temperature control, sleep continuity, and early-morning waking.${signals.menopauseShift === 'clear' ? ' In your case, the timing makes that connection pretty hard to shrug off.' : ''}`,
			life_load_reset:
				`The life context matters here. If this sleep change arrived around grief, divorce, caregiving, burnout, retirement, or financial strain, I would not treat that as scenery. It changes what the nervous system thinks is going on. Part of the work is naming that load honestly and taking pressure off where you realistically can.`,
			nervous_system_offload:
				`For the activation piece, I would keep the wind-down physical and repeatable: low light, slower breathing, unclenching the jaw and belly, and one small sequence your body can learn as the end of the day. A tense system usually responds better to repetition than to cleverness.`,
			gentle_supports:
				`Only after the base starts holding, I would consider mild supports rather than aggressive ones. Magnesium glycinate is often a reasonable first option, especially if muscle tension or that wired feeling is part of the picture. I would also think in terms of quiet upgrades rather than dramatic hacks: better pillows, a mattress topper before a full mattress replacement, cooler bedding when heat is part of the story, and small routines you can actually keep.`,
			daytime_sleepiness_protection:
				`The daytime sleepiness is strong enough that I would respect it, not normalize it. If you are feeling close to nodding off during the day, protect driving and other high-attention tasks until the main mechanism is clearer.`
		},
		ro: {
			sleep_study:
				`As lamuri devreme partea de respiratie. Sforaitul, gafaitul, gura uscata, respiratia nazala blocata si somnolenta mare a doua zi nu sunt detalii mici. Daca calea aeriana face parte din problema, restul planului te duce doar o parte din drum pana nu este clarificata fundatia.`,
			neurology_followup:
				`Semnalul de punere in act a viselor merita urmarire reala. Vorbitul, strigatul, lovitul sau agitarea fizica in timpul viselor sunt suficient de specifice incat nu le-as lasa in categoria vaga de "somn prost". Merita discutat direct cu un specialist in somn sau cu un neurolog.`,
			rls_workup:
				`Tiparul de picioare nelinistite este destul de puternic incat l-as trata ca pe un indiciu real, nu ca pe un detaliu ciudat. Daca statul nemiscat face picioarele greu de suportat si miscarea ajuta, nu mai vorbim despre simpla igiena a somnului. Statusul fierului si revizuirea medicatiei ajung mult mai aproape de centru.`,
			wake_anchor:
				`As fixa mai intai o singura ora de trezire si as proteja-o chiar si dupa nopti slabe. Nu o ora eroica. Doar una pe care chiar o poti duce. Apoi as cauta lumina naturala reala in prima ora dupa trezire. Ramane una dintre cele mai simple cai de a spune corpului ca ziua a inceput de-a binelea.`,
			screen_runway:
				`As crea o pista de aterizare reala seara: 60 pana la 90 de minute fara munca, fara scroll fara capat si fara continut care tine sistemul aprins. Nu ca regula morala. Pur si simplu ca sa nu mai torni toata ziua, intacta, in pat.`,
			stimulus_control:
				`Daca patul a ajuns sa insemne efort, asteptare sau calcule despre somn, as lucra direct la asocierea asta. Intra in pat cand somnolenta este reala, nu doar cand spune ceasul. Daca stai treaz destul incat sa incepi sa impingi somnul, ridica-te, tine lumina joasa, fa ceva plictisitor si intoarce-te doar cand revine somnolenta.`,
			room_reset:
				`As face camera plictisitoare pentru creier: mai intunecata, mai linistita, mai racoroasa si cu mai putine intreruperi. Aici merita si putin pragmatism simplu: o perna care chiar sustine, lenjerie mai potrivita termic, o saltea sau un topper care nu te lupta toata noaptea, draperii blackout sau masca, dopuri sau un zgomot de fundal constant daca zgomotul este parte din poveste.`,
			digestion_timing:
				`Pentru ca digestia sau oscilatiile metabolice par sa faca parte din poveste, as linisti a doua jumatate a noptii: cina mai devreme, cina mai usoara si mai putin alcool aproape de culcare. Scopul nu este dieta perfecta. Scopul este o noapte mai tacuta.`,
			pain_or_bladder_review:
				`Daca durerea, disconfortul fizic sau drumurile la baie te trezesc repetat, as trata acele mecanisme direct in loc sa sper ca sfaturile generale de somn vor acoperi totul. Aici incep sa conteze pozitia, controlul durerii, timingul lichidelor sau o evaluare mai tintita.`,
			hormonal_review:
				`Hormonii merita un loc mai direct in interpretare decat primesc de obicei. Daca asta se intampla in jurul perimenopauzei, menopauzei, sarcinii sau postpartumului, ideea nu este sa pui totul pe seama hormonilor. Ideea este sa nu te prefaci ca sunt irelevanti cand pot schimba clar reglajul termic, continuitatea somnului si trezirea prea devreme.${signals.menopauseShift === 'clear' ? ' La tine, chiar momentul in care s-a schimbat somnul face legatura destul de greu de ocolit.' : ''}`,
			life_load_reset:
				`Contextul de viata conteaza aici. Daca schimbarea de somn a aparut pe fundal de doliu, divort, caregiving, burnout, pensionare sau presiune financiara, nu as trata asta ca pe decor. Schimba ce crede sistemul nervos ca traieste. O parte din munca este sa numesti limpede povara asta si sa scoti unde poti presiunea inutila.`,
			nervous_system_offload:
				`Pentru partea de activare, as pastra rutina de seara fizica si repetabila: lumina joasa, respiratie putin mai lenta, relaxarea maxilarului si a abdomenului si o secventa mica pe care corpul sa o invete drept finalul zilei. Un sistem tensionat raspunde de obicei mai bine la repetitie decat la idei bune.`,
			gentle_supports:
				`Abia dupa ce baza incepe sa tina, m-as uita la suporturi blande, nu la lucruri agresive. Magneziul glicinat este adesea o prima optiune rezonabila, mai ales daca exista tensiune musculara sau senzatia aceea de obosit-dar-activat. M-as gandi si la imbunatatiri linistite, nu la hack-uri dramatice: perne mai bune, un topper inainte sa schimbi toata salteaua, lenjerie mai potrivita cand caldura este parte din poveste si rutine mici pe care chiar le poti tine.`,
			daytime_sleepiness_protection:
				`Somnolenta din timpul zilei este suficient de puternica incat as trata-o cu respect, nu ca pe ceva normal. Daca te apropii de a adormi peste zi, protejeaza condusul si sarcinile care cer atentie sustinuta pana devine mai clar mecanismul principal.`
		}
	} as const;

	const base = map[locale][id];
	if (id === 'wake_anchor' && profile.primaryPattern.id === 'rhythm_misalignment' && signals.scheduleShiftMinutes >= 180) {
		return `${base} ${locale === 'ro' ? 'La tine, diferenta dintre zilele de lucru si cele libere este suficient de mare incat corpul traieste un fel de mini jet lag repetat.' : 'In your case, the gap between workdays and freer days is large enough that the body is living through a small repeated jet lag.'}`;
	}
	return base;
}

function whereYouAre(locale: Locale, profile: SleepProfile, signals: Signals) {
	const duration = durationLabel(locale, signals.duration);
	const pattern = patternLabel(locale, profile.primaryPattern.id);
	const complaintParagraph = {
			en: {
				sleep_onset: `The most obvious issue is the entry into sleep. This reads less like "not tired" and more like a system that does not step down properly at the end of the day.`,
			sleep_maintenance: `The most obvious issue is continuity. Sleep starts, but it does not hold together well enough to feel dependable.`,
			early_waking: `The most obvious issue is that the night seems to hand over to morning too early. Once you wake, the body looks too ready to stay awake.`,
			unrefreshing_sleep: `The most obvious issue is the gap between sleep and recovery. Time in bed is happening, but the night is not paying you back properly.`,
			rhythm_instability: `The most obvious issue is timing. Your clock, your schedule, and your evening signals are not lining up cleanly enough to make sleep feel steady.`,
			daytime_sleepiness: `The most obvious issue is the daytime cost. The level of heaviness the next day suggests this is not just frustrating sleep. It is sleep that has stopped restoring you well.`
		},
		ro: {
			sleep_onset: `Problema cea mai evidenta este intrarea in somn. Asta arata mai putin ca "nu esti obosit" si mai mult ca un sistem care nu coboara bine din turatie la finalul zilei.`,
			sleep_maintenance: `Problema cea mai evidenta este continuitatea. Somnul incepe, dar nu se tine suficient de bine incat sa para de incredere.`,
			early_waking: `Problema cea mai evidenta este ca noaptea pare sa predea stafeta diminetii prea devreme. Odata ce te trezesti, corpul pare prea dispus sa ramana treaz.`,
			unrefreshing_sleep: `Problema cea mai evidenta este distanta dintre somn si refacere. Timp in pat exista, dar noaptea nu te plateste inapoi cum trebuie.`,
			rhythm_instability: `Problema cea mai evidenta este timingul. Ceasul biologic, programul si semnalele din seara nu se aliniaza suficient de curat incat somnul sa para stabil.`,
			daytime_sleepiness: `Problema cea mai evidenta este costul din timpul zilei. Nivelul de greutate de a doua zi sugereaza ca nu vorbim doar despre somn enervant, ci despre somn care nu te mai reface bine.`
		}
	} as const;

	const patternParagraph = locale === 'ro'
		? `Daca ar fi sa aleg un model de lucru, cel mai potrivit mi se pare ${pattern.toLowerCase()}. Nu ca eticheta. Mai degraba ca mod de a pune lucrurile intr-o ordine care are sens.`
		: `If I had to choose a working model, the cleanest fit is ${pattern.toLowerCase()}. Not as a label. More as a way of putting the pieces in an order that makes sense.`;

	const chronicityParagraph = locale === 'ro'
		? `Faptul ca asta se intampla ${duration} si apasa deja peste ziua urmatoare imi spune ca problema a trecut de faza de incident. Corpul a inceput sa invete acest tipar, iar de aici vine senzatia ca noaptea se repeta singura.`
		: `The fact that this has been happening ${duration} and is already pressing into the next day tells me this is past the level of a bad patch. The body has started to learn the pattern, which is why the night can begin to feel self-repeating.`;

	const biologyParagraph = profile.activeModifiers.some((item) => item.id === 'hormonal_transition') || signals.bodyContext.some((item) => ['central_weight', 'high_bp', 'diabetes', 'thyroid', 'low_iron'].includes(item))
		? locale === 'ro'
			? signals.menopauseShift === 'clear'
				? `Mai este un lucru important: biologia nu pare neutra aici, iar legatura cu tranzitia menopauzala pare destul de directa. Asta schimba interpretarea. Nu as citi cazul ca pe o simpla problema de stres sau de rutina de seara.`
				: `Mai este un lucru important: biologia nu pare neutra aici. Fie hormonii, fie contextul corporal, fie ambele schimba felul in care citesc cazul. Asta inseamna ca nu as reduce raspunsul doar la obiceiuri si disciplina.`
			: signals.menopauseShift === 'clear'
				? `There is another important point: biology does not look neutral here, and the link to the menopausal transition looks fairly direct. That changes the interpretation. I would not read this as a simple stress problem or a bedtime-routine problem.`
				: `There is another important point: biology does not look neutral here. Hormones, body context, or both are changing how I read the case. That means I would not reduce the answer to habits and discipline alone.`
		: null;

	const notesParagraph = profile.notesExcerpt
		? locale === 'ro'
			? `Si detaliul pe care l-ai adaugat - "${profile.notesExcerpt}" - se potriveste cu imaginea de ansamblu. Nu suna ca o informatie separata. Suna ca inca o dovada ca acelasi mecanism se repeta.`
			: `The extra detail you added - "${profile.notesExcerpt}" - also fits the overall picture. It does not read like a separate issue. It reads like more evidence of the same mechanism repeating.`
		: null;

	return joinParagraphs([complaintParagraph[locale][profile.complaint], patternParagraph, chronicityParagraph, biologyParagraph, notesParagraph]);
}

function feedingLoop(locale: Locale, profile: SleepProfile, signals: Signals) {
	const topPillars = profile.dominantPillars.slice(0, 2).map((pillar) => pillarLabel(locale, pillar.id));
	const topPillarSentence = locale === 'ro'
		? `Ce tine tiparul in viata pare sa vina in primul rand din ${joinList(topPillars, locale)}.`
		: `What seems to be keeping the pattern alive comes mainly from ${joinList(topPillars, locale)}.`;

	const evidence = evidencePhrases(locale, signals);
	const evidenceSentence = evidence.length > 0
		? locale === 'ro'
			? `Concret, vad ca ${joinList(evidence, locale)}.`
			: `More concretely, I see that ${joinList(evidence, locale)}.`
		: null;

	const behaviorSentence = signals.eveningHabits.some((item) => item !== 'none') || signals.scheduleShiftMinutes >= 60 || signals.morningLight !== 'strong'
		? locale === 'ro'
			? `Si vreau sa fac loc clar partii de comportament, pentru ca aici ai de obicei cea mai multa influenta directa. Nu spun asta ca sa dau vina pe rutina. Spun asta pentru ca lumina de dimineata, ora de trezire, ecranele, cafeaua tarzie si felul in care se termina seara pot tine problema in viata sau o pot slabi.`
			: `I also want to give the behavioral side its proper weight, because this is usually where you have the most direct leverage. I do not mean that as blame. I mean that morning light, wake time, screens, late caffeine, and the shape of the evening can keep the problem alive or start loosening it.`
		: null;

	const modifierSentence = profile.activeModifiers.length > 0
		? locale === 'ro'
			? {
				breathing_risk: `Mai exista si o nuanta importanta de respiratie. Daca fluxul de aer este compromis noaptea, restul somnului se fragmenteaza in jurul acelui lucru.`,
				restless_legs_pattern: `Mai exista si o piesa de disconfort motor. Cand corpul nu tolereaza bine nemiscarea, somnul este impins repetat inapoi la suprafata.`,
				reflux_or_metabolic_instability: `Mai exista si o piesa digestiva sau metabolica. Asta inseamna ca a doua jumatate a noptii nu este atat de linistita fiziologic pe cat ar trebui sa fie.`,
				pain_fragmentation: `Mai exista si o piesa mecanica. Durerea sau drumurile la baie nu cer multa intensitate ca sa rupa somnul; este suficienta repetitia.`,
				thermal_or_hormonal_disruption: `Mai exista si o piesa termica. Daca organismul oscileaza cu caldura, somnul adanc pierde teren.`,
				conditioned_bed_association: `Mai exista si o piesa de conditionare. Cand patul ajunge sa insemne efort sau anticipare, insomnia incepe sa se mentina singura.`
				,
				hormonal_transition: `Mai exista si o piesa hormonala. Cand somnul se schimba pe fundal de perimenopauza, menopauza, sarcina sau postpartum, interpretarea trebuie mutata putin: continuitatea somnului si reglajul termic devin mai importante decat par la prima vedere.`,
				life_transition_load: `Mai exista si o piesa de context uman. Cand problema a inceput pe fundal de doliu, divort, caregiving, burnout sau pensionare, sistemul nervos nu raspunde doar la obiceiuri, ci si la schimbarea de teren din viata.`
			}[profile.activeModifiers[0].id]
			: {
				breathing_risk: `There is also a meaningful breathing layer here. If airflow is getting compromised at night, the rest of sleep fragments around that fact.`,
				restless_legs_pattern: `There is also a motor-restlessness layer. When the body does not tolerate stillness well, sleep keeps getting pushed back toward the surface.`,
				reflux_or_metabolic_instability: `There is also a digestion or metabolic layer here. That means the second half of the night is physiologically noisier than it should be.`,
				pain_fragmentation: `There is also a mechanical layer. Pain or bathroom trips do not need to be dramatic to keep damaging sleep; repetition is enough.`,
				thermal_or_hormonal_disruption: `There is also a thermal layer. If the body keeps surging hot, deep sleep loses ground.`,
				conditioned_bed_association: `There is also a conditioning layer. Once bed starts to mean effort or anticipation, insomnia begins to maintain itself.`,
				hormonal_transition: `There is also a hormonal layer. When sleep changes on the background of perimenopause, menopause, pregnancy, or postpartum, the interpretation has to shift a little: sleep continuity and temperature regulation start to matter more than they first appear to.`,
				life_transition_load: `There is also a human-context layer. When the sleep change began on the background of grief, divorce, caregiving, burnout, or retirement, the nervous system is responding not only to habits but to a real shift in life terrain.`
			}[profile.activeModifiers[0].id]
		: null;

	const bridge = locale === 'ro'
		? `Partea grea este ca lucrurile astea nu se aduna frumos. Se hranesc una pe alta. Un ritm slab face seara mai usor de scos din curs. Un corp zgomotos face mintea mai vigilenta. O schimbare de viata sau una hormonala poate lua o noapte deja fragila si o poate rupe si mai usor.`
		: `The hard part is that these pieces do not line up neatly. They feed one another. A weak rhythm makes evenings easier to knock off course. A noisy body makes the mind more watchful. A life shift or hormonal shift can take an already fragile night and make it even easier to break.`;

	return joinParagraphs([topPillarSentence, evidenceSentence, behaviorSentence, modifierSentence, bridge]);
}

function suggestions(locale: Locale, plan: RecommendationPlan, profile: SleepProfile, signals: Signals) {
	const headings = PHASE_HEADINGS[locale];
	const intro = locale === 'ro'
		? `As merge pe un plan bland si realist. Nu multe lucruri deodata. Intai miscarile care ajuta destul de mult si cer un efort pe care chiar il poti duce.`
		: `I would make this plan gentle and realistic. Not many things at once. First the moves that help enough and ask for an effort you can actually sustain.`;

	const urgentParagraphs = plan.urgent.map((id) => recommendationText(locale, id, profile, signals));
	const phase1Paragraphs = plan.phase1.map((id) => recommendationText(locale, id, profile, signals));
	const phase2Paragraphs = plan.phase2.map((id) => recommendationText(locale, id, profile, signals));
	const phase3Paragraphs = plan.phase3.map((id) => recommendationText(locale, id, profile, signals));

	return joinParagraphs([
		intro,
		...urgentParagraphs,
		headings.one,
		...phase1Paragraphs,
		headings.two,
		...phase2Paragraphs,
		headings.three,
		...phase3Paragraphs
	]);
}

function honestVersion(locale: Locale, profile: SleepProfile) {
	const first = {
		en: {
			conditioned_arousal: `The awkward part is that the first week can feel a bit raw. Once you stop flooding the evening with stimulation and stop fighting with bed, you meet the activation more directly. Not fun. Still useful.`,
			fragmented_sleep: `The awkward part is that broken sleep usually improves in pieces. The first win is often less damage, not some lovely overnight reset.`,
			early_activation: `The awkward part is that early-morning activation can be stubborn. Once the body has learned that rhythm, it rarely gives it up in one neat move.`,
			rhythm_misalignment: `The awkward part is that rhythm work is not exciting. It is repetitive. But that is exactly why it works when it works.`,
			body_driven_disruption: `The awkward part is that body-driven sleep trouble can make you feel as if you are failing at basics, when the basics may never have been the real problem to begin with.`
		},
		ro: {
			conditioned_arousal: `Partea incomoda este ca prima saptamana se poate simti un pic cruda. Cand nu mai umpli seara cu stimulare si nu te mai lupti cu patul, vezi activarea mai direct. Nu e placut. Tot util ramane.`,
			fragmented_sleep: `Partea incomoda este ca somnul rupt se imbunatateste adesea in bucati. Primul castig este de obicei mai putina paguba, nu vreo resetare eleganta peste noapte.`,
			early_activation: `Partea incomoda este ca activarea prea devreme dimineata poate fi incapatanata. Odata ce corpul a invatat ritmul asta, rareori renunta printr-o singura miscare curata.`,
			rhythm_misalignment: `Partea incomoda este ca munca pe ritm nu este spectaculoasa. Este repetitiva. Tocmai de aceea functioneaza cand functioneaza.`,
			body_driven_disruption: `Partea incomoda este ca problemele de somn conduse de corp te pot face sa simti ca esuezi la lucrurile de baza, cand de fapt lucrurile de baza poate nu au fost niciodata problema reala.`
		}
	} as const;

	const second = profile.chronicity === 'longstanding'
		? locale === 'ro'
			? `Pentru ca problema este deja veche, eu nu as judeca progresul dupa una sau doua nopti. M-as uita la fereastra de doua saptamani: mai putina lupta, mai putina fragmentare, dimineti ceva mai suportabile. Acolo apare miscarea reala.`
			: `Because this is already an older problem, I would not judge progress by one or two nights. I would look at the two-week window instead: less struggle, less fragmentation, mornings that are slightly more livable. That is where the real movement shows up.`
		: locale === 'ro'
			? `Daca ordinea este buna, ar trebui sa vezi un prim semn de schimbare destul de repede. Nu perfectiune. Doar sentimentul ca noaptea nu te mai impinge chiar atat de tare inapoi.`
			: `If the order is right, you should see an early sign of movement fairly quickly. Not perfection. Just the feeling that the night is no longer pushing back quite so hard.`;

	const third = profile.activeRedFlags.length > 0
		? locale === 'ro'
			? `Si daca exista semnale de alarma, ele trebuie luate in serios exact pentru ca asta face problema mai rezolvabila, nu mai sperietoare. Cand fundatia este clarificata, restul planului incepe sa aiba mult mai mult sens.`
			: `And if red flags are present, taking them seriously is what makes the problem more solvable, not more frightening. Once the foundation is clarified, the rest of the plan starts making much more sense.`
		: locale === 'ro'
			? `As ramane loial fundatiei inainte de optimizare. Intai mecanismul mare. Apoi ajustari mai fine. Asta este genul de problema care devine mult mai usor de dus cand nu mai tragi in zece directii deodata.`
			: `I would stay loyal to foundation before optimization. First the large mechanism. Then the finer adjustments. This is the kind of problem that gets much easier to carry once you stop pulling in ten directions at once.`;

	return joinParagraphs([first[locale][profile.primaryPattern.id], second, third]);
}

export function buildNarrativeResult(locale: Locale, profile: SleepProfile, plan: RecommendationPlan, signals: Signals): SleepResult {
	const t = createTranslator(locale);
	const primaryPattern = patternLabel(locale, profile.primaryPattern.id);
	const secondaryPattern = profile.secondaryPattern ? patternLabel(locale, profile.secondaryPattern.id) : null;
	const topPillars = profile.dominantPillars.slice(0, 2).map((pillar) => pillarLabel(locale, pillar.id));
	const dek = secondaryPattern
		? locale === 'ro'
			? `Sub tiparul principal mai sta si ${secondaryPattern.toLowerCase()}, iar impreuna sunt hranite mai ales de ${joinList(topPillars, locale)}.`
			: `Under the main pattern there is also ${secondaryPattern.toLowerCase()}, and together they are being fed mostly by ${joinList(topPillars, locale)}.`
		: locale === 'ro'
			? `Cel mai puternic lucru din spatele lui pare sa fie ${joinList(topPillars, locale)}.`
			: `The strongest force behind it looks like ${joinList(topPillars, locale)}.`;

	return {
		headline: locale === 'ro' ? `As citi somnul tau in principal ca ${primaryPattern.toLowerCase()}.` : `I would read your sleep mainly as ${primaryPattern.toLowerCase()}.`,
		dek,
		sections: {
			whereYouAre: whereYouAre(locale, profile, signals),
			feedingLoop: feedingLoop(locale, profile, signals),
			suggestions: suggestions(locale, plan, profile, signals),
			honestVersion: honestVersion(locale, profile)
		},
		metadata: {
			primaryPattern,
			secondaryPattern,
			flags: profile.activeRedFlags.map((flag) => {
				const map = {
					possible_sleep_apnea: locale === 'ro' ? 'Posibila problema respiratorie in somn' : 'Possible sleep-disordered breathing',
					possible_rls: locale === 'ro' ? 'Posibil sindrom de picioare nelinistite' : 'Possible restless legs pattern',
					dream_enactment: locale === 'ro' ? 'Punere in act a viselor' : 'Dream enactment',
					marked_daytime_sleepiness: locale === 'ro' ? 'Somnolenta diurna marcata' : 'Marked daytime sleepiness'
				} as const;
				return map[flag.id];
			})
		}
	};
}
