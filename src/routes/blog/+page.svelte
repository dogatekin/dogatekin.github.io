<script>
	import Meta from '$lib/Meta.svelte';
	import Post from '$lib/Post.svelte';
	import { base } from '$app/paths';
</script>

<Meta title="Doga Tekin | Blog" description="Doga Tekin's blog." image="/og/blog.png" />

<h1>Blog</h1>

<Post
	title="Cracking the cryptogram in a Zürich law firm's window"
	link="{base}/blog/zurich-cryptogram"
	desc="A Zürich law firm's office windows display some cryptic symbols. What do they mean?"
	tags={['Puzzles', 'Cryptography']}
	date="06 December 2026"
/>

<Post
	title="4-layer-deep acting"
	link="{base}/blog/4-layer-deep-acting"
	desc="Acting as a character who is acting as a character who is acting as a character who is acting as a character."
	tags={['Games', 'Movies']}
	date="19 July 2026"
/>

<Post
	title="Critique of a frustrating puzzle in Solvimus"
	link="{base}/blog/solvimus-grey-spectrum-critique"
	desc="Continuing my series of diving into game design analysis whenever a game sufficiently frustrates me."
	tags={['Games', 'Game Design']}
	date="17 December 2025"
/>

<Post
	title="Learning JAX by implementing a simple language model"
	link="{base}/blog/makemore-jax"
	desc="Re-implementing makemore, Andrej Karpathy's simple implementation of a language model, in JAX."
	tags={['Machine Learning', 'Python']}
	date="25 April 2023"
/>

<Post
	title="The Hypnotic World of Degenerate Spirals"
	link="{base}/blog/hypnotic-degenerate-spirals"
	desc="An exploration of spirals and the interesting patterns produced when we fail to properly draw them
with code."
	tags={['Interactive', 'Exploration']}
	date="07 May 2021"
/>

<Post
	title="Actually good mobile games"
	link="{base}/blog/good-mobile-games"
	desc="Great games that I think stand out among the growing number of disappointing mobile titles."
	tags={['Games', 'Recommendations']}
	date="07 February 2021"
/>

<Post
	title="Frustration in Hollow Knight and Celeste"
	link="{base}/blog/game-frustration"
	desc="An analysis of how two of my favourite games manage (or fail to manage) player frustration."
	tags={['Games', 'Game Design']}
	date="07 August 2020"
/>
