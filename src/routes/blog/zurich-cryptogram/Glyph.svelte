<script>
	// Draws one symbol from its code, e.g. "D42" (see glyph.js for what the code means).
	import { W, H, blackPath } from './glyph.js';

	let { code, width = 34 } = $props();

	const d = $derived(blackPath(code));
</script>

<svg viewBox="0 0 {W} {H}" width={width} role="img" aria-label="Symbol {code}">
	<path {d} fill="currentColor" />
</svg>

<style>
	svg {
		display: block;
		height: auto;
		max-width: 100%;
	}
</style>
