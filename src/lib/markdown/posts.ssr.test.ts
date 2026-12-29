import { basename } from 'node:path';
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, expect, it, vi } from 'vitest';
import TailwindPost from '../../../posts/how-to-set-up-svelte-with-tailwind.md';

// Remote functions need a request. The signup form only awaits this count.
vi.mock('#lib/data/subscribers.remote.js', () => ({
	get_subscriber_count: () => new Promise(() => {}),
}));

afterEach(() => vi.restoreAllMocks());

it('renders the Tailwind post age from its frontmatter date', async () => {
	vi.spyOn(Date, 'now').mockReturnValue(
		new Date('2026-10-07T12:00:00Z').getTime(),
	);

	const { body } = await render(TailwindPost);

	expect(body).toContain(
		'data-testid="date-distance">5 years</span>',
	);
});

// Compile the documents up front, so time spent loading chart libraries
// isn't counted against an individual document's render time.
const documents = import.meta.glob<{
	default: Component;
	metadata: { slug: string };
}>(
	[
		'../../../posts/*.md',
		'../../../copy/*.md',
		'../../../newsletter/*.md',
		'!../../../newsletter/README.md',
	],
	{ eager: true },
);

it.each(Object.entries(documents))(
	'renders the native document on the server: %s',
	async (filename, { default: Content, metadata }) => {
		expect(metadata.slug).toBe(basename(filename, '.md'));
		const { body } = await render(Content);
		expect(body.length).toBeGreaterThan(0);
	},
);
