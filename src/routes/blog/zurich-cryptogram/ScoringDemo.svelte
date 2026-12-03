<script>
	// One candidate solution of a short made-up message, with a 4-character window the reader
	// slides along (hover, drag or arrow keys). The window shows that quadgram's English score.
	import Glyph from './Glyph.svelte';
	import { QUADGRAM_COUNTS, quadgramScore } from './quadgrams.js';

	// The made-up message, written in panel symbols. Padded with a space at each end,
	// like the solver does, so the first and last words also get scored as word edges.
	const PLAINTEXT = ' THE TRAM IS HERE ';
	const ENCRYPT = { T: 'A12', H: 'A31', E: 'D21', R: 'C43', A: 'A42', M: 'C31', I: 'C13', S: 'C23' };
	const message = [...PLAINTEXT].map((c) => (c === ' ' ? ' ' : ENCRYPT[c]));

	const KEYS = {
		// Random letters: "NLS NPFK HE LSPS". By chance it has one real word, "HE".
		random: { A12: 'N', A31: 'L', D21: 'S', C43: 'P', A42: 'F', C31: 'K', C13: 'H', C23: 'E' },
		// Close, but not quite right (A and M are swapped): "THE TRMA IS HERE".
		close: { A12: 'T', A31: 'H', D21: 'E', C43: 'R', A42: 'M', C31: 'A', C13: 'I', C23: 'S' }
	};

	let { candidate = 'close' } = $props(); // which of KEYS to show
	const key = KEYS[candidate];
	const text = message.map((s) => (s === ' ' ? ' ' : key[s])).join('');

	function kind(count) {
		if (count >= 100) return 'common';
		if (count > 0) return 'seen';
		return 'never';
	}

	const quads = [];
	for (let i = 0; i + 4 <= text.length; i++) {
		const q = text.slice(i, i + 4);
		const count = QUADGRAM_COUNTS[q] ?? 0;
		quads.push({ q, count, score: quadgramScore(q), kind: kind(count) });
	}
	const total = quads.reduce((sum, q) => sum + q.score, 0);

	// Letters are full columns, spaces half ones.
	const columns = message.map((s) => (s === ' ' ? 'minmax(0, 0.5fr)' : 'minmax(0, 1fr)')).join(' ');

	let start = $state(0); // where the window starts: "␣THE" (or "␣NLS")
	const quad = $derived(quads[start]);

	// The window is drawn over the grid, so measure where the columns are (again on resize).
	let grid;
	let cells = $state([]);

	function measure() {
		const g = grid.getBoundingClientRect();
		cells = [...grid.querySelectorAll('.letter')].map((el) => {
			const r = el.getBoundingClientRect();
			return { left: r.left - g.left, right: r.right - g.left };
		});
	}

	$effect(() => {
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(grid);
		return () => ro.disconnect();
	});

	const box = $derived(
		cells.length ? { left: cells[start].left, width: cells[start + 3].right - cells[start].left } : null
	);

	// Put the window whose middle is closest to the pointer.
	function moveTo(clientX) {
		if (!cells.length) return;
		const x = clientX - grid.getBoundingClientRect().left;
		let best = 0;
		let bestDist = Infinity;
		for (let i = 0; i < quads.length; i++) {
			const d = Math.abs((cells[i].left + cells[i + 3].right) / 2 - x);
			if (d < bestDist) [best, bestDist] = [i, d];
		}
		start = best;
	}

	// Mice slide it by hovering; touch and pen by dragging.
	let dragging = false;
	function onPointerDown(e) {
		dragging = true;
		grid.setPointerCapture(e.pointerId);
		moveTo(e.clientX);
	}
	function onPointerMove(e) {
		if (e.pointerType === 'mouse' || dragging) moveTo(e.clientX);
	}
	function onPointerUp() {
		dragging = false;
	}

	function onKeyDown(e) {
		if (e.key === 'ArrowLeft') start = Math.max(0, start - 1);
		else if (e.key === 'ArrowRight') start = Math.min(quads.length - 1, start + 1);
		else return;
		e.preventDefault();
	}

	const fmt = (x) => x.toFixed(2).replace('-', '−');
	const show = (q) => q.replaceAll(' ', '␣');
</script>

