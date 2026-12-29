import { expect, it } from 'vitest';
import { tag_path } from './tag-path';

it.each([
	'robots.txt',
	'Claude Code',
	'C++',
	'a&b',
	'100%',
	'Été à Noël',
	'a/b',
])('keeps %s in a single tag URL segment', (tag) => {
	const url = new URL(tag_path(tag), 'https://scottspence.com/');
	expect(url.pathname.split('/').map(decodeURIComponent)).toEqual([
		'',
		'tags',
		tag,
	]);
});
