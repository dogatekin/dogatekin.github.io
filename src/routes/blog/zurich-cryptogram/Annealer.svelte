<script>
	// Simulated annealing on Panel 1, the same algorithm as solve.py in the cipher repo:
	// start from a random key, try random moves, keep improvements, and sometimes keep a worse
	// key too (often early on while the "temperature" is high, almost never at the end).
	import { onMount } from 'svelte';
	import { PANEL_1, SYMBOLS } from './panel1.js';
	import deQuadgrams from './data/quadgrams-de.json?url';
	import laQuadgrams from './data/quadgrams-la.json?url';

	let { lang = 'de', iterations = 30000 } = $props();

	const LANGUAGES = {
		de: { name: 'German', alphabet: 'abcdefghijklmnopqrstuvwxyzäöüß', url: deQuadgrams },
		la: { name: 'Latin', alphabet: 'abcdefghijklmnopqrstuvwxyz', url: laQuadgrams }
	};
	const { name, alphabet, url } = LANGUAGES[lang];

	// Letters as numbers: 0 is a space, 1..n the alphabet. Shown in upper case (ß has none).
	const LETTERS = [' ', ...alphabet];
	const BASE = LETTERS.length;
	const show = (l) => (l === 'ß' ? l : l.toUpperCase());

	// --- The cipher text ---------------------------------------------------------------------
	// Like solve.py's read_cipher: lines reversed (we read from inside the building), hyphens,
	// punctuation and line ends become spaces, runs of spaces collapse into one, and there's a
	// space at each end. Symbols become their index in SYMBOLS, spaces -1.
	// Blank lines stay (as empty lines) for display; they change nothing in the scoring.
	const lines = PANEL_1.trim()
		.split('\n')
		.map((line) => (line.trim() ? line.trim().split(/\s+/).reverse() : []));

	const seq = [-1];
	for (const line of lines) {
		for (const tok of line) {
			const s = SYMBOLS.indexOf(tok);
			if (s >= 0) seq.push(s);
			else if (seq.at(-1) !== -1) seq.push(-1);
		}
		if (seq.at(-1) !== -1) seq.push(-1);
	}

	// --- Quadgram scores ---------------------------------------------------------------------
	// One number per possible quadgram, indexed like a 4-digit number in base BASE.
	let table = null;
	let loadError = $state(false);

	async function loadTable() {
		const { total, quadgrams } = await (await fetch(url)).json();
		const floor = Math.log10(0.01 / total); // never-seen quadgrams, as in solve.py
		const t = new Float32Array(BASE ** 4).fill(floor);
		for (const entry of quadgrams.split('|')) {
			const q = entry.slice(0, 4);
			const idx = [...q].reduce((acc, ch) => acc * BASE + LETTERS.indexOf(ch), 0);
			t[idx] = Math.log10(+entry.slice(4) / total);
		}
		table = t;
	}

	function score(key) {
		let total = 0;
		let idx = 0;
		for (let i = 0; i < seq.length; i++) {
			const letter = seq[i] < 0 ? 0 : key[seq[i]];
			idx = (idx * BASE + letter) % BASE ** 4; // slide the window one character
			if (i >= 3) total += table[idx];
		}
		return total;
	}

	// --- The algorithm -----------------------------------------------------------------------
	const randomInt = (n) => Math.floor(Math.random() * n);

	let key; // key[symbol] = letter number
	let unused; // letter numbers no symbol has
	let current; // score of key
	let best; // { score, key }
	let iteration;

	function randomStart() {
		const pool = Array.from({ length: alphabet.length }, (_, i) => i + 1);
		for (let i = pool.length - 1; i > 0; i--) {
			const j = randomInt(i + 1);
			[pool[i], pool[j]] = [pool[j], pool[i]];
		}
		key = pool.slice(0, SYMBOLS.length);
		unused = pool.slice(SYMBOLS.length);
		iteration = 0;
		if (table) {
			current = score(key);
			best = { score: current, key: [...key] };
		}
	}

	const temperature = (it) => 20 * (1 - it / iterations) + 0.05;

	// Keep a worse key with probability exp(change / temperature): likely while hot, rare when cold.
	const accept = (change, temp) => change > 0 || Math.random() < Math.exp(change / temp);

	function step() {
		const temp = temperature(iteration);
		if (Math.random() < 0.5 || unused.length === 0) {
			// Move 1: swap the letters of two symbols.
			const a = randomInt(key.length);
			let b = randomInt(key.length - 1);
			if (b >= a) b++;
			[key[a], key[b]] = [key[b], key[a]];
			const next = score(key);
			if (accept(next - current, temp)) current = next;
			else [key[a], key[b]] = [key[b], key[a]];
		} else {
			// Move 2: give a symbol a letter no symbol has yet.
			const a = randomInt(key.length);
			const j = randomInt(unused.length);
			[key[a], unused[j]] = [unused[j], key[a]];
			const next = score(key);
			if (accept(next - current, temp)) current = next;
			else [key[a], unused[j]] = [unused[j], key[a]];
		}
		if (current > best.score) best = { score: current, key: [...key] };
		iteration++;
	}

	// --- Running it, a few iterations per animation frame ------------------------------------
	const SPEEDS = { Slow: 3, Normal: 40, Fast: 400 }; // iterations per frame (~60 a second)
	let speed = $state('Normal');
	let running = $state(false);
	let view = $state(null); // what's on screen: { text, score, best, iteration, temp, done }
	let history = $state([]); // [iteration, score] points for the plot
	let frame;

	function render() {
		const done = iteration >= iterations;
		const shown = done ? best.key : key; // at the end, show the best key found
		const scored = table !== null; // no scores until the statistics have loaded
		view = {
			text: lines.map((line) =>
				line
					.map((tok) => {
						const s = SYMBOLS.indexOf(tok);
						if (s >= 0) return show(LETTERS[shown[s]]);
						return tok === '-' ? ' ' : tok;
					})
					.join('') || ' ' // a space keeps an empty line's height
			),
			score: !scored ? undefined : done ? best.score : current,
			best: scored ? best.score : undefined,
			iteration,
			temp: temperature(Math.min(iteration, iterations)),
			done
		};
	}

	function tick() {
		for (let i = 0; i < SPEEDS[speed] && iteration < iterations; i++) step();
		// At most ~600 points on the plot, however slow it runs.
		if (iteration - history.at(-1)[0] >= iterations / 600 || iteration >= iterations) {
			history.push([iteration, current]);
		}
		render();
		if (iteration >= iterations) running = false;
		else frame = requestAnimationFrame(tick);
	}

	function start() {
		if (!table || running) return;
		if (iteration >= iterations) reset();
		running = true;
		frame = requestAnimationFrame(tick);
	}

	function pause() {
		running = false;
		cancelAnimationFrame(frame);
	}

	function reset() {
		pause();
		randomStart();
		history = table ? [[0, current]] : [];
		render();
	}

	onMount(() => {
		randomStart();
		render();
		loadTable()
			.then(() => reset())
			.catch(() => (loadError = true));
		return () => cancelAnimationFrame(frame);
	});

	// --- Plot ----------------------------------------------------------------------------------
	const W = 600;
	const H = 150;
	const PAD = { left: 64, right: 8, top: 10, bottom: 30 };

	const plot = $derived.by(() => {
		if (history.length < 1) return null;
		let lo = Infinity;
		let hi = -Infinity;
		for (const [, s] of history) {
			lo = Math.min(lo, s);
			hi = Math.max(hi, s);
		}
		if (hi - lo < 1) [lo, hi] = [lo - 1, hi + 1];
		const x = (it) => PAD.left + (it / iterations) * (W - PAD.left - PAD.right);
		const y = (s) => PAD.top + ((hi - s) / (hi - lo)) * (H - PAD.top - PAD.bottom);
		return {
			points: history.map(([it, s]) => `${x(it).toFixed(1)},${y(s).toFixed(1)}`).join(' '),
			ticks: [hi, (hi + lo) / 2, lo].map((v) => ({ v, y: y(v) }))
		};
	});

	const fmt = (x) => Math.round(x).toLocaleString('en').replace('-', '−');
