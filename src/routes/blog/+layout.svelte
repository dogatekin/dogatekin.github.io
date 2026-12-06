<script>
	let { children } = $props();
</script>

<article>
	{@render children?.()}
</article>

<style>
	article {
		width: 720px;
		max-width: 100%;
		margin: 0 auto;
	}

	article :global(img) {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 2rem auto;
	}

	article :global(figure img) {
		margin: 1rem auto;
	}

	article :global(figure) {
		max-width: 100%;
		height: auto;
		margin: 2rem 0;
		text-align: center;
	}

	article :global(figcaption) {
		color: var(--muted);
	}

	article :global(figure .video) {
		margin: 1rem auto;
	}

	article :global(#footnotes) {
		margin-top: 3rem;
	}

	/* Links that open in a new tab (see newTabLinks in mdsvex.config.js): the last word and the
	   icon stay on one line, and the icon takes the link's colour. It's pulled back over the
	   two spaces before it, so the link's underline runs on under it. */
	article :global(.new-tab) {
		white-space: nowrap;
	}

	/* The two spaces under the icon, widened to the icon's width plus a small gap. */
	article :global(.new-tab-gap) {
		letter-spacing: 0.22em;
	}

	article :global(.new-tab-icon) {
		display: inline-block;
		width: 0.62em;
		height: 0.62em;
		margin-left: -0.62em;
		vertical-align: 0;
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.2;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.75;
	}

	article :global(.sr-only) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	article :global(table) {
		margin: 1rem auto;
		border-spacing: 50px 0;
	}
</style>
