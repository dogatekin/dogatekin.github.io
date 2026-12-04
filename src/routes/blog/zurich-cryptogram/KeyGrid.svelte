<script>
	// The green "panel" showing a candidate key: each symbol with its letter underneath.
	// When letters change, each letter flies from its old spot to its new one.
	import { crossfade, fade } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import Glyph from './Glyph.svelte';
	import { SYMBOLS, ALPHABET, FLY_MS } from './panel1.js';

	let {
		letters, // one letter per symbol, in SYMBOLS order
		highlight = [], // letters to highlight, wherever they are
		showUnused = false, // also show the letters no symbol is using
		alphabet = ALPHABET, // all the letters a symbol could have
		fly = true // animate letters moving; off when they change many times a second
	} = $props();

	const [send, receive] = crossfade({
		duration: () => (fly ? FLY_MS : 0),
		fallback: (node) => fade(node, { duration: fly ? 200 : 0 })
	});

	const unused = $derived(alphabet.filter((l) => !letters.includes(l)));
</script>

<div class="panel">
	<div class="grid">
		{#each SYMBOLS as code, i}
			<div class="pair" class:hl={highlight.includes(letters[i])} title={code}>
				<Glyph {code} />
				<!-- A one-item keyed list, so each letter element keeps its own letter while it flies
				     out (reading letters[i] there would already give the new letter). -->
				<span class="letter">
					{#each [letters[i]] as l (l)}
						<span in:receive={{ key: l }} out:send={{ key: l }}>{l}</span>
					{/each}
				</span>
			</div>
		{/each}
	</div>

	{#if showUnused}
		<div class="unused">
			<span class="label">Unused</span>
			{#each unused as l (l)}
				<span
					class="chip"
					class:hl={highlight.includes(l)}
					in:receive={{ key: l }}
					out:send={{ key: l }}
					animate:flip={{ duration: fly ? 300 : 0 }}>{l}</span
				>
			{/each}
		</div>
	{/if}
</div>

<style>
	/* Coloured like the real panels (dark symbols on pale green) in both themes. */
	.panel {
		max-width: 520px;
		margin: 0 auto;
		padding: 18px 16px 14px;
		border-radius: 6px;
		background: #d3e2c9;
		color: #1a1f1c;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	/* 11 columns gives two even rows for the 22 symbols, and still fits a phone. */
	.grid {
		display: grid;
		grid-template-columns: repeat(11, minmax(0, 1fr));
		gap: 16px 6px;
	}

	.pair {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 3px 0;
		border-radius: 4px;
		transition: background-color 0.3s;
	}

	.pair :global(svg) {
		width: 100%;
		max-width: 34px;
	}

	/* Old and new letter overlap while one flies out and the other flies in. */
	.letter {
		display: grid;
		width: 100%;
		padding-top: 4px;
		border-top: 1px solid rgba(26, 31, 28, 0.25);
		text-align: center;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 18px;
		font-weight: 600;
	}

	.letter > span {
		grid-area: 1 / 1;
	}

	/* Symbols stay black like on the panel; only the background and letter change. */
	.hl {
		background: rgba(255, 255, 255, 0.55);
	}

	.hl .letter,
	.chip.hl {
		color: #b3123f;
	}

	.unused {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 16px;
		padding-top: 12px;
		border-top: 1px dashed rgba(26, 31, 28, 0.35);
		font-family: ui-monospace, Menlo, Consolas, monospace;
	}

	.label {
		margin-right: 6px;
		font-size: 13px;
		opacity: 0.75;
	}

	.chip {
		width: 24px;
		text-align: center;
		font-size: 18px;
		font-weight: 600;
		border-radius: 4px;
		transition: background-color 0.3s;
	}

	@media (max-width: 600px) {
		.panel {
			padding: 12px 8px 10px;
		}

		.grid {
			gap: 12px 4px;
		}
	}
</style>
