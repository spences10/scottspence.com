<script lang="ts">
	import SeriesBars from '../src/lib/components/charts/series-bars.svelte';
	type Key = 'anthropic' | 'openai';
	let {
		measures,
		periods,
		providers,
	}: {
		measures: string[];
		periods: {
			label: string;
			anthropic: number[];
			openai: number[];
		}[];
		providers: { key: Key; label: string; color: string }[];
	} = $props();
	const total = (key: 'anthropic' | 'openai') =>
		periods[0][key].map((_, i) =>
			periods.reduce((sum, p) => sum + p[key][i], 0),
		);
	const windows = $derived([
		{
			label: 'All recorded dates',
			anthropic: total('anthropic'),
			openai: total('openai'),
		},
		...periods,
	]);
	let index = $state(0);
	const period = $derived(windows[index]);
	const series = $derived(
		providers.filter((p) => period[p.key][0] > 0),
	);
	const rate = (counts: number[], i: number) =>
		counts[0]
			? +((100 * counts[i + 1]) / counts[0]).toFixed(2)
			: undefined;
	const data = $derived(
		measures.map((measure, i) => ({
			label: measure,
			anthropic: rate(period.anthropic, i),
			openai: rate(period.openai, i),
		})),
	);
</script>

<figure class="not-prose my-6">
	<figcaption class="mb-2 font-semibold">
		Share of my follow-ups to each provider
	</figcaption>
	<label class="flex flex-wrap items-center gap-2 text-sm">
		Recorded period
		<select
			class="select-bordered select max-w-full"
			bind:value={index}
		>
			{#each windows as window, i (window.label)}
				<option value={i}>{window.label}</option>
			{/each}
		</select>
	</label>
	<div class="mt-3 flex flex-wrap gap-x-4 text-sm" aria-live="polite">
		{#each providers as p (p.key)}
			<span class="inline-flex items-center gap-1">
				<span
					class="size-3 rounded-sm"
					style:background-color={p.color}
				></span
				>{p.label}:
				{period[p.key][0]
					? `${period[p.key][0].toLocaleString('en-GB')} replies`
					: 'no coverage'}
			</span>
		{/each}
	</div>
	<SeriesBars
		rows={data}
		{series}
		legend={false}
		max={4}
		ticks={[0, 1, 2, 3, 4]}
		suffix="%"
		left={174}
		height={288}
		description={`Tone in ${period.label}: percentage of replies for each provider. Exact values in the table below.`}
	/>
	<h3 class="mt-4 font-semibold">
		Counts and percentages for this period
	</h3>
	<table class="mt-2 w-full text-left text-sm">
		<thead>
			<tr>
				<th scope="col">Measure</th>
				{#each providers as p (p.key)}
					<th scope="col">{p.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each data as row, i (row.label)}
				<tr>
					<th scope="row">{row.label}</th>
					{#each providers as p (p.key)}
						<td>
							{row[p.key] == null
								? 'No coverage'
								: `${period[p.key][i + 1]} (${row[p.key]}%)`}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</figure>
