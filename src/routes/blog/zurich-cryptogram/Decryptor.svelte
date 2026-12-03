<script>
	// Panel 1, one panel line per line. "-" separates words, a blank line is a gap.
	const PANEL_1 = `
C31 C23 D21 D31 C42 D21 - A32 D42 - C31 C23 D21 A13 C42 C31 A12
A12 C31 A31 A42 C31 - C13 A42 C31 A12 C23 D42 D12 C31 A31 A42 A32
A42 A12 A12 A42 C31 - C13 A42 A31 C43 A32 C42 A42 A12 C23 C43 D12
A12 D21 A12 C43 C42 A42 D31 D21 D13 - A12 D21 C42 C42 C31
C31 D32 C23 A42 C13 - A31 C43 A42 A32 A32 D21 A42 A21
. C24 - C43 C13 C31 A31 C24 - B21 D42 - A12 D42 A32 D21 A32 D42 D21
D21 A32 D42 C13 - A12 C31 C23 C43 A12 D21 C23 - C31 C31 D32 C31 A13 C43
C43 A31 D31 C31 C42 - C23 C43 D42 A12 C43 C21 C24 A31 C43 C13
D21 A31 A42 A32 C24 C31 A31 D12 A12 - A12 C23 D42 C31 A31 A42 D21 C21
D21 D12 C31 C21 C24 D21 A31 D23 C43 A32 C24 B31 A31 D12
C31 D12 D21 D23 D21 A12 - C13 A42 D12 - D21 C23 D23 D21 C13
A12 A42 A12 A31 A42 - A32 C31 B21 C23 C31 D13 D13 D42 - D42 A32 D21 A32
. A31 D42 D31 A42 A31 - A12 A42 A32 D21 D42 D31

A13 B21 C13 C13 - C31 C23 C31 C13 C43 D32 - C43 C23 C23 D21
`;

	let { text = PANEL_1 } = $props();

	// Parse into rows -> words -> tokens. Symbols get a running index so we can move focus between them.
	// Each line is reversed, since we assume we're seeing the text mirrored from outside the building.
	const cells = [];
	const rows = text
		.trim()
		.split('\n')
		.map((line) => {
			if (line.trim() === '') return null;
			const words = [[]];
			for (const tok of line.trim().split(/\s+/).reverse()) {
				if (tok === '-') {
					words.push([]);
				} else if (/^[A-D][1-4][1-4]$/.test(tok)) {
					const cell = { sym: tok, idx: cells.length };
					cells.push(cell);
					words.at(-1).push(cell);
				} else {
					words.at(-1).push({ punct: tok });
				}
			}
			return words;
		});
	const symbolCount = new Set(cells.map((c) => c.sym)).size;

	let key = $state({}); // symbol -> letter
	let active = $state(null); // symbol of the focused box
	const inputs = [];

	const assigned = $derived(Object.keys(key).length);
	// Letters given to more than one symbol, so they can be flagged.
	const duplicates = $derived.by(() => {
		const seen = new Set();
		const dup = new Set();
		for (const letter of Object.values(key)) (seen.has(letter) ? dup : seen).add(letter);
		return dup;
	});

	function onInput(e, cell) {
		const letter = e.target.value.slice(-1).toUpperCase();
		if (/\p{L}/u.test(letter)) {
			key[cell.sym] = letter;
			inputs[cell.idx + 1]?.focus();
		} else {
			delete key[cell.sym];
		}
		e.target.value = key[cell.sym] ?? '';
	}

	function onKeydown(e, cell) {
		if (e.key === 'ArrowRight') inputs[cell.idx + 1]?.focus();
		else if (e.key === 'ArrowLeft') inputs[cell.idx - 1]?.focus();
		else return;
		e.preventDefault();
	}

	function onFocus(e, cell) {
		active = cell.sym;
		e.target.select();
	}
</script>

<div class="decryptor">
	<div class="toolbar">
		<span>{assigned} / {symbolCount} symbols assigned</span>
		<button onclick={() => (key = {})} disabled={assigned === 0}>Reset</button>
	</div>

	{#each rows as row}
		{#if row}
			<div class="row">
				{#each row as word}
					<div class="word">
						{#each word as cell}
							{#if cell.punct}
								<span class="punct">{cell.punct}</span>
							{:else}
								<label
									class="cell"
									class:active={cell.sym === active}
									class:dup={duplicates.has(key[cell.sym])}
								>
									<input
										bind:this={inputs[cell.idx]}
										value={key[cell.sym] ?? ''}
										oninput={(e) => onInput(e, cell)}
										onkeydown={(e) => onKeydown(e, cell)}
										onfocus={(e) => onFocus(e, cell)}
										onblur={() => (active = null)}
										aria-label="Letter for symbol {cell.sym}"
										autocomplete="off"
										autocapitalize="characters"
										spellcheck="false"
									/>
									<small>{cell.sym}</small>
								</label>
							{/if}
						{/each}
					</div>
				{/each}
			</div>
		{:else}
			<div class="gap"></div>
		{/if}
	{/each}
</div>

<style>
	.decryptor {
		margin: 2rem 0;
		padding: 12px;
		border: 1px solid var(--card-bg);
		border-radius: 8px;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	.toolbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 12px;
		font-size: 14px;
		color: var(--muted);
	}

	button {
		font: inherit;
		color: var(--primary);
		background: var(--tag-bg);
		border: 1px solid var(--card-bg);
		border-radius: 4px;
		padding: 4px 12px;
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	/* Left-aligned, read left to right; words wrap onto new lines on small screens. */
	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-start;
		column-gap: 14px;
		row-gap: 6px;
		margin-bottom: 6px;
	}

	/* Words move to the next line whole; only a word wider than the line itself wraps. */
	.word {
		display: flex;
		flex-wrap: wrap;
		flex-shrink: 0;
		max-width: 100%;
		justify-content: flex-start;
		gap: 2px;
	}

	.gap {
		height: 18px;
	}

	.cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 32px;
	}

	/* 16px stops iOS from zooming the page when a box is tapped. */
	.cell input {
		box-sizing: border-box;
		width: 100%;
		height: 30px;
		padding: 0;
		font: inherit;
		font-size: 16px;
		text-align: center;
		text-transform: uppercase;
		color: var(--primary);
		background: var(--bg);
		border: 1px solid var(--card-bg);
		border-radius: 4px;
		caret-color: transparent;
	}

	.cell input:focus {
		outline: 2px solid var(--accent);
		outline-offset: -1px;
	}

	.cell.active input {
		background: var(--tag-bg);
		border-color: var(--accent);
	}

	.cell.dup input {
		color: var(--accent);
	}

	.cell small {
		font-size: 10px;
		color: var(--muted);
	}

	.punct {
		width: 12px;
		height: 30px;
		line-height: 30px;
		text-align: center;
		font-size: 16px;
	}

	@media (max-width: 600px) {
		.decryptor {
			padding: 8px;
		}

		.row {
			column-gap: 10px;
		}

		.cell {
			width: 27px;
		}
	}
</style>
