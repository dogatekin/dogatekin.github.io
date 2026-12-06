import { defineMDSveXConfig as defineConfig } from 'mdsvex';
import remarkMath from 'remark-math'
import rehypeKatexSvelte from "rehype-katex-svelte";
import relativeImages from "mdsvex-relative-images";

// Opens a post's links to other sites in new tabs, for posts that ask for it in their front
// matter with `newTabLinks: true`. Links within the site (and #anchors) stay in the same tab.
function newTabLinks() {
	const external = (href) =>
		/^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?dogatekin\.com(\/|$)/.test(href);
	const visit = (node) => {
		if (node.type === 'element' && node.tagName === 'a' && external(node.properties?.href ?? '')) {
			node.properties.target = '_blank';
			node.properties.rel = ['noopener', 'noreferrer'];
		}
		node.children?.forEach(visit);
	};
	return (tree, file) => {
		if (file.data.fm?.newTabLinks) visit(tree);
	};
}

const config = defineConfig({
	extensions: ['.svelte.md', '.md', '.svx'],

	smartypants: {
		dashes: 'oldschool'
	},

	remarkPlugins: [relativeImages, remarkMath],
	rehypePlugins: [rehypeKatexSvelte, newTabLinks]
});

export default config;
