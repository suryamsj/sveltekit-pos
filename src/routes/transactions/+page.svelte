<script lang="ts">
	import Modal from '$lib/components/Modal.svelte';
	import { onMount } from 'svelte';

	interface Transaction {
		id: string;
		total: number;
		paymentMethod: string;
		createdAt: string;
	}

	interface TransactionItem {
		id: string;
		productName: string;
		quantity: number;
		price: number;
	}

	interface TransactionDetail extends Transaction {
		items: TransactionItem[];
	}

	let transactions: Transaction[] = $state([]);
	let isLoading = $state(false);
	let showDetailModal = $state(false);
	let selectedTransaction: TransactionDetail | null = $state(null);
	let isLoadingDetail = $state(false);

	onMount(() => {
		loadTransactions();
	});

	async function loadTransactions() {
		isLoading = true;
		const res = await fetch('/api/transactions');
		transactions = await res.json();
		isLoading = false;
	}

	async function viewDetail(id: string) {
		isLoadingDetail = true;
		showDetailModal = true;
		const res = await fetch(`/api/transactions/${id}`);
		selectedTransaction = await res.json();
		isLoadingDetail = false;
	}

	function closeModal() {
		showDetailModal = false;
		selectedTransaction = null;
	}

	function formatPrice(value: number): string {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(value);
	}

	function formatDate(dateString: string): string {
		return new Date(dateString).toLocaleDateString('id-ID', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function formatPaymentMethod(method: string): string {
		const methods: Record<string, string> = {
			cash: 'Tunai',
			transfer: 'Transfer'
		};
		return methods[method] || method;
	}
</script>

<div>
	<!-- Header -->
	<div class="mb-6 flex items-center justify-between">
		<h1 class="text-2xl font-bold">Riwayat Transaksi</h1>
		<div class="text-sm text-text-muted">
			Total: {transactions.length} transaksi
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
		{:else if transactions.length === 0}
			<div class="flex h-64 flex-col items-center justify-center text-text-muted">
				<svg
					class="mb-4 h-12 w-12"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
				>
					<line x1="12" y1="1" x2="12" y2="23" />
					<path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
				</svg>
				<p>Belum ada transaksi</p>
			</div>
		{:else}
			<table class="table">
				<thead>
					<tr>
						<th>ID Transaksi</th>
						<th>Tanggal</th>
						<th>Metode Pembayaran</th>
						<th class="text-right">Total</th>
						<th class="w-24 text-right">Aksi</th>
					</tr>
				</thead>
				<tbody>
					{#each transactions as transaction}
						<tr>
							<td>
								<span class="font-mono text-sm text-text-muted"
									>{transaction.id.slice(0, 8)}...</span
								>
							</td>
							<td>{formatDate(transaction.createdAt)}</td>
							<td>
								<span
									class="badge {transaction.paymentMethod === 'cash'
										? 'badge-success'
										: 'badge-warning'}"
								>
									{formatPaymentMethod(transaction.paymentMethod)}
								</span>
							</td>
							<td class="text-right font-semibold text-primary">{formatPrice(transaction.total)}</td
							>
							<td>
								<div class="flex justify-end">
									<button
										type="button"
										class="btn btn-sm btn-secondary"
										onclick={() => viewDetail(transaction.id)}
									>
										Detail
									</button>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</div>
</div>

<!-- Detail Modal -->
<Modal bind:open={showDetailModal} title="Detail Transaksi">
	{#if isLoadingDetail}
		<div class="flex h-48 items-center justify-center">
			<div
				class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
			></div>
		</div>
	{:else if selectedTransaction}
		<div class="space-y-4">
			<!-- Transaction Info -->
			<div class="rounded-xl bg-surface-light p-4">
				<div class="mb-2 flex justify-between text-sm">
					<span class="text-text-muted">ID Transaksi</span>
					<span class="font-mono">{selectedTransaction.id.slice(0, 8)}...</span>
				</div>
				<div class="mb-2 flex justify-between text-sm">
					<span class="text-text-muted">Tanggal</span>
					<span>{formatDate(selectedTransaction.createdAt)}</span>
				</div>
				<div class="flex justify-between text-sm">
					<span class="text-text-muted">Metode Pembayaran</span>
					<span
						class="badge {selectedTransaction.paymentMethod === 'cash'
							? 'badge-success'
							: 'badge-warning'}"
					>
						{formatPaymentMethod(selectedTransaction.paymentMethod)}
					</span>
				</div>
			</div>

			<!-- Items -->
			<div>
				<h3 class="mb-2 text-sm font-medium text-text-muted">Item</h3>
				<div class="space-y-2">
					{#each selectedTransaction.items as item}
						<div class="flex items-center justify-between rounded-lg bg-surface-light p-3">
							<div>
								<p class="font-medium">{item.productName}</p>
								<p class="text-sm text-text-muted">
									{item.quantity} x {formatPrice(item.price)}
								</p>
							</div>
							<span class="font-semibold text-primary">
								{formatPrice(item.quantity * item.price)}
							</span>
						</div>
					{/each}
				</div>
			</div>

			<!-- Total -->
			<div class="border-t border-border pt-4">
				<div class="flex items-center justify-between">
					<span class="text-lg font-medium">Total</span>
					<span class="text-2xl font-bold text-primary"
						>{formatPrice(selectedTransaction.total)}</span
					>
				</div>
			</div>

			<button type="button" class="btn btn-secondary w-full" onclick={closeModal}> Tutup </button>
		</div>
	{/if}
</Modal>
