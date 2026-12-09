// @ts-check
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

/**
 * The standalone 4-page resume (src/cv) is served only by `astro dev`, at /cv-print,
 * to print public/Yo-Rui Huang.pdf. It is never part of the built site.
 * @type {import('astro').AstroIntegration}
 */
const cvPrint = {
	name: 'cv-print',
	hooks: {
		'astro:config:setup': ({ command, injectRoute }) => {
			if (command === 'dev') {
				injectRoute({ pattern: '/cv-print', entrypoint: './src/cv/CvPage.astro' });
			}
		},
	},
};

// https://astro.build/config
export default defineConfig({
	site: 'https://osga.dev',
	redirects: {
		'/zh-tw': '/',
		'/zh-tw/projects': '/projects',
	},
	integrations: [icon(), cvPrint],
});
