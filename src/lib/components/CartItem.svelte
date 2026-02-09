<script lang="ts">
	interface Props {
		id: string;
		name: string;
		price: number;
		quantity: number;
		onUpdateQuantity?: (id: string, quantity: number) => void;
		onRemove?: (id: string) => void;
	}

	let { id, name, price, quantity, onUpdateQuantity, onRemove }: Props = $props();

	function formatPrice(value: number): string {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(value);
	}

	function increment() {
		onUpdateQuantity?.(id, quantity + 1);
	}

	function decrement() {
		if (quantity > 1) {
			onUpdateQuantity?.(id, quantity - 1);
		}
	}

	function remove() {
		onRemove?.(id);
	}
</script>

<div
	class="group flex items-center gap-4 rounded-lg border border-transparent bg-surface-light px-3 py-3 transition-all hover:border-border"
>
	<!-- Product Info -->
	<div class="min-w-0 flex-1">
		<h4 class="truncate text-sm font-medium text-text">{name}</h4>
		<p class="text-xs text-text-muted">{formatPrice(price)}</p>
	</div>

	<!-- Quantity Controls -->
	<div class="flex items-center gap-1">
		<button
			type="button"
			class="btn btn-icon btn-ghost"
			onclick={decrement}
			disabled={quantity <= 1}
			aria-label="Kurangi jumlah"
		>
			<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<line x1="5" y1="12" x2="19" y2="12" />
			</svg>
		</button>
		<span class="w-8 text-center text-sm font-medium text-text">{quantity}</span>
		<button
			type="button"
			class="btn btn-icon btn-ghost"
			onclick={increment}
			aria-label="Tambah jumlah"
		>
			<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<line x1="12" y1="5" x2="12" y2="19" />
				<line x1="5" y1="12" x2="19" y2="12" />
			</svg>
		</button>
	</div>

	<!-- Subtotal & Remove -->
	<div class="flex items-center gap-2">
		<span class="text-sm font-semibold text-text">{formatPrice(price * quantity)}</span>
		<button
			type="button"
			class="btn btn-icon btn-ghost text-text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-danger"
			onclick={remove}
			aria-label="Hapus item"
		>
			<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</svg>
		</button>
	</div>
</div>
