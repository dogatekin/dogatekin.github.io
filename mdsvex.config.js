import { defineMDSveXConfig as defineConfig } from 'mdsvex';
import remarkMath from 'remark-math'
import rehypeKatexSvelte from "rehype-katex-svelte";
import relativeImages from "mdsvex-relative-images";

// Opens a post's links to other sites in new tabs, for posts that ask for it in their front
// matter with `newTabLinks: true`. Links within the site (and #anchors) stay in the same tab.
// Each such link ends in a small icon (styled in src/routes/blog/+layout.svelte), and screen
// readers hear "(opens in a new tab)".
function newTabLinks() {
	const external = (href) =>
		/^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?dogatekin\.com(\/|$)/.test(href);

	const text = (value) => ({ type: 'text', value });
	const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });

	// The usual "opens elsewhere" icon: an arrow leaving a box through its top-right corner.
	const arrow = () =>
		el('svg', { className: ['new-tab-icon'], viewBox: '2.75 2.75 10.5 10.5', ariaHidden: 'true', focusable: 'false' }, [
			el('path', { d: 'M7 3.5H4.5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9' }),
			el('path', { d: 'M9.5 3.5h3v3M12.5 3.5 7.5 8.5' })
		]);

	// The icon is glued to the link's last word so it never wraps onto a line by itself. It sits
	// on top of two non-breaking spaces: underlines skip images but not spaces, so the link's
	// underline runs on under the icon.
	function addArrow(a) {
		const last = a.children.at(-1);
		let glued;
		if (last?.type === 'text') {
			const [, before, word] = last.value.match(/^([\s\S]*?)(\S*)\s*$/);
			a.children.splice(-1, 1, ...(before ? [text(before)] : []));
			glued = [text(word)];
		} else {
			glued = last ? [a.children.pop()] : [];
		}
		a.children.push(
			el('span', { className: ['new-tab'] }, [...glued, el('span', { className: ['new-tab-gap'] }, [text('\u00a0\u00a0')]), arrow()]),
			el('span', { className: ['sr-only'] }, [text('\u00a0(opens in a new tab)')])
		);
	}

	const visit = (node) => {
		if (node.type === 'element' && node.tagName === 'a' && external(node.properties?.href ?? '')) {
			node.properties.target = '_blank';
			node.properties.rel = ['noopener', 'noreferrer'];
			addArrow(node);
			return;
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
