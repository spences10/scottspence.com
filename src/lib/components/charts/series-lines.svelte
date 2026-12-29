<script lang="ts">
	import { curveLinear } from 'd3-shape';
	import { LineChart } from 'layerchart';
	let {
		title,
		description,
		rows,
		series,
		xTicks,
		yTicks,
		yUnit = '',
	}: {
		title: string;
		description: string;
		rows: { x: number; [key: string]: number }[];
		series: {
			key: string;
			label: string;
			color: string;
			dash?: string;
		}[];
		xTicks: number[];
		yTicks: number[];
		yUnit?: string;
	} = $props();
	const lines = $derived(
		series.map((s) => ({
			...s,
			props: { 'stroke-dasharray': s.dash },
		})),
	);
	let width = $state(300);
</script>

<div
	class="not-prose"
	bind:clientWidth={width}
	role="img"
	aria-label={description}
>
	<p class="font-semibold">{title}</p>
	<div class="flex flex-wrap gap-4 text-sm">
		{#each series as s (s.key)}
			<span class="inline-flex items-center gap-1">
				<span
					class="w-5 border-t-2"
					style:border-color={s.color}
					style:border-top-style={s.dash ? 'dashed' : 'solid'}
				></span
				>{s.label}
			</span>
		{/each}
	</div>
	<LineChart
		ssr
		{width}
		height={175}
		data={rows}
		x="x"
		series={lines}
		xDomain={[Math.min(...xTicks), Math.max(...xTicks)]}
		yDomain={[Math.min(...yTicks), Math.max(...yTicks)]}
		padding={{ left: 42, right: 14, top: 12, bottom: 26 }}
		props={{
			spline: { curve: curveLinear },
			xAxis: { ticks: xTicks },
			yAxis: { ticks: yTicks, format: (v: number) => v + yUnit },
		}}
	/>
</div>
