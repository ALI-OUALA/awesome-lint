import {lintRule} from 'unified-lint-rule';
import {visit} from 'unist-util-visit';

const badgeSourceUrlAllowList = new Set([
	'https://awesome.re/badge.svg',
	'https://awesome.re/badge-flat.svg',
	'https://awesome.re/badge-flat2.svg',
]);

const message = 'Header image must be SVG or high-DPI';

const cleanUrl = url => url.toLowerCase().split(/[?#]/, 1)[0];

const isAwesomeBadge = url => badgeSourceUrlAllowList.has(url);

const isSvg = url => cleanUrl(url).endsWith('.svg');

const isHighDpiName = url => /[-@_][23]x\./.test(cleanUrl(url));

const hasHighDpiSrcset = srcset => /(?:^|[\s,])\S+\s+[23]x(?:\s|,|$)/i.test(srcset);

const htmlAttribute = (tag, name) => {
	const pattern = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
	const match = pattern.exec(tag);

	return match?.[1] ?? match?.[2] ?? match?.[3];
};

const htmlImages = node => [...node.value.matchAll(/<img\s+[^>]*>/gi)].map(match => {
	const tag = match[0];

	return {
		url: htmlAttribute(tag, 'src'),
		srcset: htmlAttribute(tag, 'srcset'),
		node,
	};
});

const markdownHeadingImages = node => {
	const images = [];

	visit(node, imageNode => {
		if (imageNode.type === 'image') {
			images.push({
				url: imageNode.url,
				node: imageNode,
			});
		}
	});

	return images;
};

const findHeaderImages = ast => {
	const images = [];

	for (const child of ast.children ?? []) {
		if (child.type === 'html') {
			images.push(...htmlImages(child));
			continue;
		}

		if (child.type === 'heading' && child.depth === 1) {
			images.push(...markdownHeadingImages(child));
			continue;
		}

		break;
	}

	return images.filter(image => image.url && !isAwesomeBadge(image.url));
};

const isValidHeaderImage = image => isSvg(image.url) || isHighDpiName(image.url) || hasHighDpiSrcset(image.srcset ?? '');

const headerImageRule = lintRule('remark-lint:awesome-header-image', (ast, file) => {
	for (const image of findHeaderImages(ast)) {
		if (!isValidHeaderImage(image)) {
			file.message(message, image.node);
		}
	}
});

export default headerImageRule;
