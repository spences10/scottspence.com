<script lang="ts">
	import { BarChart } from 'layerchart';

	let {
		title,
		rows,
		max,
		unit = '',
		left = 140,
	}: {
		title: string;
		rows: { label: string; value: number; color: string }[];
		max: number;
		unit?: string;
		left?: number;
	} = $props();
	const data = $derived(
		rows.map((r) => ({
			...r,
			tick: r.label + ' · ' + r.value + unit,
		})),
	);
	let width = $state(300);
</script>

<div
	class="not-prose"
	bind:clientWidth={width}
	role="img"
	aria-label={title + ': ' + data.map((r) => r.tick).join(', ')}
>
	<p class="font-semibold">{title}</p>
	<BarChart
		ssr
		{width}
		height={data.length * 32 + 30}
		{data}
		x="value"
		y="tick"
		orientation="horizontal"
		yDomain={data.map((r) => r.tick)}
		xDomain={[0, max]}
		c="label"
		cDomain={data.map((r) => r.label)}
		cRange={data.map((r) => r.color)}
		padding={{ left, right: 17, top: 0, bottom: 24 }}
		props={{
			xAxis: {
				ticks: [0, max / 2, max],
				format: (v: number) => v + unit,
			},
		}}
	/>
</div>
