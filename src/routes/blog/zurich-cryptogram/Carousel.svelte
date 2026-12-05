<script>
	// A row of slides that scrolls sideways and snaps to each slide, with previous/next buttons
	// and a counter underneath. The slides are whatever is put inside; each one sets its own
	// width and scroll-snap-align.
	import { onMount } from 'svelte';

	let { label = 'slide', children } = $props();

	let track;
	let count = $state(0);
	let current = $state(0);

	onMount(() => (count = track.children.length));

	// Where the track has to scroll to for slide i to sit where it snaps, following the slide's
	// own scroll-snap-align (and as far as the track can go, at the ends).
	function snapLeft(i) {
		const el = track.children[i];
		const align = getComputedStyle(el).scrollSnapAlign.split(' ').pop();
		const offset = track.scrollLeft + el.getBoundingClientRect().left - track.getBoundingClientRect().left;
		const spare = track.clientWidth - el.offsetWidth;
		const left = offset - (align === 'center' ? spare / 2 : align === 'end' ? spare : 0);
		return Math.max(0, Math.min(track.scrollWidth - track.clientWidth, left));
	}

	// The slide closest to where the track is now.
	function nearest() {
		let best = 0;
		for (let i = 1; i < count; i++) {
			if (Math.abs(snapLeft(i) - track.scrollLeft) < Math.abs(snapLeft(best) - track.scrollLeft)) best = i;
		}
		return best;
	}

	// While a button scroll is under way the counter already shows where it's going, so scroll
	// events don't move it back and forth on the way.
	let moving = false;
	let settle;

	function onScroll() {
		clearTimeout(settle);
		settle = setTimeout(() => {
			if (moving) {
				moving = false;
				track.style.scrollSnapType = '';
			}
			current = nearest();
		}, 120);
		if (!moving) current = nearest();
	}

	function go(i) {
		i = Math.max(0, Math.min(count - 1, i));
		current = i;
		moving = true;
		// Smooth-scrolling a snapping track can snap straight back (Safari), so snapping is off
		// during the move and back on once the track has stopped, right on a snap point.
		track.style.scrollSnapType = 'none';
		track.scrollTo({ left: snapLeft(i), behavior: 'smooth' });
		onScroll();
	}
</script>

<div class="track" bind:this={track} onscroll={onScroll}>
	{@render children()}
</div>

{#if count > 1}
	<div class="nav">
		<button onclick={() => go(current - 1)} disabled={current === 0} aria-label="Previous {label}">‹</button>
		<span>{current + 1} / {count}</span>
		<button onclick={() => go(current + 1)} disabled={current === count - 1} aria-label="Next {label}">›</button>
	</div>
{/if}

<style>
	.track {
		display: flex;
		gap: 1rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: 0.5rem;
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
	}

	.nav {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 1rem;
		margin: 0.25rem 0 1.5rem;
		font-size: 0.85rem;
	}

	.nav button {
		width: 2rem;
		height: 2rem;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: none;
		color: inherit;
		font-size: 1.2rem;
		line-height: 1;
		cursor: pointer;
	}

	.nav button:disabled {
		opacity: 0.3;
		cursor: default;
	}
</style>
