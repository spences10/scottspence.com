<script lang="ts">
	import { BarChart } from 'layerchart';

	let {
		rows,
		series,
		description,
		title,
		note,
		layout = 'group',
		legend = true,
		max = null,
		ticks = 4,
		suffix = '',
		tooltipDecimals,
		left = 90,
		height = rows.length * 30 + 32,
	}: {
		rows: {
			label: string;
			[key: string]: string | number | undefined;
		}[];
		series: readonly { key: string; label: string; color: string }[];
		description: string;
		title?: string;
		note?: string;
		layout?: 'group' | 'stack';
		legend?: boolean;
		max?: number | null;
		ticks?: number | number[];
		suffix?: string;
		tooltipDecimals?: number;
		left?: number;
		height?: number;
	} = $props();
	let width = $state(300);
</script>

<div class="not-prose" bind:clientWidth={width}>
	{#if title}<p class="font-semibold">{title}</p>{/if}
	{#if note}<p class="text-sm">{note}</p>{/if}
	{#if legend}
		<div class="mt-2 flex flex-wrap gap-4 text-sm">
			{#each series as s (s.key)}
				<span class="inline-flex items-center gap-1">
					<span
						class="size-3 rounded-sm"
						style:background-color={s.color}
					></span
					>{s.label}
				</span>
			{/each}
		</div>
	{/if}
	<div role="img" aria-label={description}>
		<BarChart
			ssr
			{width}
			{height}
			data={rows}
			y="label"
			orientation="horizontal"
			series={[...series]}
			seriesLayout={layout}
			xDomain={[0, max]}
			yDomain={rows.map((r) => r.label)}
			padding={{ left, right: 18, top: 5, bottom: 26 }}
			props={{
				xAxis: { ticks, format: (v: number) => v + suffix },
				yAxis: { ticks: rows.map((r) => r.label), tickLength: 8 },
				tooltip: {
					hideTotal: true,
					item: {
						format: (v: number) =>
							(tooltipDecimals === undefined
								? v
								: v.toFixed(tooltipDecimals)) + suffix,
					},
				},
			}}
		/>
	</div>
</div>
