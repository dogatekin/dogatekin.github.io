<script>
	// The solved key, laid out the way the alphabet runs through the symbols: one row per
	// corner, one column per pair of heights (left, right). Reading the rows in order
	// D, C, A, B spells the modern alphabet, J, K and W included.
	import Glyph from './Glyph.svelte';

	const PAIRS = ['21', '31', '12', '32', '42', '13', '23', '43', '24'];
	const ROWS = [
		{ corner: 'D', letters: 'ABCDEFG' },
		{ corner: 'C', letters: 'HIJKLMNOP' },
		{ corner: 'A', letters: 'QRSTUVW' },
		{ corner: 'B', letters: 'XYZ' }
	];

	// Letters never seen on any panel. Their slots are implied by the order of the others
	// (L sits two columns after I; W follows V), so their symbols are predicted, not seen.
	const PREDICTED = new Set(['J', 'K', 'W']);

	// Seen from inside the building every symbol is mirrored: the thick gap moves to the other
	// side (A<->B, C<->D) and the left and right heights swap. The column order doesn't change,
	// but read from inside it becomes plain ascending order.
	const MIRROR = { A: 'B', B: 'A', C: 'D', D: 'C' };
	const mirrorCode = (code) => MIRROR[code[0]] + code[2] + code[1];

	let inside = $state(false);
</script>

<figure>
	<div class="view" role="group" aria-label="Viewpoint">
		<button aria-pressed={!inside} onclick={() => (inside = false)}>Outside view</button>
		<button aria-pressed={inside} onclick={() => (inside = true)}>Inside view</button>
	</div>

	<div class="panel" class:inside>
		<div class="grid">
			<div class="corner-head"></div>
			{#each PAIRS as pair}
				<!-- The two digits trade places when the view flips. -->
				<div class="col-head" aria-label={inside ? pair[1] + pair[0] : pair}>
					<span class="digit first" aria-hidden="true">{pair[0]}</span><span
						class="digit second"
						aria-hidden="true">{pair[1]}</span
					>
				</div>
			{/each}

			{#each ROWS as row, r}
				<div class="row-head">
					{#key inside}<span class="corner">{inside ? MIRROR[row.corner] : row.corner}</span>{/key}
				</div>
				{#each PAIRS as pair, i}
					{@const letter = row.letters[i]}
					{@const code = row.corner + pair}
					{#if letter}
						<div
							class="cell"
							class:predicted={PREDICTED.has(letter)}
							title={inside ? mirrorCode(code) : code}
							style:--order={r + i}
						>
							<div class="glyph"><Glyph {code} /></div>
							<span class="letter">{letter}</span>
						</div>
					{:else}
						<div class="cell empty"></div>
					{/if}
				{/each}
			{/each}
		</div>
	</div>
	<figcaption>
		Faded symbols (J, K, W) never appear on the panels but their places are implied by the
		ordering of the other letters.
	</figcaption>
</figure>

<style>
	figure {
		margin: 2rem 0;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	/* Outside / inside switch. */
	.view {
		display: flex;
		justify-content: center;
		margin-bottom: 0.75rem;
	}

	.view button {
		font: inherit;
		font-size: 0.85rem;
		padding: 4px 14px;
		color: var(--primary);
		background: none;
		border: 1px solid var(--card-bg);
		cursor: pointer;
	}

	.view button:first-child {
		border-radius: 4px 0 0 4px;
	}

	.view button:last-child {
		border-left: none;
		border-radius: 0 4px 4px 0;
	}

	.view button[aria-pressed='true'] {
		background: var(--tag-bg);
		border-color: var(--accent);
	}

	/* Coloured like the real panels, as in the other figures. */
	.panel {
		width: fit-content;
		max-width: 100%;
		margin: 0 auto;
		padding: 14px 16px 16px 10px;
		overflow-x: auto;
		border-radius: 6px;
		background: #d3e2c9;
		color: #1a1f1c;
	}

	.grid {
		display: grid;
		grid-template-columns: 22px repeat(9, 40px);
		gap: 10px 6px;
		align-items: end;
	}

	.col-head,
	.row-head {
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 13px;
		opacity: 0.6;
		text-align: center;
	}

	.row-head {
		align-self: center;
		font-size: 15px;
		font-weight: 700;
		opacity: 0.8;
	}

	.cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}

	.cell :global(svg) {
		width: 30px;
	}

	/* Turned over like a cutout seen from the other side, in a wave across the grid. */
	.glyph {
		transform: perspective(200px) rotateY(0deg);
		transition: transform 0.6s ease-in-out;
		transition-delay: calc(var(--order) * 40ms);
	}

	.inside .glyph {
		transform: perspective(200px) rotateY(180deg);
	}

	.col-head {
		white-space: nowrap;
	}

	.digit {
		display: inline-block;
		transition: transform 0.5s ease-in-out 0.3s;
	}

	.inside .digit.first {
		transform: translateX(1ch);
	}

	.inside .digit.second {
		transform: translateX(-1ch);
	}

	.inside .col-head {
		opacity: 0.9;
	}

	.corner {
		display: inline-block;
		animation: fade-in 0.5s ease-in-out;
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.glyph,
		.digit {
			transition: none;
		}

		.corner {
			animation: none;
		}
	}

	.letter {
		width: 100%;
		padding-top: 3px;
		border-top: 1px solid rgba(26, 31, 28, 0.25);
		text-align: center;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 17px;
		font-weight: 600;
	}

	.predicted :global(svg) {
		opacity: 0.3;
	}

	.predicted .letter {
		opacity: 0.45;
		border-top-style: dashed;
	}

	figcaption {
		max-width: 520px;
		margin: 0.75rem auto 0;
		font-size: 0.85rem;
		text-align: center;
	}

	@media (max-width: 600px) {
		.panel {
			padding: 10px 8px 12px 4px;
		}

		.grid {
			grid-template-columns: 16px repeat(9, minmax(0, 30px));
			gap: 8px 3px;
		}

		.cell :global(svg) {
			width: 100%;
			max-width: 24px;
		}

		.letter {
			font-size: 14px;
		}

		.col-head {
			font-size: 11px;
		}
	}
</style>