<figure>
	<div class="panel">
		<div
			class="grid"
			style="--cols: {columns}"
			bind:this={grid}
			tabindex="0"
			role="slider"
			aria-label="Quadgram window"
			aria-valuemin="1"
			aria-valuemax={quads.length}
			aria-valuenow={start + 1}
			aria-valuetext="{show(quad.q)}, score {fmt(quad.score)}"
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			onkeydown={onKeyDown}
		>
			{#each message as s, i}
				<div class="glyph" style="grid-column: {i + 1}">
					{#if s !== ' '}<Glyph code={s} />{/if}
				</div>
				<div
					class="letter"
					class:space={s === ' '}
					class:in={i >= start && i < start + 4}
					style="grid-column: {i + 1}"
				>
					{s === ' ' ? '␣' : text[i]}
				</div>
			{/each}

			{#if box}
				<div class="window {quad.kind}" style="left: {box.left}px; width: {box.width}px"></div>
			{/if}
		</div>
	</div>

	<div class="readout">
		<code class="chip {quad.kind}">{show(quad.q)}</code>
		<span>
			{quad.count === 0
				? 'never seen'
				: `seen ${quad.count.toLocaleString('en')} time${quad.count === 1 ? '' : 's'}`}
			in the English texts
		</span>
		<span class="score">quadgram score <strong>{fmt(quad.score)}</strong></span>
	</div>

	<figcaption>
		Hover or drag to slide the window. Adding up the scores of all {quads.length}
		quadgrams gives this solution a total score of <strong>{fmt(total)}</strong>.
	</figcaption>
</figure>

<style>
	figure {
		max-width: 600px;
		margin: 2rem auto;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	/* Coloured like the real panels, as in the figures above. */
	.panel {
		padding: 14px 12px;
		border-radius: 6px;
		background: #d3e2c9;
		color: #1a1f1c;
	}

	.grid {
		position: relative;
		display: grid;
		grid-template-columns: var(--cols);
		cursor: ew-resize;
		touch-action: pan-y; /* vertical swipes still scroll the page */
		user-select: none;
		-webkit-user-select: none;
		outline: none;
	}

	.glyph {
		grid-row: 1;
		display: flex;
		justify-content: center;
		padding: 6px 1px;
	}

	.glyph :global(svg) {
		width: 100%;
		max-width: 34px;
	}

	.letter {
		grid-row: 2;
		padding: 4px 0 6px;
		border-top: 1px solid rgba(26, 31, 28, 0.25);
		text-align: center;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 17px;
		font-weight: 600;
		opacity: 0.45;
		transition: opacity 0.15s;
	}

	.letter.in {
		opacity: 1;
	}

	.letter.space {
		font-size: 11px;
		font-weight: 400;
		line-height: 2.3;
	}

	.letter.space:not(.in) {
		opacity: 0.25;
	}

	/* The window: a coloured frame over four columns, gliding between positions. */
	.window {
		position: absolute;
		top: -6px;
		bottom: -4px;
		border: 3px solid var(--c);
		border-radius: 6px;
		background: color-mix(in srgb, var(--c) 18%, transparent);
		pointer-events: none;
		transition:
			left 0.15s ease-out,
			width 0.15s ease-out,
			border-color 0.2s,
			background-color 0.2s;
	}

	.grid:focus-visible .window {
		box-shadow: 0 0 0 2px #1a1f1c;
	}

	/* Darker than before so the frame shows up on the pale panel. */
	.common {
		--c: #138a5e;
	}

	.seen {
		--c: #7a7a72;
	}

	.never {
		--c: #e0571f;
	}

	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
		margin: 1rem 12px 0;
		font-size: 0.9rem;
	}

	.chip {
		padding: 2px 8px;
		border-radius: 4px;
		background: var(--c);
		color: #fff;
		font-size: 1rem;
		font-weight: 600;
		white-space: pre;
		transition: background-color 0.2s;
	}

	.score {
		margin-left: auto;
	}

	.score strong {
		font-variant-numeric: tabular-nums;
	}

	figcaption {
		margin: 0.75rem 12px 0;
		font-size: 0.85rem;
		color: var(--muted);
	}

	@media (max-width: 600px) {
		.panel {
			padding: 12px 6px;
		}

		.letter {
			font-size: 16px;
		}
	}
</style>
