<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import CartItem from '$lib/components/CartItem.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import { onMount } from 'svelte';

	interface Product {
		id: string;
		name: string;
		price: number;
		stock: number;
		categoryId: string | null;
		image: string | null;
		categoryName: string | null;
	}

	interface Category {
		id: string;
		name: string;
	}

	interface CartItemData {
		id: string;
		productId: string;
		name: string;
		price: number;
		quantity: number;
	}

	let products: Product[] = $state([]);
	let categories: Category[] = $state([]);
	let cart: CartItemData[] = $state([]);
	let selectedCategory: string | null = $state(null);
	let searchQuery = $state('');
	let showCheckoutModal = $state(false);
	let paymentMethod = $state('cash');
	let isLoading = $state(false);
	let isProcessing = $state(false);

	onMount(() => {
		loadCategories();
		loadProducts();
	});

	async function loadCategories() {
		const res = await fetch('/api/categories');
		categories = await res.json();
	}

	async function loadProducts(categoryId?: string | null) {
		isLoading = true;
		const url = categoryId ? `/api/products?categoryId=${categoryId}` : '/api/products';
		const res = await fetch(url);
		products = await res.json();
		isLoading = false;
	}

	function filterCategory(categoryId: string | null) {
		selectedCategory = categoryId;
		loadProducts(categoryId);
	}

	function addToCart(product: Product) {
		if (product.stock <= 0) return;

		const existingItem = cart.find((item) => item.productId === product.id);
		if (existingItem) {
			const currentQty = existingItem.quantity;
			if (currentQty < product.stock) {
				cart = cart.map((item) =>
					item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
				);
			}
		} else {
			cart = [
				...cart,
				{
					id: crypto.randomUUID(),
					productId: product.id,
					name: product.name,
					price: product.price,
					quantity: 1
				}
			];
		}
	}

	function updateCartQuantity(id: string, quantity: number) {
		cart = cart.map((item) => (item.id === id ? { ...item, quantity } : item));
	}

	function removeFromCart(id: string) {
		cart = cart.filter((item) => item.id !== id);
	}

	function clearCart() {
		cart = [];
	}

	function formatPrice(value: number): string {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(value);
	}

	const filteredProducts = $derived(
		products.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
	);

	const cartTotal = $derived(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));

	async function processCheckout() {
		if (cart.length === 0) return;

		isProcessing = true;
		try {
			const res = await fetch('/api/transactions', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					items: cart.map((item) => ({
						productId: item.productId,
						quantity: item.quantity
					})),
					paymentMethod
				})
			});

			if (res.ok) {
				showCheckoutModal = false;
				clearCart();
				loadProducts(selectedCategory);
			} else {
				const error = await res.json();
				alert(error.error || 'Gagal memproses transaksi');
			}
		} catch {
			alert('Terjadi kesalahan');
		}
		isProcessing = false;
	}
</script>

