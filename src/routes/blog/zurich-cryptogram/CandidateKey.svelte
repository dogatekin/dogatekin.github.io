<script>
	import Glyph from './Glyph.svelte';
	import { PANEL_1 } from './panel1.js';

	// Every distinct symbol on the panel, in code order.
	const symbols = [...new Set(PANEL_1.match(/[A-D][1-4][1-4]/g))].sort();

	const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

	// A fixed example to start with (the same on every page load), then random ones on demand.
	let letters = $state([...'MXRAKOTZLFBWHUESGJVNCP']);

	function shuffle() {
		const pool = [...ALPHABET];
		for (let i = pool.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[pool[i], pool[j]] = [pool[j], pool[i]];
		}
		letters = pool.slice(0, symbols.length);
	}
</script>

<figure class="key">
	<div class="grid">
		{#each symbols as code, i}
			<div class="pair" title={code}>
				<Glyph {code} />
				<span class="letter">{letters[i]}</span>
			</div>
		{/each}
	</div>
	<figcaption>
		One random candidate solution: each symbol gets a different letter.
		<button onclick={shuffle}>Shuffle</button>
	</figcaption>
</figure>

<style>
	.key {
		margin: 2rem 0;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	/* 11 columns gives two even rows for the 22 symbols, and still fits a phone. */
	.grid {
		display: grid;
		grid-template-columns: repeat(11, minmax(0, 1fr));
		gap: 16px 6px;
		max-width: 520px;
		margin: 0 auto;
	}

	.pair {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}

	.pair :global(svg) {
		width: 100%;
		max-width: 34px;
	}

	.letter {
		width: 100%;
		padding-top: 4px;
		border-top: 1px solid var(--card-bg);
		text-align: center;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 18px;
		color: var(--headline);
	}

	figcaption {
		margin-top: 1rem;
		font-size: 0.85rem;
	}

	button {
		margin-left: 0.5rem;
		font: inherit;
		color: var(--primary);
		background: var(--tag-bg);
		border: 1px solid var(--card-bg);
		border-radius: 4px;
		padding: 2px 10px;
		cursor: pointer;
	}
</style>
