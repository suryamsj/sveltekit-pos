<script lang="ts">
	import Modal from '$lib/components/Modal.svelte';
	import { onMount } from 'svelte';

	interface Category {
		id: string;
		name: string;
		createdAt: Date;
	}

	let categories: Category[] = $state([]);
	let isLoading = $state(false);
	let showModal = $state(false);
	let editingCategory: Category | null = $state(null);
	let categoryName = $state('');
	let isSubmitting = $state(false);
	let deleteConfirmId: string | null = $state(null);

	onMount(() => {
		loadCategories();
	});

	async function loadCategories() {
		isLoading = true;
		const res = await fetch('/api/categories');
		categories = await res.json();
		isLoading = false;
	}

	function openModal(category?: Category) {
		if (category) {
			editingCategory = category;
			categoryName = category.name;
		} else {
			editingCategory = null;
			categoryName = '';
		}
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingCategory = null;
		categoryName = '';
	}

	async function saveCategory() {
		if (!categoryName.trim()) return;

		isSubmitting = true;
		try {
			if (editingCategory) {
				await fetch(`/api/categories/${editingCategory.id}`, {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ name: categoryName })
				});
			} else {
				await fetch('/api/categories', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ name: categoryName })
				});
			}
			closeModal();
			loadCategories();
		} catch {
			alert('Gagal menyimpan kategori');
		}
		isSubmitting = false;
	}

	async function deleteCategory(id: string) {
		try {
			await fetch(`/api/categories/${id}`, { method: 'DELETE' });
			deleteConfirmId = null;
			loadCategories();
		} catch {
			alert('Gagal menghapus kategori');
		}
	}
</script>

<div>
	<!-- Header -->
	<div class="mb-6 flex items-center justify-between">
		<h1 class="text-2xl font-bold">Kategori</h1>
		<button type="button" class="btn btn-primary" onclick={() => openModal()}>
			<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<line x1="12" y1="5" x2="12" y2="19" />
				<line x1="5" y1="12" x2="19" y2="12" />
			</svg>
			Tambah Kategori
		</button>
	</div>

	<!-- Table -->
	<div class="glass-dark overflow-hidden rounded-2xl">
		{#if isLoading}
			<div class="flex h-64 items-center justify-center">
				<div
					class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
				></div>
			</div>
		{:else if categories.length === 0}
			<div class="flex h-64 flex-col items-center justify-center text-text-muted">
				<svg
					class="mb-4 h-12 w-12"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
				>
					<rect x="3" y="3" width="7" height="7" />
					<rect x="14" y="3" width="7" height="7" />
					<rect x="14" y="14" width="7" height="7" />
					<rect x="3" y="14" width="7" height="7" />
				</svg>
				<p>Belum ada kategori</p>
				<button type="button" class="btn btn-primary btn-sm mt-4" onclick={() => openModal()}>
					Tambah Kategori Pertama
				</button>
			</div>
		{:else}
			<table class="table">
				<thead>
					<tr>
						<th>Nama Kategori</th>
						<th class="w-32 text-right">Aksi</th>
					</tr>
				</thead>
				<tbody>
					{#each categories as category}
						<tr>
							<td>
								<span class="font-medium">{category.name}</span>
							</td>
							<td>
								<div class="flex justify-end gap-2">
									<button
										type="button"
										class="btn btn-icon btn-ghost"
										onclick={() => openModal(category)}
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
									{#if deleteConfirmId === category.id}
										<button
											type="button"
											class="btn btn-sm btn-danger"
											onclick={() => deleteCategory(category.id)}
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
											onclick={() => (deleteConfirmId = category.id)}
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
<Modal bind:open={showModal} title={editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}>
	<form
		onsubmit={(e) => {
			e.preventDefault();
			saveCategory();
		}}
	>
		<div class="mb-4">
			<label for="categoryName" class="mb-2 block text-sm font-medium text-text-muted">
				Nama Kategori
			</label>
			<input
				id="categoryName"
				type="text"
				class="input"
				placeholder="Masukkan nama kategori"
				bind:value={categoryName}
				required
			/>
		</div>
		<div class="flex gap-3">
			<button type="button" class="btn btn-secondary flex-1" onclick={closeModal}> Batal </button>
			<button
				type="submit"
				class="btn btn-primary flex-1"
				disabled={isSubmitting || !categoryName.trim()}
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
