<script lang="ts">
	interface Props {
		id: string;
		name: string;
		price: number;
		stock: number;
		image?: string | null;
		categoryName?: string;
		onclick?: () => void;
	}

	let { id, name, price, stock, image, categoryName, onclick }: Props = $props();

	function formatPrice(value: number): string {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(value);
	}
</script>

<button
	type="button"
	class="card-interactive group flex w-full cursor-pointer flex-col overflow-hidden text-left"
	{onclick}
	disabled={stock <= 0}
	class:opacity-50={stock <= 0}
	class:pointer-events-none={stock <= 0}
>
	<!-- Image -->
	<div class="relative aspect-square w-full overflow-hidden bg-surface-light">
		{#if image}
			<img
				src={image}
				alt={name}
				class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			/>
		{:else}
			<div class="flex h-full items-center justify-center bg-surface-alt">
				<svg
					class="h-10 w-10 text-text-subtle"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
				>
					<rect x="3" y="3" width="18" height="18" rx="2" />
					<circle cx="8.5" cy="8.5" r="1.5" />
					<path d="M21 15l-5-5L5 21" />
				</svg>
			</div>
		{/if}
		{#if categoryName}
			<span class="badge badge-neutral absolute top-2 left-2">
				{categoryName}
			</span>
		{/if}
	</div>

	<!-- Content -->
	<div class="flex flex-1 flex-col p-3">
		<h3 class="mb-1 line-clamp-2 text-base leading-tight font-medium text-text">{name}</h3>
		<p class="mb-2 text-lg font-bold text-text">{formatPrice(price)}</p>
		<div class="mt-auto">
			{#if stock > 10}
				<span class="badge badge-success text-xs">Stok: {stock}</span>
			{:else if stock > 0}
				<span class="badge badge-warning text-xs">Stok: {stock}</span>
			{:else}
				<span class="badge badge-danger text-xs">Habis</span>
			{/if}
		</div>
	</div>
</button>
