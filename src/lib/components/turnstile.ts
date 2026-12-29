import { PUBLIC_TURNSTILE_SITE_KEY } from '$app/env/public';
import { mount, unmount } from 'svelte';
import { Turnstile, type Events } from 'svelte-turnstile';
import type { Attachment } from 'svelte/attachments';

// svelte-turnstile 0.11 dispatches component events, not callback props.
export function turnstile(
	on_token: (token: string) => void,
): Attachment {
	return (target) => {
		const widget = mount(Turnstile, {
			target,
			props: {
				siteKey: PUBLIC_TURNSTILE_SITE_KEY,
				size: 'flexible',
				theme: 'auto',
			},
			events: {
				callback: (event: CustomEvent<Events['callback']>) =>
					on_token(event.detail.token),
				expired: () => on_token(''),
				timeout: () => on_token(''),
				error: () => on_token(''),
			},
		});

		return () => void unmount(widget);
	};
}
