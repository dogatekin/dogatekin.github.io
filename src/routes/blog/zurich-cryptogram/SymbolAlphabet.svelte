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
</script>

<figure>
	<div class="panel">
		<div class="grid">
			<div class="corner-head"></div>
			{#each PAIRS as pair}
				<div class="col-head">{pair}</div>
			{/each}

			{#each ROWS as row}
				<div class="row-head">{row.corner}</div>
				{#each PAIRS as pair, i}
					{@const letter = row.letters[i]}
					{#if letter}
						<div
							class="cell"
							class:predicted={PREDICTED.has(letter)}
							title="{row.corner}{pair}"
						>
							<Glyph code="{row.corner}{pair}" />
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
