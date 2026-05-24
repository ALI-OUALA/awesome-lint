import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import remarkLint from 'remark-lint';
import lint from '../_lint.js';
import headerImageRule from '../../rules/header-image.js';

describe('rules › header-image', () => {
	const config = {
		plugins: [
			remarkLint,
			headerImageRule,
		],
	};

	it('header-image - error (html)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error-html.md'});
		assert.deepEqual(messages, [
			{
				line: 1,
				ruleId: 'awesome-header-image',
				message: 'Header image must be SVG or high-DPI',
			},
		]);
	});

	it('header-image - error (markdown)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error-markdown.md'});
		assert.deepEqual(messages, [
			{
				line: 1,
				ruleId: 'awesome-header-image',
				message: 'Header image must be SVG or high-DPI',
			},
		]);
	});

	it('header-image - error (after heading)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error-after-heading.md'});
		assert.deepEqual(messages, [
			{
				line: 2,
				ruleId: 'awesome-header-image',
				message: 'Header image must be SVG or high-DPI',
			},
		]);
	});

	it('header-image - success (awesome badge)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-awesome-badge.md'});
		assert.deepEqual(messages, []);
	});

	it('header-image - success (srcset)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-srcset.md'});
		assert.deepEqual(messages, []);
	});

	it('header-image - success (svg)', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-svg.md'});
		assert.deepEqual(messages, []);
	});
});
