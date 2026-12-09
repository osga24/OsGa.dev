// Prints one page of this site to an A4 PDF with headless Chrome.
// It starts its own Astro dev server, so dev-only pages such as /cv-print work too.
//
//   node scripts/print-pdf.mjs <route> <output.pdf>
//
// The output is only replaced when the page itself changed: Chrome stamps every PDF with
// the time it was printed, so those dates are ignored when comparing with the old file.
// Set CHROME_PATH if Chrome is not at the default macOS location.

import { execFile } from "node:child_process";
import { copyFile, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { dev } from "astro";

const [route, output] = process.argv.slice(2);
if (!route || !output) {
	console.error("usage: node scripts/print-pdf.mjs <route> <output.pdf>");
	process.exit(1);
}

const withoutDates = (pdf) =>
	pdf.toString("latin1").replace(/\/(CreationDate|ModDate) \(D:[^)]*\)/g, "");

const chrome =
	process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const server = await dev({ logLevel: "error", devToolbar: { enabled: false } });
const profile = await mkdtemp(join(tmpdir(), "print-pdf-"));

try {
	const url = `http://localhost:${server.address.port}${route}`;
	// Never print an error page over a good PDF.
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${url} answered ${res.status}`);

	const printed = join(profile, "out.pdf");
	await promisify(execFile)(chrome, [
		"--headless=new",
		"--no-pdf-header-footer",
		`--user-data-dir=${profile}`,
		`--print-to-pdf=${printed}`,
		url,
	]);

	const previous = await readFile(output).catch(() => null);
	if (previous && withoutDates(previous) === withoutDates(await readFile(printed))) {
		console.log(`${output} is up to date`);
	} else {
		await copyFile(printed, resolve(output));
		console.log(`${route} → ${output}`);
	}
} finally {
	await server.stop();
	await rm(profile, { recursive: true, force: true });
}
