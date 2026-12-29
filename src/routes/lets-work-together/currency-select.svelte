<script lang="ts">
	import { pricing_state } from '#lib/state/pricing-client.svelte.js';
</script>

<fieldset>
	<legend class="sr-only">Currency Selection</legend>
	<label for="selected_currency" class="label">
		<span class="text-base font-medium">Currency:</span>
	</label>
	<select
		id="selected_currency"
		bind:value={pricing_state.selected_currency}
		class="select w-full rounded-box text-sm select-sm"
	>
		<option class="text-base-content" value="GBP">GBP</option>
		{#each
			Object.keys(pricing_state.data.exchange_rates || {}) as currency
		}
			<option class="text-base-content" value={currency}>
				{currency}
			</option>
		{/each}
	</select>
</fieldset>
