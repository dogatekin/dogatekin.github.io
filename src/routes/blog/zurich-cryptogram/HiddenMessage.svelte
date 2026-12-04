<script>
	// A short message of our own, in the panels' symbols, written left to right like the panels
	// read from inside. Only the symbol codes are stored here (in reading order), so the source
	// doesn't spoil it.
	import Glyph from './Glyph.svelte';

	const MESSAGE = `
C21 D21 C23 D12 - A12 D12 A31 C31 C24 A32 A42 A31 D21 C13
D12 A31 B31 C24 A32 C43 D23 A31 D21 C24 C21 C31 D12 D21 C13
D12 C42 D21 A42 D32 C31 C43 - D21 D32 C31 A42 A13 D21 C23 A32 D42
A12 C43 C42 A13 C31 A32 - C23 D21 A32 A42 A31 D21
C31 C23 D13 C43 A31 C13 D21 A32 C31 D12 A42 A12 .

D21 C23 C23 C43 - D32 C43 C13 C31 C23 C31 - C13 C13 B21 B21 A13 C31`;

	// Each line as a list of words; a word is a list of symbol codes (or punctuation).
	const lines = MESSAGE.trim()
		.split('\n')
		.map((line) =>
			line.trim() ? line.trim().split(' - ').map((word) => word.split(' ')) : null
		);
</script>

<figure class="panel" aria-label="A message written in the panel symbols">
	{#each lines as line}
		{#if line}
			<div class="line">
				{#each line as word}
					<span class="word">
						{#each word as tok}
							{#if /^[A-D][1-4][1-4]$/.test(tok)}
								<Glyph code={tok} />
							{:else}
								<span class="punct">{tok}</span>
							{/if}
						{/each}
					</span>
				{/each}
			</div>
		{:else}
			<div class="blank"></div>
		{/if}
	{/each}
</figure>

<style>
	/* Like the real panels: dark symbols on pale green; lines aligned left, read left to right. */
	.panel {
		--g: 22px; /* width of one symbol */
		box-sizing: border-box;
		width: fit-content;
		max-width: 100%;
		margin: 2rem auto;
		padding: 18px 20px;
		overflow-x: auto;
		border-radius: 6px;
		background: #d3e2c9;
		color: #1a1f1c;
	}

	.line {
		display: flex;
		justify-content: flex-start;
		gap: calc(var(--g) * 0.6);
		margin-bottom: calc(var(--g) * 0.35);
	}

	.blank {
		height: calc(var(--g) * 1.36);
	}

	.word {
		display: flex;
		align-items: flex-end;
		gap: 2px;
	}

	.word :global(svg) {
		width: var(--g);
		flex-shrink: 0;
	}

	.punct {
		width: calc(var(--g) * 0.4);
		font-weight: 700;
		line-height: 1;
		text-align: center;
	}

	/* A little smaller on phones so the longest line (16 symbols) fits. */
	@media (max-width: 600px) {
		.panel {
			--g: 15px;
			padding: 12px 10px;
		}
	}
</style>
