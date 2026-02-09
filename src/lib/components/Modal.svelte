<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open: boolean;
		title?: string;
		onClose?: () => void;
		children?: Snippet;
	}

	let { open = $bindable(), title, onClose, children }: Props = $props();

	function handleClose() {
		open = false;
		onClose?.();
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			handleClose();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			handleClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="modal-overlay animate-fadeIn"
		onclick={handleBackdropClick}
		onkeydown={(e) => e.key === 'Escape' && handleClose()}
		role="dialog"
		aria-modal="true"
		aria-labelledby={title ? 'modal-title' : undefined}
		tabindex="0"
	>
		<div class="modal animate-scaleIn">
			<!-- Header -->
			{#if title}
				<div class="mb-5 flex items-center justify-between">
					<h2 id="modal-title" class="text-lg font-semibold text-text">
						{title}
					</h2>
					<button
						type="button"
						class="btn btn-icon btn-ghost"
						onclick={handleClose}
						aria-label="Tutup"
					>
						<svg
							class="h-5 w-5"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				</div>
			{/if}

			<!-- Content -->
			{#if children}
				{@render children()}
			{/if}
		</div>
	</div>
{/if}
