<script>
	// The page's tab title plus the tags that control how a link to it looks when shared
	// (link previews in messaging apps, social media, search results). Put one on every page:
	//
	//   <Meta title="Blog" />
	//   <Meta {title} description="…" image={cover} tabTitle="Doga Tekin on Spirals" />
	//
	// title       the page's own title, shown in previews
	// description one or two sentences shown under the title in previews
	// image       an image imported in the page (import cover from './assets/cover.png') or a
	//             path in static/ ('/home.png'); about 1200 × 630 works best for previews
	// tabTitle    the browser tab's title, if it should differ from the preview title
	import { page } from '$app/state';

	const SITE = 'https://www.dogatekin.com';
	const NAME = 'Doga Tekin';

	let {
		title = NAME,
		description = "Doga Tekin's website.",
		image = '/home.png',
		tabTitle = title,
		type = 'website'
	} = $props();

	// Previews need full addresses, not paths.
	const absolute = (path) => (/^https?:\/\//.test(path) ? path : SITE + path);
	const url = $derived(SITE + page.url.pathname);
	const imageUrl = $derived(absolute(image));
	// The default picture is square-ish, so it gets the small preview; any other gets the big one.
	const card = $derived(image === '/home.png' ? 'summary' : 'summary_large_image');
</script>

<svelte:head>
	<title>{tabTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />

	<meta property="og:site_name" content={NAME} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={imageUrl} />

	<meta name="twitter:card" content={card} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
</svelte:head>
