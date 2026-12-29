import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { format, resolveConfig } from 'prettier';

// Without the optional mdsvex extension, Zed calls both kinds Markdown.
const filepath = process.argv[2];
const config = await resolveConfig(filepath);
if (config?.parser === 'mdsvex') {
	const input = readFileSync(0, 'utf8');
	process.stdout.write(await format(input, { ...config, filepath }));
} else {
	execFileSync(
		process.execPath,
		[
			'node_modules/vite-plus/bin/vp',
			'fmt',
			'--stdin-filepath',
			filepath,
		],
		{ stdio: 'inherit' },
	);
}
