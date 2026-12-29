import { load, trackPageview } from 'fathom-client';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import MainLayout from './+layout.svelte';

let navigate: (navigation: {
	shallow: boolean;
	to: { url: URL };
}) => void;
vi.mock('$app/navigation', () => ({
	afterNavigate: (callback: typeof navigate) => {
		navigate = callback;
	},
}));
vi.mock('fathom-client', () => ({
	load: vi.fn(),
	trackPageview: vi.fn(),
}));
vi.mock('#lib/analytics/live-analytics.svelte.js', () => ({
	init_live_analytics: vi.fn(),
}));
vi.mock('#lib/components/index.js', () => ({
	BackToTop: () => {},
	CommandPalette: () => {},
	Footer: () => {},
	Header: () => {},
	Nav: () => {},
}));

it('tracks the landing page and subsequent paths once, skipping shallow navigation', async () => {
	await render(MainLayout);
	expect(load).toHaveBeenCalledExactlyOnceWith('test-fathom-id', {
		url: 'https://test-fathom.com',
		auto: false,
	});
	const landing = {
		url: new URL('/?private=value', location.origin),
	};
	const posts = {
		url: new URL('/posts?filter=recent#latest', location.origin),
	};
	navigate({ to: landing, shallow: false });
	navigate({ to: posts, shallow: false });
	navigate({ to: posts, shallow: true });
	expect(vi.mocked(trackPageview).mock.calls).toEqual([
		[{ url: '/' }],
		[{ url: '/posts' }],
	]);
});

describe('Main Layout Component', () => {
	it.skip('should render header component', () => {
		// Test header component rendering
		// Test header props passing
		// Test header positioning
	});

	it.skip('should render navigation component', () => {
		// Test navigation component rendering
		// Test navigation accessibility
		// Test active page highlighting
	});

	it.skip('should render main content area', () => {
		// Test main content slot rendering
		// Test content area accessibility
		// Test proper semantic structure
	});

	it.skip('should render footer component', () => {
		// Test footer component rendering
		// Test footer content
		// Test footer positioning
	});

	it.skip('should handle theme application', () => {
		// Test theme CSS variables
		// Test theme class application
		// Test theme persistence
	});

	it.skip('should implement skip links', () => {
		// Test skip to main content link
		// Test skip link accessibility
		// Test keyboard navigation
	});

	it.skip('should handle responsive layout', () => {
		// Test mobile layout
		// Test desktop layout
		// Test breakpoint behavior
	});

	it.skip('should manage global state', () => {
		// Test global store initialization
		// Test state propagation to children
		// Test state persistence
	});

	it.skip('should handle error boundaries', () => {
		// Test error component rendering
		// Test error state handling
		// Test error recovery
	});
});
