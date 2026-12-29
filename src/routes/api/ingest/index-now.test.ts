import { expect, it, vi } from 'vitest';
import { index_now } from './index-now';

vi.mock('$app/env/private', () => ({ INDEXNOW_API_KEY: 'test-key' }));
vi.mock('#lib/posts.js', () => ({
	get_posts: async () => ({ posts: [] }),
}));
vi.mock('#lib/post-tags.js', () => ({
	get_post_tags: async () => ({ tags: ['Claude Code', 'C++'] }),
}));

it('submits the same encoded tag URLs as the site', async () => {
	const send = vi.fn().mockResolvedValue(new Response());
	await index_now(send);
	const { urlList } = JSON.parse(send.mock.calls[0][1].body);
	expect(urlList).toContain(
		'https://scottspence.com/tags/Claude%20Code',
	);
	expect(urlList).toContain('https://scottspence.com/tags/C%2B%2B');
});
