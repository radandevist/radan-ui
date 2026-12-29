import { describe, expect, it } from 'vitest';

import { problems } from '../scripts/react-doctor';

const project = { directory: '/lib', complete: true };

describe('the React Doctor gate', () => {
	it('passes a run that read everything and found nothing', () => {
		expect(problems({ error: null, diagnostics: [], projects: [project] })).toEqual([]);
	});

	// The real report of a run where the tool crashed on a file: it printed « No issues found » and `ok: true`.
	it('fails a run that did not read everything, though it found nothing', () => {
		const found = problems({
			error: null,
			diagnostics: [],
			projects: [
				{
					...project,
					complete: false,
					skippedChecks: ['lint'],
					skippedCheckReasons: {
						lint: 'Failed to parse oxlint output: {"message":"Error running JS plugin.\\nFile path: /lib/src/phone-top-bar.web.tsx\\nTypeError: Cannot read properties of undefined (reading \'type\')',
					},
				},
			],
		});
		expect(found).toHaveLength(1);
		expect(found[0]).toContain('results are incomplete (lint failed)');
		expect(found[0]).toContain('phone-top-bar.web.tsx');
		expect(found[0]).toContain('TypeError');
	});

	it('fails a run with no project, a failed run and any finding, a warning too', () => {
		expect(problems({ error: null, diagnostics: [], projects: [] })).toEqual(['no project was scanned']);
		expect(problems({ error: 'boom', diagnostics: [], projects: [project] })).toEqual(['the run failed: boom']);
		const warning = { filePath: 'src/a.tsx', line: 3, rule: 'react-doctor/x', message: 'm' };
		expect(problems({ error: null, diagnostics: [warning], projects: [project] })).toEqual([
			'src/a.tsx:3 react-doctor/x: m',
		]);
	});
});
