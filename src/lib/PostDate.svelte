<script>
	// The date under a blog post's title, from the post's front matter ('2021-05-07'), written
	// like the dates on the blog page ("07 May 2021"). Shows nothing if the post has no date.
	let { date } = $props();

	const shown = $derived(
		date
			? new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
					day: '2-digit',
					month: 'long',
					year: 'numeric',
					timeZone: 'UTC'
				})
			: ''
	);
</script>

{#if date}
	<p class="post-date"><time datetime={date}>{shown}</time></p>
{/if}

<style>
	.post-date {
		margin-top: -0.75rem;
		color: var(--muted);
		font-size: 0.9rem;
		text-align: center;
	}
</style>
