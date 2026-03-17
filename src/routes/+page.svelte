<script lang="ts">
	import { MultiStepForm, createFormState, type FormCallbacks } from 'formcomp';
	import { createSleepResult } from '$lib/analysis';
	import { getFormConfig } from '$lib/form';
	import { createTranslator, type Locale } from '$lib/i18n';

	type Responses = Record<string, Record<string, unknown>>;
	type FormState = ReturnType<typeof createFormState>;
	type PageResult = {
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
		};
	};

	const locales: Locale[] = ['en', 'ro'];

	let locale = $state<Locale>('en');
	let showResult = $state(false);
	let completedResponses = $state<Responses | null>(null);
	let formVersion = $state(0);

	function buildFormState(currentLocale: Locale): FormState {
		return createFormState(getFormConfig(createTranslator(currentLocale)), { persist: false });
	}

	function cloneResponses(responses: Responses): Responses {
		return JSON.parse(JSON.stringify(responses)) as Responses;
	}

	function splitParagraphs(value: string) {
		return value.split(/\n\n+/).filter(Boolean);
	}

	let formState = $state.raw(buildFormState('en'));

	let t = $derived(createTranslator(locale));
	let config = $derived(getFormConfig(t));
	let result: PageResult | null = $derived(
		completedResponses ? (createSleepResult(completedResponses, locale) as unknown as PageResult) : null
	);
	let suggestionPhaseHeadings = $derived(
		locale === 'ro'
			? [
					'Primul strat: stabilizeaza baza',
					'Al doilea strat: scoate punctele de presiune',
					'Al treilea strat: abia dupa aceea'
				]
			: [
					'First layer: steady the floor',
					'Second layer: remove the pressure points',
					'Third layer: only after that'
				]
	);
	let secondaryPatternSentence = $derived(
		result?.metadata.secondaryPattern
			? locale === 'ro'
				? `In fundal se vede si ${result.metadata.secondaryPattern}.`
				: `A secondary thread here is ${result.metadata.secondaryPattern}.`
			: null
	);
	let formKey = $derived(`${locale}-${formVersion}`);
	let pageTitle = $derived(
		showResult ? `${t('meta.title')} · ${t('ui.answerTitle')}` : `${t('meta.title')} · ${t('meta.eyebrow')}`
	);
	let pageDescription = $derived(showResult ? t('meta.resultIntro') : t('meta.subtitle'));
	let sections = $derived(
		result
			? [
					{ id: 'where', title: t('ui.sectionWhere'), body: result.sections.whereYouAre },
					{ id: 'loop', title: t('ui.sectionLoop'), body: result.sections.feedingLoop },
					{ id: 'suggest', title: t('ui.sectionSuggest'), body: result.sections.suggestions },
					{ id: 'honest', title: t('ui.sectionHonest'), body: result.sections.honestVersion }
				]
			: []
	);

	const callbacks: FormCallbacks = {
		onFormComplete(responses) {
			completedResponses = cloneResponses(responses as Responses);
			showResult = true;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	};

	function setLocale(nextLocale: Locale) {
		locale = nextLocale;
	}

	function startOver() {
		showResult = false;
		completedResponses = null;
		formState = buildFormState(locale);
		formVersion += 1;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function editAnswers() {
		showResult = false;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	$effect(() => {
		document.documentElement.lang = locale;
	});
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={pageDescription} />
</svelte:head>

<main class="relative isolate min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
	<div class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle_at_top,_rgba(173,111,77,0.18),_transparent_48%)]"></div>
	<div class="pointer-events-none absolute right-0 top-24 -z-10 h-72 w-72 rounded-full bg-[rgba(25,51,71,0.08)] blur-3xl"></div>

	<div class="mx-auto flex max-w-6xl flex-col gap-6">
		<section class="relative overflow-hidden rounded-[2rem] border border-[color:var(--line)] bg-[color:rgba(251,248,242,0.82)] p-6 shadow-[0_30px_80px_rgba(25,51,71,0.12)] backdrop-blur sm:p-8">
			<div class="absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(173,111,77,0.55),transparent)]"></div>
			<div class="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
				<div class="max-w-3xl space-y-4">
					<p class="text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--copper)]">{t('meta.eyebrow')}</p>
					<div class="space-y-3">
						<h1 class="max-w-2xl text-4xl text-[color:var(--navy)] sm:text-5xl">{t('meta.title')}</h1>
						<p class="max-w-2xl text-base leading-7 text-[color:var(--muted)] sm:text-lg">{t('meta.subtitle')}</p>
					</div>
					<p class="max-w-2xl text-sm leading-6 text-[color:var(--ink)]/88">{showResult ? t('meta.resultIntro') : t('meta.formIntro')}</p>
					<p class="text-sm leading-6 text-[color:var(--muted)]">{t('meta.microcopy')}</p>
				</div>

				<div class="flex w-full max-w-xs flex-col gap-3 lg:items-end">
					<p class="text-sm font-medium text-[color:var(--navy)]">{t('meta.language')}</p>
					<div class="inline-flex rounded-full border border-[color:rgba(25,51,71,0.14)] bg-white/70 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_30px_rgba(25,51,71,0.08)]" role="group" aria-label={t('meta.language')}>
						{#each locales as option (option)}
							<button
								type="button"
								class={`rounded-full px-4 py-2 text-sm font-medium transition sm:px-5 ${
									locale === option
										? 'bg-[color:var(--navy)] text-white shadow-[0_10px_25px_rgba(25,51,71,0.24)]'
										: 'text-[color:var(--navy)] hover:bg-[rgba(25,51,71,0.06)]'
								}`}
								onclick={() => setLocale(option)}
								aria-pressed={locale === option}
							>
								{option === 'en' ? t('meta.english') : t('meta.romanian')}
							</button>
						{/each}
					</div>
				</div>
			</div>
		</section>

		{#if showResult && result}
			<section class="mx-auto w-full max-w-4xl" aria-label={t('ui.answerTitle')}>
				<article class="px-1 py-2 sm:px-2 lg:px-0">
					<div class="space-y-12">
						<header class="space-y-4 border-b border-[color:rgba(25,51,71,0.12)] pb-8">
							<p class="text-[0.7rem] font-medium uppercase tracking-[0.22em] text-[color:var(--muted)]">{t('ui.answerTitle')}</p>
							<div class="space-y-3">
								<h2 class="max-w-3xl text-3xl leading-tight text-[color:var(--navy)] sm:text-[2.35rem]">{result.headline}</h2>
								<p class="max-w-3xl text-base leading-8 text-[color:var(--muted)] sm:text-lg">{result.dek}</p>
							</div>
							<p class="text-sm leading-6 text-[color:var(--muted)]/90">{result.metadata.primaryPattern}</p>
							{#if secondaryPatternSentence}
								<p class="text-sm leading-6 text-[color:var(--muted)]">{secondaryPatternSentence}</p>
							{/if}
						</header>

						<div class="space-y-10">
							{#each sections as section (section.id)}
								<section class="space-y-5 border-t border-[color:rgba(25,51,71,0.1)] pt-10 first:border-t-0 first:pt-0">
									<h3 class="text-[1.45rem] leading-snug text-[color:var(--navy)] sm:text-2xl">{section.title}</h3>
									<div class="max-w-none space-y-5 text-[0.98rem] leading-8 text-[color:var(--ink)]/90 sm:text-[1.04rem]">
										{#each splitParagraphs(section.body) as paragraph, index (`${section.id}-${index}`)}
											{#if section.id === 'suggest' && suggestionPhaseHeadings.includes(paragraph)}
												<h4 class="pt-2 text-base font-semibold leading-7 text-[color:var(--navy)] sm:text-lg">{paragraph}</h4>
											{:else}
												<p>{paragraph}</p>
											{/if}
										{/each}
									</div>
								</section>
							{/each}
						</div>

						<footer class="border-t border-[color:rgba(25,51,71,0.12)] pt-6">
							<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
								<p class="text-sm leading-6 text-[color:var(--muted)]">{t('meta.microcopy')}</p>
								<div class="flex flex-col gap-3 sm:flex-row">
									<button
										type="button"
										class="inline-flex items-center justify-center rounded-md border border-[color:rgba(25,51,71,0.12)] px-4 py-2.5 text-sm font-medium text-[color:var(--navy)] transition hover:bg-[rgba(25,51,71,0.04)]"
										onclick={editAnswers}
									>
										{t('ui.editAnswers')}
									</button>
									<button
										type="button"
										class="inline-flex items-center justify-center rounded-md border border-[color:rgba(25,51,71,0.12)] px-4 py-2.5 text-sm font-medium text-[color:var(--navy)] transition hover:bg-[rgba(25,51,71,0.04)]"
										onclick={startOver}
									>
										{t('ui.startOver')}
									</button>
								</div>
							</div>
						</footer>
					</div>
				</article>
			</section>
		{:else}
			<section class="rounded-[2rem] border border-[color:var(--line)] bg-[color:rgba(251,248,242,0.84)] p-4 shadow-[0_24px_60px_rgba(25,51,71,0.1)] sm:p-6 lg:p-8">
				<div class="mb-6 rounded-[1.5rem] border border-[color:rgba(25,51,71,0.08)] bg-white/56 p-5 sm:p-6">
					<p class="text-sm leading-7 text-[color:var(--ink)]/90">{t('meta.formIntro')}</p>
				</div>

				<div id="sleep-form" tabindex="-1" class="outline-none">
					{#key formKey}
						<MultiStepForm config={config} translate={t} state={formState} {callbacks} />
					{/key}
				</div>
			</section>
		{/if}
	</div>
</main>