</script>

<figure class="annealer">
	<div class="controls">
		{#if running}
			<button onclick={pause}>Pause</button>
		{:else}
			<button onclick={start} disabled={!view?.score && view?.score !== 0}>
				{view?.done ? 'Run again' : view?.iteration ? 'Resume' : 'Start'}
			</button>
		{/if}
		<label>
			Speed
			<select bind:value={speed}>
				{#each Object.keys(SPEEDS) as s}<option>{s}</option>{/each}
			</select>
		</label>
	</div>

	{#if view}
		<div class="stats">
			<span>iteration <strong>{view.iteration.toLocaleString('en')}</strong> / {iterations.toLocaleString('en')}</span>
			{#if view.score !== undefined}
				<span>{view.done ? 'best score' : 'score'} <strong>{fmt(view.score)}</strong></span>
			{:else if loadError}
				<span>couldn't load the {name} statistics</span>
			{:else}
				<span>loading {name} statistics…</span>
			{/if}
		</div>

		<div class="text">
			{#each view.text as line}<div>{line}</div>{/each}
		</div>
	{/if}

	{#if plot}
		<svg class="plot" viewBox="0 0 {W} {H}" role="img" aria-label="Score over iterations">
			{#each plot.ticks as t}
				<line x1={PAD.left} x2={W - PAD.right} y1={t.y} y2={t.y} class="grid" />
				<text x={PAD.left - 6} y={t.y} class="tick" text-anchor="end" dominant-baseline="middle"
					>{fmt(t.v)}</text
				>
			{/each}
			<text x={PAD.left} y={H - 4} class="tick">0</text>
			<text x={W - PAD.right} y={H - 4} class="tick" text-anchor="end"
				>{iterations.toLocaleString('en')} iterations</text
			>
			<polyline points={plot.points} class="line" />
		</svg>
	{/if}
</figure>

<style>
	.annealer {
		margin: 2rem 0;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 8px;
		margin-bottom: 0.75rem;
		font-size: 0.85rem;
	}

	button,
	select {
		font: inherit;
		color: var(--primary);
		background: var(--tag-bg);
		border: 1px solid var(--card-bg);
		border-radius: 4px;
		padding: 4px 12px;
		cursor: pointer;
	}

	select {
		padding: 3px 6px;
		margin-left: 4px;
	}

	button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.stats {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 18px;
		margin-bottom: 0.75rem;
		font-size: 0.85rem;
		color: var(--muted);
	}

	.stats strong {
		color: var(--primary);
		font-variant-numeric: tabular-nums;
	}

	/* The decrypted panel, read left to right, styled like the plaques for the decoded text
	   further down: Roman-style capitals on pale green in a thin inset frame.
	   Scrolls sideways on narrow screens. */
	.text {
		box-sizing: border-box;
		/* A fixed width: letters have different widths in this font, so a box sized to the
		   text would jump around while the letters change. */
		width: 460px;
		max-width: 100%;
		margin: 0 auto;
		padding: 1.5rem 2rem;
		overflow-x: auto;
		border-radius: 6px;
		background: #d3e2c9;
		box-shadow:
			inset 0 0 0 8px #d3e2c9,
			inset 0 0 0 9px rgba(26, 31, 28, 0.45);
		color: #1a1f1c;
		text-align: left;
		font-family: 'Trajan Pro', Cinzel, 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
		font-size: 17px;
		line-height: 1.75;
		letter-spacing: 0.14em;
		white-space: pre;
	}

	@media (max-width: 600px) {
		.text {
			padding: 1.25rem 1.25rem;
			font-size: 15px;
			letter-spacing: 0.08em;
		}
	}

	.plot {
		display: block;
		width: 100%;
		max-width: 520px;
		margin: 1rem auto 0;
	}

	.grid {
		stroke: var(--card-bg);
		stroke-width: 1;
	}

	.tick {
		fill: var(--muted);
		font-size: 17px;
		font-variant-numeric: tabular-nums;
	}

	.line {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2;
		stroke-linejoin: round;
	}
</style>
