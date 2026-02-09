<script lang="ts">
	import { page } from '$app/state';

	interface NavItem {
		href: string;
		label: string;
		icon: string;
	}

	const navItems: NavItem[] = [
		{ href: '/', label: 'POS', icon: 'pos' },
		{ href: '/products', label: 'Produk', icon: 'products' },
		{ href: '/categories', label: 'Kategori', icon: 'categories' },
		{ href: '/transactions', label: 'Transaksi', icon: 'transactions' }
	];

	function isActive(href: string): boolean {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	}
</script>

<aside class="sidebar-ai fixed top-0 left-0 z-40 flex h-screen w-64 flex-col p-5">
	<!-- Logo -->
	<div class="mb-8 flex items-center gap-3 px-2">
		<div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
			<svg
				class="h-5 w-5 text-white"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			>
				<rect x="2" y="3" width="20" height="14" rx="2" />
				<line x1="8" y1="21" x2="16" y2="21" />
				<line x1="12" y1="17" x2="12" y2="21" />
			</svg>
		</div>
		<span class="text-lg font-semibold tracking-tight text-text">SvelteKit POS</span>
	</div>

	<!-- Navigation -->
	<nav class="flex flex-1 flex-col gap-1">
		{#each navItems as item}
			<a
				href={item.href}
				class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150
					{isActive(item.href)
					? 'bg-primary text-white'
					: 'text-text-muted hover:bg-surface-light hover:text-text'}"
			>
				{#if item.icon === 'pos'}
					<svg
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
					>
						<rect x="1" y="4" width="22" height="16" rx="2" />
						<line x1="1" y1="10" x2="23" y2="10" />
					</svg>
				{:else if item.icon === 'products'}
					<svg
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
					>
						<path
							d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"
						/>
						<line x1="7" y1="7" x2="7.01" y2="7" />
					</svg>
				{:else if item.icon === 'categories'}
					<svg
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
					>
						<rect x="3" y="3" width="7" height="7" rx="1" />
						<rect x="14" y="3" width="7" height="7" rx="1" />
						<rect x="14" y="14" width="7" height="7" rx="1" />
						<rect x="3" y="14" width="7" height="7" rx="1" />
					</svg>
				{:else if item.icon === 'transactions'}
					<svg
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
					>
						<line x1="12" y1="1" x2="12" y2="23" />
						<path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
					</svg>
				{/if}
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>

	<!-- AI Status Indicator -->
	<div class="mt-4 border-t border-border pt-4">
		<div class="ai-status">
			<span class="ai-dot"></span>
			<span class="text-xs font-medium">AI Ready</span>
		</div>
		<p class="mt-3 px-1 text-xs text-text-subtle">SvelteKit POS v1.0</p>
	</div>
</aside>
