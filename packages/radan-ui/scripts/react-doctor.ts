// React Doctor over the library, from `pnpm check`. It fails on any finding (warnings too) and on a run that did not
// read everything: a check that crashed on a file says « No issues found », and that must never be green.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Pinned: a new release cannot start failing the build by itself. Bump it in its own change, and fix what it finds there.
const VERSION = '0.9.12';

type Report = {
	error: string | null;
	diagnostics: { filePath: string; line: number; rule: string; message: string }[];
	projects: { directory: string; complete: boolean; skippedChecks?: string[] }[];
};

/** What is wrong with a React Doctor report: a failed run, a project it did not read in full, any finding. */
export const problems = (report: Report) => [
	...(report.error ? [`the run failed: ${report.error}`] : []),
	...(report.projects.length === 0 ? ['no project was scanned'] : []),
	...report.projects
		.filter((project) => !project.complete)
		.map(
			(project) =>
				`results are incomplete (${project.skippedChecks?.join(', ') ?? 'unknown'} failed): ${project.directory}`,
		),
	...report.diagnostics.map((d) => `${d.filePath}:${d.line} ${d.rule}: ${d.message}`),
];

const main = () => {
	const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
	const dir = mkdtempSync(path.join(tmpdir(), 'react-doctor-'));
	const out = path.join(dir, 'report.json');
	try {
		// Dead code is not checked: the library's exports are its public API, built per platform (`*.web.tsx`,
		// `*.native.tsx`) into entries the analysis cannot see, so every one looks unused.
		const run = spawnSync(
			'pnpm',
			[
				'dlx',
				`react-doctor@${VERSION}`,
				'.',
				'--json',
				'--json-out',
				out,
				'--no-dead-code',
				'--blocking',
				'warning',
				'--no-telemetry',
			],
			{ cwd: root, stdio: ['ignore', 'ignore', 'inherit'] },
		);
		let found: string[];
		try {
			// SAFETY: the file is the `--json` report of the pinned version, written by the run above.
			found = problems(JSON.parse(readFileSync(out, 'utf8')) as Report);
		} catch {
			found = [`React Doctor wrote no report (exit ${run.status})`];
		}
		if (found.length > 0 || run.status !== 0) {
			console.error(found.join('\n') || `React Doctor exited ${run.status}`);
			process.exit(1);
		}
		console.log(`React Doctor ${VERSION}: complete, no finding`);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	main();
}
