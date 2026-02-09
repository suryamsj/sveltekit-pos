<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import Sidebar from '$lib/components/Sidebar.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>SvelteKit POS</title>
	<meta name="description" content="Modern Point of Sale System built with SvelteKit" />
</svelte:head>

<div class="flex min-h-screen bg-background text-text">
	<Sidebar />
	<main class="ml-64 flex-1 p-6">
		{@render children()}
	</main>
</div>
