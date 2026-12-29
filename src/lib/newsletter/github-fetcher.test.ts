import { afterEach, expect, it, vi } from 'vitest';
import { fetch_github_activity } from './github-fetcher.js';

const range = {
	from: new Date('2026-01-01T00:00:00Z'),
	to: new Date('2026-01-31T00:00:00Z'),
};

const repo = {
	owner: { login: 'me' },
	name: 'site',
	full_name: 'me/site',
	private: true,
};

// Exercise the real request client without sending any traffic to GitHub.
function mock_github() {
	const requests: Request[] = [];
	vi.stubGlobal(
		'fetch',
		async (input: RequestInfo | URL, init?: RequestInit) => {
			const request = new Request(input, init);
			requests.push(request);
			const { pathname, searchParams } = new URL(request.url);
			switch (pathname) {
				case '/user':
					return Response.json({ login: 'me' });
				case '/search/commits':
					return Response.json({
						items: [
							{
								sha: 'abc',
								commit: { message: 'Update' },
								repository: repo,
							},
						],
					});
				case '/search/issues': {
					const name = searchParams.get('q')?.endsWith('is:pr')
						? 'shared'
						: 'site';
					return Response.json({
						items: [
							{
								repository_url: `https://api.github.com/repos/me/${name}`,
							},
						],
					});
				}
				case '/repos/me/shared':
					return Response.json({ private: false });
				case '/user/repos':
					return Response.json([repo]);
				case '/repos/me/site/releases':
					return Response.json([
						{ tag_name: 'v1', published_at: '2025-12-01' },
						{ tag_name: 'v2', published_at: '2026-01-10' },
					]);
				default:
					throw new Error(`Unexpected request: ${pathname}`);
			}
		},
	);
	return requests;
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

it('fetches activity for the requested dates and preserves repository privacy', async () => {
	const requests = mock_github();
	const activity = await fetch_github_activity('test-token', range);
	expect(activity.commits).toMatchObject([
		{ sha: 'abc', is_private: true },
	]);
	expect(activity.pull_requests).toMatchObject([
		{ repo: 'me/shared', is_private: false },
	]);
	expect(activity.issues).toMatchObject([
		{ repo: 'me/site', is_private: true },
	]);
	expect(activity.releases).toMatchObject([
		{ name: 'v2', is_private: true },
	]);
	const searches = requests
		.map((r) => new URL(r.url))
		.filter((url) => url.pathname.startsWith('/search/'));
	expect(searches.map((url) => url.searchParams.get('q'))).toEqual([
		'author:me author-date:2026-01-01..2026-01-31',
		'author:me created:2026-01-01..2026-01-31 is:pr',
		'author:me created:2026-01-01..2026-01-31 is:issue',
	]);
	for (const url of searches)
		expect(url.searchParams.get('per_page')).toBe('100');
	for (const r of requests)
		expect(r.headers.get('authorization')).toBe('Bearer test-token');
});

it.each(['token ', 'Bearer '])(
	'handles the %s prefix and propagates search failures without logging credentials',
	async (prefix) => {
		const log = vi
			.spyOn(console, 'error')
			.mockImplementation(() => {});
		const send = vi
			.fn()
			.mockResolvedValueOnce(Response.json({ login: 'me' }))
			.mockResolvedValueOnce(
				Response.json(
					{ message: 'Rate limit exceeded' },
					{ status: 403 },
				),
			);
		vi.stubGlobal('fetch', send);
		await expect(
			fetch_github_activity(`${prefix}test-token`, range),
		).rejects.toMatchObject({ status: 403 });
		expect(
			new Headers(send.mock.calls[1][1].headers).get('authorization'),
		).toBe('Bearer test-token');
		expect(JSON.stringify(log.mock.calls)).not.toContain(
			'test-token',
		);
	},
);
