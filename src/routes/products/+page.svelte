<script lang="ts">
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

	let products: Product[] = $state([]);
	let categories: Category[] = $state([]);
	let isLoading = $state(false);
	let showModal = $state(false);
	let editingProduct: Product | null = $state(null);
	let isSubmitting = $state(false);
	let deleteConfirmId: string | null = $state(null);
	let searchQuery = $state('');

	// Form fields
	let formName = $state('');
	let formPrice = $state(0);
	let formStock = $state(0);
	let formCategoryId = $state('');
	let formImage = $state('');

	onMount(() => {
		loadProducts();
		loadCategories();
	});

	async function loadProducts() {
		isLoading = true;
		const res = await fetch('/api/products');
		products = await res.json();
		isLoading = false;
	}

	async function loadCategories() {
		const res = await fetch('/api/categories');
		categories = await res.json();
	}

	function openModal(product?: Product) {
		if (product) {
			editingProduct = product;
			formName = product.name;
			formPrice = product.price;
			formStock = product.stock;
			formCategoryId = product.categoryId || '';
			formImage = product.image || '';
		} else {
			editingProduct = null;
			formName = '';
			formPrice = 0;
			formStock = 0;
			formCategoryId = '';
			formImage = '';
		}
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingProduct = null;
	}

	async function saveProduct() {
		if (!formName.trim()) return;

		isSubmitting = true;
		try {
			const body = {
				name: formName,
				price: formPrice,
				stock: formStock,
				categoryId: formCategoryId || null,
				image: formImage || null
			};

			if (editingProduct) {
				await fetch(`/api/products/${editingProduct.id}`, {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(body)
				});
			} else {
				await fetch('/api/products', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(body)
				});
			}
			closeModal();
			loadProducts();
		} catch {
			alert('Gagal menyimpan produk');
		}
		isSubmitting = false;
	}

	async function deleteProduct(id: string) {
		try {
			await fetch(`/api/products/${id}`, { method: 'DELETE' });
			deleteConfirmId = null;
			loadProducts();
		} catch {
			alert('Gagal menghapus produk');
		}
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
</script>

<div>
	<!-- Header -->
	<div class="mb-6 flex items-center justify-between">
		<h1 class="text-2xl font-bold">Produk</h1>
		<div class="flex items-center gap-4">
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
			<button type="button" class="btn btn-primary" onclick={() => openModal()}>
				<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<line x1="12" y1="5" x2="12" y2="19" />
					<line x1="5" y1="12" x2="19" y2="12" />
				</svg>
				Tambah Produk
			</button>
		</div>
	</div>

	<!-- Table -->
	<div class="glass-dark overflow-hidden rounded-2xl">
		{#if isLoading}
			<div class="flex h-64 items-center justify-center">
				<div
					class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
				></div>
			</div>
		{:else if filteredProducts.length === 0}
			<div class="flex h-64 flex-col items-center justify-center text-text-muted">
				<svg
					class="mb-4 h-12 w-12"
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
				<p>Belum ada produk</p>
				<button type="button" class="btn btn-primary btn-sm mt-4" onclick={() => openModal()}>
					Tambah Produk Pertama
				</button>
			</div>
		{:else}
			<table class="table">
				<thead>
					<tr>
						<th>Produk</th>
						<th>Kategori</th>
						<th class="text-right">Harga</th>
						<th class="text-right">Stok</th>
						<th class="w-32 text-right">Aksi</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredProducts as product}
						<tr>
							<td>
								<div class="flex items-center gap-3">
									<div
										class="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-light"
									>
										{#if product.image}
											<img
												src={product.image}
												alt={product.name}
												class="h-full w-full rounded-lg object-cover"
											/>
										{:else}
											<svg
												class="h-5 w-5 text-text-muted"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												stroke-width="1.5"
											>
												<rect x="3" y="3" width="18" height="18" rx="2" />
												<circle cx="8.5" cy="8.5" r="1.5" />
												<path d="M21 15l-5-5L5 21" />
											</svg>
										{/if}
									</div>
								</div>
							</td>
							<td>
								{#if product.categoryName}
									<span class="badge badge-success">{product.categoryName}</span>
								{:else}
									<span class="text-text-muted">-</span>
								{/if}
							</td>
							<td class="text-right font-medium">{formatPrice(product.price)}</td>
							<td class="text-right">
								{#if product.stock > 10}
									<span class="badge badge-success">{product.stock}</span>
								{:else if product.stock > 0}
									<span class="badge badge-warning">{product.stock}</span>
								{:else}
									<span class="badge badge-danger">Habis</span>
								{/if}
							</td>
							<td>
								<div class="flex justify-end gap-2">
									<button
										type="button"
										class="btn btn-icon btn-ghost"
										onclick={() => openModal(product)}
										aria-label="Edit"
									>
										<svg
											class="h-4 w-4"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											stroke-width="2"
										>
											<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
											<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
										</svg>
									</button>
									{#if deleteConfirmId === product.id}
										<button
											type="button"
											class="btn btn-sm btn-danger"
											onclick={() => deleteProduct(product.id)}
										>
											Hapus?
										</button>
										<button
											type="button"
											class="btn btn-sm btn-secondary"
											onclick={() => (deleteConfirmId = null)}
										>
											Batal
										</button>
									{:else}
										<button
											type="button"
											class="btn btn-icon btn-ghost text-danger hover:bg-danger/10"
											onclick={() => (deleteConfirmId = product.id)}
											aria-label="Hapus"
										>
											<svg
												class="h-4 w-4"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												stroke-width="2"
											>
												<polyline points="3 6 5 6 21 6" />
												<path
													d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
												/>
											</svg>
										</button>
									{/if}
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</div>
</div>

<!-- Add/Edit Modal -->
<Modal bind:open={showModal} title={editingProduct ? 'Edit Produk' : 'Tambah Produk'}>
	<form
		onsubmit={(e) => {
			e.preventDefault();
			saveProduct();
		}}
	>
		<div class="space-y-4">
			<div>
				<label for="productName" class="mb-2 block text-sm font-medium text-text-muted">
					Nama Produk
				</label>
				<input
					id="productName"
					type="text"
					class="input"
					placeholder="Masukkan nama produk"
					bind:value={formName}
					required
				/>
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div>
					<label for="productPrice" class="mb-2 block text-sm font-medium text-text-muted">
						Harga
					</label>
					<input
						id="productPrice"
						type="number"
						class="input"
						placeholder="0"
						min="0"
						bind:value={formPrice}
						required
					/>
				</div>
				<div>
					<label for="productStock" class="mb-2 block text-sm font-medium text-text-muted">
						Stok
					</label>
					<input
						id="productStock"
						type="number"
						class="input"
						placeholder="0"
						min="0"
						bind:value={formStock}
						required
					/>
				</div>
			</div>

			<div>
				<label for="productCategory" class="mb-2 block text-sm font-medium text-text-muted">
					Kategori
				</label>
				<select id="productCategory" class="input" bind:value={formCategoryId}>
					<option value="">Tanpa Kategori</option>
					{#each categories as category}
						<option value={category.id}>{category.name}</option>
					{/each}
				</select>
			</div>

			<div>
				<label for="productImage" class="mb-2 block text-sm font-medium text-text-muted">
					URL Gambar (opsional)
				</label>
				<input
					id="productImage"
					type="url"
					class="input"
					placeholder="https://example.com/image.jpg"
					bind:value={formImage}
				/>
			</div>
		</div>

		<div class="mt-6 flex gap-3">
			<button type="button" class="btn btn-secondary flex-1" onclick={closeModal}> Batal </button>
			<button
				type="submit"
				class="btn btn-primary flex-1"
				disabled={isSubmitting || !formName.trim()}
			>
				{#if isSubmitting}
					<div
						class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
					></div>
				{:else}
					Simpan
				{/if}
			</button>
		</div>
	</form>
</Modal>