<div class="flex h-[calc(100vh-3rem)] gap-6">
	<!-- Products Section -->
	<div class="flex flex-1 flex-col overflow-hidden">
		<!-- Header -->
		<div class="mb-6 flex items-center justify-between">
			<div>
				<h1 class="text-2xl font-semibold tracking-tight text-text">Point of Sale</h1>
				<p class="mt-0.5 text-sm text-text-muted">Pilih produk untuk ditambahkan ke keranjang</p>
			</div>
			<div class="relative flex items-center">
				<svg
					class="pointer-events-none absolute left-3 h-4 w-4 text-text-subtle"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
				>
					<circle cx="11" cy="11" r="8" />
					<line x1="21" y1="21" x2="16.65" y2="16.65" />
				</svg>
				<input
					type="text"
					placeholder="Cari produk..."
					class="input w-64 pl-10!"
					bind:value={searchQuery}
				/>
			</div>
		</div>

		<!-- Category Tabs -->
		<div class="mb-6 flex gap-2 overflow-x-auto pb-1">
			<button
				type="button"
				class="btn {selectedCategory === null ? 'btn-primary' : 'btn-secondary'} whitespace-nowrap"
				onclick={() => filterCategory(null)}
			>
				Semua
			</button>
			{#each categories as category}
				<button
					type="button"
					class="btn {selectedCategory === category.id
						? 'btn-primary'
						: 'btn-secondary'} whitespace-nowrap"
					onclick={() => filterCategory(category.id)}
				>
					{category.name}
				</button>
			{/each}
		</div>

		<!-- Products Grid -->
		<div class="flex-1 overflow-y-auto pr-2">
			{#if isLoading}
				<div class="grid grid-cols-2 gap-2 lg:grid-cols-2 xl:grid-cols-3">
					{#each Array(8) as _}
						<div class="skeleton aspect-square w-full"></div>
					{/each}
				</div>
			{:else if filteredProducts.length === 0}
				<div class="flex h-64 flex-col items-center justify-center text-text-muted">
					<svg
						class="mb-3 h-12 w-12 text-text-subtle"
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
					<p class="text-sm font-medium">Tidak ada produk ditemukan</p>
				</div>
			{:else}
				<div class="grid grid-cols-2 gap-2 lg:grid-cols-2 xl:grid-cols-3">
					{#each filteredProducts as product, i}
						<div class="animate-slideUp" style="animation-delay: {i * 30}ms">
							<ProductCard
								id={product.id}
								name={product.name}
								price={product.price}
								stock={product.stock}
								image={product.image}
								categoryName={product.categoryName ?? undefined}
								onclick={() => addToCart(product)}
							/>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Cart Section -->
	<div class="cart-panel flex w-96 flex-col p-5">
		<div class="mb-4 flex items-center justify-between">
			<h2 class="text-lg font-semibold text-text">Keranjang</h2>
			{#if cart.length > 0}
				<button type="button" class="btn btn-ghost btn-sm text-text-muted" onclick={clearCart}>
					Kosongkan
				</button>
			{/if}
		</div>

		<!-- Cart Items -->
		<div class="flex-1 space-y-2 overflow-y-auto">
			{#if cart.length === 0}
				<div class="flex h-48 flex-col items-center justify-center text-text-muted">
					<svg
						class="mb-3 h-10 w-10 text-text-subtle"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
					>
						<circle cx="9" cy="21" r="1" />
						<circle cx="20" cy="21" r="1" />
						<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
					</svg>
					<p class="text-sm font-medium">Keranjang kosong</p>
				</div>
			{:else}
				{#each cart as item}
					<CartItem
						id={item.id}
						name={item.name}
						price={item.price}
						quantity={item.quantity}
						onUpdateQuantity={updateCartQuantity}
						onRemove={removeFromCart}
					/>
				{/each}
			{/if}
		</div>

		<!-- Cart Footer -->
		<div class="mt-4 border-t border-border pt-4">
			<div class="mb-4 flex items-center justify-between">
				<span class="text-sm text-text-muted">Total</span>
				<span class="text-2xl font-semibold text-text">{formatPrice(cartTotal)}</span>
			</div>
			<button
				type="button"
				class="btn btn-primary w-full"
				disabled={cart.length === 0}
				onclick={() => (showCheckoutModal = true)}
			>
				Bayar Sekarang
			</button>
		</div>
	</div>
</div>

<!-- Checkout Modal -->
<Modal bind:open={showCheckoutModal} title="Konfirmasi Pembayaran">
	<div class="space-y-5">
		<div class="rounded-xl bg-surface-light p-4">
			<div class="mb-2 flex justify-between text-sm">
				<span class="text-text-muted">Jumlah Item</span>
				<span class="font-medium text-text"
					>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span
				>
			</div>
			<div class="flex justify-between">
				<span class="text-text-muted">Total</span>
				<span class="text-xl font-semibold text-text">{formatPrice(cartTotal)}</span>
			</div>
		</div>

		<div>
			<p class="mb-2 text-sm font-medium text-text">Metode Pembayaran</p>
			<div class="grid grid-cols-2 gap-2">
				<button
					type="button"
					class="btn {paymentMethod === 'cash' ? 'btn-primary' : 'btn-secondary'}"
					onclick={() => (paymentMethod = 'cash')}
				>
					Tunai
				</button>
				<button
					type="button"
					class="btn {paymentMethod === 'transfer' ? 'btn-primary' : 'btn-secondary'}"
					onclick={() => (paymentMethod = 'transfer')}
				>
					Transfer
				</button>
			</div>
		</div>

		<div class="flex gap-2 pt-2">
			<button
				type="button"
				class="btn btn-secondary flex-1"
				onclick={() => (showCheckoutModal = false)}
			>
				Batal
			</button>
			<button
				type="button"
				class="btn btn-primary flex-1"
				disabled={isProcessing}
				onclick={processCheckout}
			>
				{#if isProcessing}
					<div
						class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
					></div>
				{:else}
					Konfirmasi
				{/if}
			</button>
		</div>
	</div>
</Modal>
