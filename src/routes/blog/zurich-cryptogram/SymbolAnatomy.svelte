<script>
	// One big symbol with the three things its code is made of marked on it: the corner with the
	// thick gap, the height of the white line on the left, and on the right. Clicking a corner
	// letter or a height number draws that symbol instead.
	import { W, H, C, S, levelY, cornerGap, blackPath } from './glyph.js';

	let { code = 'D42' } = $props();

	let corner = $state(code[0]);
	let left = $state(+code[1]);
	let right = $state(+code[2]);
	const current = $derived(`${corner}${left}${right}`);

	// Layout, in SVG units: the symbol is drawn K times bigger, with room around it for labels.
	const K = 5;
	const GX = 80; // symbol's left edge
	const GY = 38; // symbol's top edge
	const VW = GX * 2 + W * K; // whole drawing
	const VH = GY + H * K + 40;
	const x = (u) => GX + u * K;
	const y = (u) => GY + u * K;

	const LEVELS = [4, 3, 2, 1];
	const CORNERS = {
		A: { x: x(0) - 18, y: y(0) - 14 },
		B: { x: x(W) + 18, y: y(0) - 14 },
		C: { x: x(0) - 18, y: y(H) + 22 },
		D: { x: x(W) + 18, y: y(H) + 22 }
	};

	const gap = $derived.by(() => {
		const [x0, x1, y0, y1] = cornerGap(corner, levelY(left), levelY(right));
		return { x: x(x0), y: y(y0), w: (x1 - x0) * K, h: (y1 - y0) * K };
	});

	// Keyboard users can pick with Enter or Space, like a button.
	const onKey = (pick) => (e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			pick();
		}
	};
</script>

<figure>
	<div class="panel">
		<svg viewBox="0 0 {VW} {VH}" role="img" aria-label="Symbol {current}, annotated">
			<!-- The symbol itself -->
			<path d={blackPath(current)} transform="translate({GX} {GY}) scale({K})" class="glyph" />

			<!-- The thick corner gap, outlined -->
			<rect x={gap.x} y={gap.y} width={gap.w} height={gap.h} class="mark" />

			<!-- Height scales: left side for the left line, right side for the right line -->
			{#each [['left', left, right, 0, C], ['right', right, left, C, W]] as [side, value, other, from, to]}
				{#each LEVELS as k}
					{@const ly = y(levelY(k))}
					{@const chosen = k === value}
					{@const blocked = k === other}
					{@const labelX = side === 'left' ? 28 : VW - 28}
					<g
						class="pick"
						class:chosen
						class:blocked
						role="button"
						tabindex={blocked ? -1 : 0}
						aria-label="{side} height {k}"
						aria-pressed={chosen}
						aria-disabled={blocked}
						onclick={() => !blocked && (side === 'left' ? (left = k) : (right = k))}
						onkeydown={onKey(() => !blocked && (side === 'left' ? (left = k) : (right = k)))}
					>
						<rect x={labelX - 20} y={ly - 16} width="40" height="32" class="hit" />
						<text x={labelX} y={ly} text-anchor="middle" dominant-baseline="central">{k}</text>
						<line
							x1={side === 'left' ? labelX + 14 : x(W) + 6}
							x2={side === 'left' ? x(0) - 6 : labelX - 14}
							y1={ly}
							y2={ly}
						/>
					</g>
					{#if chosen}
						<line x1={x(from)} x2={x(to)} y1={ly} y2={ly} class="mark" />
					{/if}
				{/each}
			{/each}

			<!-- Corner letters -->
			{#each Object.entries(CORNERS) as [name, pos]}
				<g
					class="pick"
					class:chosen={name === corner}
					role="button"
					tabindex="0"
					aria-label="corner {name}"
					aria-pressed={name === corner}
					onclick={() => (corner = name)}
					onkeydown={onKey(() => (corner = name))}
				>
					<circle cx={pos.x} cy={pos.y} r="15" class="ring" />
					<text x={pos.x} y={pos.y} text-anchor="middle" dominant-baseline="central">{name}</text>
				</g>
			{/each}
		</svg>

		<div class="code">
			<div><strong>{corner}</strong><span>corner</span></div>
			<div><strong>{left}</strong><span>left</span></div>
			<div><strong>{right}</strong><span>right</span></div>
		</div>
	</div>
	<figcaption>Click a corner letter or a height number to draw a different symbol.</figcaption>
</figure>

<style>
	figure {
		margin: 2rem 0;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	/* Coloured like the real panels, as in the other figures. */
	.panel {
		max-width: 340px;
		margin: 0 auto;
		padding: 12px 12px 16px;
		border-radius: 6px;
		background: #d3e2c9;
		color: #1a1f1c;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		font-family: inherit;
	}

	.glyph {
		fill: #1a1f1c;
	}

	/* Everything that marks the current code is the same red. */
	.mark {
		display: none; /* hidden for now, to try the figure without them; delete this line to bring them back */
		fill: none;
		stroke: #b3123f;
		stroke-width: 2.5;
		stroke-dasharray: 7 5;
	}

	.pick {
		cursor: pointer;
		outline: none;
	}

	.pick text {
		fill: rgba(26, 31, 28, 0.5);
		font-size: 19px;
		font-weight: 600;
		transition: fill 0.15s;
	}

	.pick line {
		stroke: rgba(26, 31, 28, 0.3);
		stroke-width: 1.5;
	}

	.pick .hit {
		fill: transparent;
	}

	.pick .ring {
		fill: transparent;
		stroke: transparent;
		stroke-width: 2.5;
	}

	.pick:hover text,
	.pick:focus-visible text {
		fill: #1a1f1c;
	}

	.pick.chosen text {
		fill: #b3123f;
		font-weight: 700;
	}

	.pick.chosen line {
		stroke: #b3123f;
		stroke-width: 2.5;
	}

	.pick.chosen .ring {
		stroke: #b3123f;
	}

	.pick:focus-visible .ring,
	.pick:focus-visible .hit {
		stroke: #1a1f1c;
		stroke-width: 1;
	}

	/* A height can't match the other side's (the two lines are never level). */
	.pick.blocked {
		cursor: default;
	}

	.pick.blocked text {
		fill: rgba(26, 31, 28, 0.18);
	}

	.pick.blocked line {
		stroke: rgba(26, 31, 28, 0.12);
	}

	/* The code, spelled out under the symbol. */
	.code {
		display: flex;
		justify-content: center;
		gap: 6px;
		margin-top: 6px;
	}

	.code div {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 52px;
	}

	.code strong {
		color: #b3123f;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 28px;
		line-height: 1.2;
	}

	.code span {
		font-size: 12px;
		opacity: 0.7;
	}

	figcaption {
		margin-top: 0.75rem;
		font-size: 0.85rem;
		text-align: center;
	}
</style>
