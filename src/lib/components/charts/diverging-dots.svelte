<script lang="ts">
	import { scaleLinear } from 'd3-scale';
	import { Chart } from 'layerchart';

	let {
		title,
		description,
		headings,
		groups,
	}: {
		title: string;
		description: string;
		headings: [string, string, string];
		groups: {
			label: string;
			rows: {
				label: string;
				left: number;
				right: number;
				color: string;
			}[];
		}[];
	} = $props();
	const rows = $derived.by(() => {
		let y = 28;
		return groups.flatMap((group) => {
			y += 26;
			return group.rows.map((row, i) => {
				const item = {
					...row,
					y,
					group: group.label,
					first: i === 0,
					groupHeight: group.rows.length * 24,
				};
				y += 24;
				return item;
			});
		});
	});
	const limit = $derived(
		Math.max(1, ...rows.flatMap((r) => [r.left, r.right])),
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
	<Chart
		axis={false}
		grid={false}
		rule={false}
		ssr
		{width}
		height={(rows.at(-1)?.y ?? 28) + 30}
		data={rows}
		xScale={scaleLinear()}
		xDomain={[-limit, limit]}
		padding={{ left: 78, right: 22 }}
	>
		{#snippet marks({ context })}
			{const x = $derived(context.xScale)}
			<g fill="currentColor" font-size="12">
				<text x={x((-limit * 2) / 3)} y="15" text-anchor="middle">
					{headings[0]}
				</text>
				<text x={x(0)} y="15" text-anchor="middle">
					{headings[1]}
				</text>
				<text x={x((limit * 2) / 3)} y="15" text-anchor="middle">
					{headings[2]}
				</text>
				{#each rows as row (JSON.stringify([row.group, row.label]))}
					{const y = $derived(row.y)}
					{#if row.first}
						<text x="-74" y={y - 16} font-weight="bold">
							{row.group}
						</text>
						<line
							x1={x(0)}
							x2={x(0)}
							y1={y - 8}
							y2={y + row.groupHeight - 16}
							stroke="currentColor"
							stroke-dasharray="2 3"
						/>
					{/if}
					<text x="-74" y={y + 4}>{row.label}</text>
					{#each
						Array.from(
							{ length: row.left },
							(_, n) => -n - 1,
						) as n (n)
					}
						<circle
							cx={x(n)}
							cy={y}
							r={Math.min(5, context.width / (6 * limit))}
							fill={row.color}
						/>
					{/each}
					{#each
						Array.from(
							{ length: row.right },
							(_, n) => n + 1,
						) as n (n)
					}
						<circle
							cx={x(n)}
							cy={y}
							r={Math.min(5, context.width / (6 * limit))}
							fill={row.color}
						/>
					{/each}
					<text x={x(-row.left) - 8} y={y + 4} text-anchor="end">
						{row.left}
					</text>
					<text x={x(row.right) + 8} y={y + 4}>{row.right}</text>
				{/each}
			</g>
		{/snippet}
	</Chart>
</div>
