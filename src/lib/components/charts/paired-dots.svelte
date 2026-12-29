<script lang="ts">
	import { scaleLinear } from 'd3-scale';
	import { Chart } from 'layerchart';

	let {
		title,
		rows,
		first,
		second,
		unit,
		max,
		decimals = 2,
	}: {
		title: string;
		rows: { label: string; a: number; b: number }[];
		first: string;
		second: string;
		unit: string;
		max: number;
		decimals?: number;
	} = $props();
	const height = $derived(32 + 62 * rows.length);
	let width = $state(300);
</script>

<div
	class="not-prose"
	bind:clientWidth={width}
	role="img"
	aria-label={
		title +
		' ' +
		unit +
		'. ' +
		rows
			.map(
				(r) =>
					r.label +
					': ' +
					first +
					' ' +
					r.a +
					', ' +
					second +
					' ' +
					r.b,
			)
			.join('; ')
	}
>
	<p class="font-semibold">{title}</p>
	<p class="text-sm">● {first} · ◆ {second} · {unit}</p>
	<Chart
		axis={false}
		grid={false}
		rule={false}
		ssr
		{width}
		{height}
		data={rows}
		xScale={scaleLinear()}
		xDomain={[0, max]}
		padding={{ left: 18, right: 18 }}
	>
		{#snippet marks({ context })}
			{const x = $derived(context.xScale)}
			<g fill="currentColor" font-size="12">
				{#each rows as row, i (row.label)}
					{const y = $derived(33 + i * 62)}
					<text x="0" y={y - 14}>{row.label}</text>
					<line
						x1={x(0)}
						x2={x(max)}
						y1={y}
						y2={y}
						stroke="currentColor"
						opacity="0.2"
					/>
					<line
						x1={x(row.b)}
						x2={x(row.a)}
						y1={y}
						y2={y}
						stroke="currentColor"
					/>
					<circle
						cx={x(row.a)}
						cy={y}
						r="5"
						fill="var(--color-primary)"
					/>
					<rect
						x={x(row.b) - 4}
						y={y - 4}
						width="8"
						height="8"
						transform={`rotate(45 ${x(row.b)} ${y})`}
						fill="var(--color-secondary)"
					/>
					<text x={x(row.a)} y={y + 20} text-anchor="middle">
						{row.a.toFixed(decimals)}
					</text>
					<text x={x(row.b)} y={y + 20} text-anchor="middle">
						{row.b.toFixed(decimals)}
					</text>
				{/each}
				<text x={x(0)} y={height - 12}>0</text>
				<text x={x(max)} y={height - 12} text-anchor="end">
					{max} {unit}
				</text>
			</g>
		{/snippet}
	</Chart>
</div>
