<script>
	import KeyGrid from './KeyGrid.svelte';
	import { SYMBOLS, ALPHABET, EXAMPLE_KEY, FLY_MS } from './panel1.js';

	// Starts from the same example candidate as the one shown above it in the post.
	let letters = $state([...EXAMPLE_KEY]);
	let highlight = $state([]);

	const randomIndex = (n) => Math.floor(Math.random() * n);

	// Ignore clicks while letters are still flying, so moves never overlap.
	let busy = false;
	function guarded(move) {
		return () => {
			if (busy) return;
			busy = true;
			move();
			setTimeout(() => (busy = false), FLY_MS + 50);
		};
	}

	function swap() {
		const i = randomIndex(SYMBOLS.length);
		let j = randomIndex(SYMBOLS.length - 1);
		if (j >= i) j++; // a different symbol from i
		const [a, b] = [letters[i], letters[j]];
		letters[i] = b;
		letters[j] = a;
		highlight = [a, b];
	}

	function useUnused() {
		const i = randomIndex(SYMBOLS.length);
		const unused = ALPHABET.filter((l) => !letters.includes(l));
		const next = unused[randomIndex(unused.length)];
		const old = letters[i];
		letters[i] = next;
		highlight = [next, old];
	}
</script>

<figure>
	<KeyGrid {letters} {highlight} showUnused />
	<div class="buttons">
		<button onclick={guarded(swap)}>Swap two letters</button>
		<button onclick={guarded(useUnused)}>Use an unused letter</button>
	</div>
</figure>

<style>
	figure {
		margin: 2rem 0;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
		margin-top: 1rem;
	}

	button {
		font: inherit;
		font-size: 0.85rem;
		color: var(--primary);
		background: var(--tag-bg);
		border: 1px solid var(--card-bg);
		border-radius: 4px;
		padding: 4px 12px;
		cursor: pointer;
	}
</style>
