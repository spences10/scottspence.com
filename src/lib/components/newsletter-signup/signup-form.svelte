<script lang="ts">
	import { page } from '$app/state';
	import type { ActionResult } from '$app/forms';
	import { PUBLIC_TURNSTILE_SITE_KEY } from '$app/env/public';
	import { track_click } from '#lib/analytics/track-click.remote.js';
	import { get_subscriber_count } from '#lib/data/subscribers.remote.js';
	import { Turnstile } from 'svelte-turnstile';
	import { button_disabled } from './index';
	import { subscribe_to_newsletter } from './newsletter.remote';

	interface Props {
		email: string;
		handle_result: Function;
	}

	let { email = $bindable(), handle_result }: Props = $props();
	let turnstile_token = $state<string>('');
	let error_message = $state<string | null>(null);

	const subscriber_data = get_subscriber_count();

	async function handle_submit(e: SubmitEvent) {
		e.preventDefault();
		error_message = null;

		if (!turnstile_token) {
			error_message = 'Please complete the verification';
			return;
		}

		$button_disabled = true;

		try {
			track_click({
				event_name: 'newsletter signup click',
				path: page.url.pathname,
			});
			await subscribe_to_newsletter({ email, turnstile_token });

			const result: ActionResult = {
				type: 'success',
				status: 200,
				location: page.url.pathname,
				data: { message: 'Successfully subscribed to newsletter' },
			};
			handle_result(result);
			email = '';
		} catch (error: unknown) {
			const error_msg =
				error instanceof Error ? error.message : 'An error occurred';
			const result: ActionResult = {
				type: 'failure',
				status: 400,
				location: page.url.pathname,
				data: {
					error: error_msg,
					body:
						error_msg === 'Email already subscribed'
							? { code: 'email_already_exists' }
							: {},
				},
			};
			handle_result(result);
		}
	}
</script>

<div class="mx-auto max-w-7xl text-primary-content lg:px-8">
	<div
		class="rounded-box bg-primary px-4 py-10 lg:flex lg:items-center lg:p-14"
	>
		<!-- Content section -->
		<div class="text-lg lg:w-0 lg:flex-1">
			<h3 class="text-3xl font-extrabold tracking-tight">
				Sign up for the newsletter
			</h3>
			<p class="mt-4 max-w-3xl">
				Want to keep up to date with what I'm working on?
			</p>
			<p class="mt-1 max-w-3xl">
				{#await subscriber_data}
					Join other developers and sign up for the newsletter.
				{:then data}
					Join {data.newsletter_subscriber_count}
					other developers and sign up for the newsletter.
				{:catch}
					Join other developers and sign up for the newsletter.
				{/await}
			</p>
		</div>
		<!-- Form section - fixed margin -->
		<div class="mt-4 w-full lg:mt-0 lg:ml-8 lg:max-w-md lg:flex-1">
			<form onsubmit={handle_submit}>
				<fieldset>
					<label class="label-text sr-only" for="email">
						Your Email
					</label>
					<div
						class="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2"
					>
						<div class="form-control flex-1">
							<div class="validator-email validator w-full">
								<input
									class="input-bordered input w-full text-primary input-primary"
									id="email"
									aria-label="email"
									type="email"
									name="email"
									autocomplete="email"
									placeholder="ada@lovelace.com"
									required
									bind:value={email}
									disabled={$button_disabled}
								/>
							</div>
						</div>
						<input
							type="submit"
							class={
								$button_disabled
									? 'loading loading-spinner text-secondary'
									: 'btn btn-secondary'
							}
							value="sign me up!"
							disabled={$button_disabled || !turnstile_token}
						/>
					</div>
				</fieldset>
				<div class="mt-3 flex justify-center">
					<Turnstile
						size="flexible"
						theme="auto"
						siteKey={PUBLIC_TURNSTILE_SITE_KEY}
						on:turnstile-callback={(e) => {
							turnstile_token = e.detail.token;
						}}
					/>
				</div>
				{#if error_message}
					<div class="mt-2 alert alert-error">
						<span>{error_message}</span>
					</div>
				{/if}
			</form>
			<p class="mt-3 text-sm">
				I care about the protection of your data. Read the
				<a href="/privacy-policy" class="link">Privacy Policy</a>
				for more info.
			</p>
		</div>
	</div>
</div>
