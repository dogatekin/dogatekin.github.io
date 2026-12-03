<script>
	import KeyGrid from './KeyGrid.svelte';
	import { SYMBOLS, ALPHABET, EXAMPLE_KEY, FLY_MS } from './panel1.js';

	// A fixed example to start with (the same on every page load), then random ones on demand.
	let letters = $state([...EXAMPLE_KEY]);

	// Ignore clicks while letters are still flying from the last shuffle.
	let busy = false;

	function shuffle() {
		if (busy) return;
		busy = true;
		setTimeout(() => (busy = false), FLY_MS + 50);
		const pool = [...ALPHABET];
		for (let i = pool.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[pool[i], pool[j]] = [pool[j], pool[i]];
		}
		letters = pool.slice(0, SYMBOLS.length);
	}
</script>

<figure>
	<KeyGrid {letters} showUnused />
	<figcaption>
		One random candidate solution.
		<button onclick={shuffle}>Shuffle</button>
	</figcaption>
</figure>

<style>
	figure {
		margin: 2rem 0;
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
