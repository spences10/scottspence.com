import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ContactForm from './contact-form/contact-form-fields.svelte';
import SignupForm from './newsletter-signup/signup-form.svelte';

vi.mock('#lib/data/subscribers.remote.js', () => ({
	get_subscriber_count: () => ({ current: undefined }),
}));

afterEach(() => {
	vi.unstubAllGlobals();
});

it.each(['contact', 'newsletter'])(
	'enables the %s form when Turnstile delivers a token',
	async (form) => {
		// Keep the real Svelte component and replace only Cloudflare's API.
		const render_widget = vi.fn().mockReturnValue('widget');
		const remove = vi.fn();
		vi.stubGlobal('turnstile', { render: render_widget, remove });

		const props = { handle_result: vi.fn() };
		const view =
			form === 'contact'
				? await render(ContactForm, props)
				: await render(SignupForm, { ...props, email: '' });
		const submit = view.getByRole('button');
		await expect.element(submit).toBeDisabled();

		render_widget.mock.calls[0][1].callback('verified-token', false);
		await expect.element(submit).toBeEnabled();

		await view.unmount();
		expect(remove).toHaveBeenCalledWith('widget');
	},
);
