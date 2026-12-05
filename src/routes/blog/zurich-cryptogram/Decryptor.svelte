<script>
	import { PANEL_1 } from './panel1.js';

	let { text = PANEL_1, startOpen = false } = $props();

	// Hidden behind a button by default; the letters typed so far stay when it's hidden again.
	let open = $state(startOpen);
	const id = 'decryptor-lines';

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
	const inputs = $state([]); // the input boxes, filled in by bind:this when the decryptor is open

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
		else if (e.key === 'Backspace') {
			// Like a crossword: clear this box, or if it's already empty, go back and clear that one.
			let target = cell;
			if (!key[cell.sym] && cell.idx > 0) {
				target = cells[cell.idx - 1];
				inputs[target.idx].focus();
			}
			delete key[target.sym];
		} else return;
		e.preventDefault();
	}

	function onFocus(e, cell) {
		active = cell.sym;
		e.target.select();
	}
</script>

<div class="decryptor" class:open>
	<div class="toolbar">
		<button class="toggle" aria-expanded={open} aria-controls={id} onclick={() => (open = !open)}>
			<span class="chevron" aria-hidden="true">▸</span>
			{open ? 'Hide the decryptor' : 'Open the decryptor'}
		</button>
		{#if open}
			<span class="count">{assigned} / {symbolCount} symbols assigned</span>
			<button class="reset" onclick={() => (key = {})} disabled={assigned === 0}>Reset</button>
		{:else if assigned > 0}
			<span class="count">{assigned} / {symbolCount} symbols assigned</span>
		{/if}
	</div>

	{#if open}
	<div class="lines" {id}>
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
	{/if}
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
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 16px;
		font-size: 14px;
		color: var(--muted);
	}

	.open .toolbar {
		margin-bottom: 12px;
	}

	/* Count in the middle, Reset on the right. */
	.count {
		flex: 1;
		text-align: center;
	}

	.toggle {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.chevron {
		display: inline-block;
		transition: transform 0.15s;
	}

	.open .chevron {
		transform: rotate(90deg);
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

	/* Lines never wrap, so they keep the panel's layout; on narrow screens they scroll sideways. */
	.lines {
		overflow-x: auto;
	}

	/* Left-aligned, read left to right. */
	.row {
		display: flex;
		width: max-content;
		column-gap: 22px;
		margin-bottom: 10px;
	}

	.word {
		display: flex;
		gap: 2px;
	}

	.gap {
		height: 22px;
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

		/* Toggle and Reset on the first line, the count under them. */
		.reset {
			margin-left: auto;
		}

		.count {
			order: 3;
			flex-basis: 100%;
			text-align: left;
		}

		.row {
			column-gap: 16px;
		}

		.cell {
			width: 27px;
		}
	}
</style>
