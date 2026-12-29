// Keep the original tag key when SvelteKit decodes params.slug.
export const tag_path = (tag: string): string =>
	`tags/${encodeURIComponent(tag)}`;
