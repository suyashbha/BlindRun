# BlindRun for LeetCode

A lightweight Chrome and Brave extension for timed LeetCode practice. Switch to a contest-style workspace, solve the problem, and see your elapsed time when a submission is accepted.

## Install

1. Clone this repository or download and extract the ZIP from GitHub.
2. Open `brave://extensions` or `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the **extension** folder that contains [manifest.json](extension/manifest.json).
4. Refresh an open LeetCode problem. No build or npm install is needed to use BlindRun.

Keep the folder in place. After pulling updates, reload the extension on the extensions page and refresh LeetCode.

## Practice

- Select **Contest** beside Run or press **Alt+Shift+B**. BlindRun hides hints, topics, company tags, and solution tabs. It switches the testcase panel to LeetCode's native Source view when available.
- The timer starts when you enable the mode or open another problem with it enabled. Submissions and reloads preserve the timer. A new accepted submission freezes the time with a check mark. Wrong answers and ordinary test runs keep it running.
- Select **Exit** to clear the timer and restore the practice view. Your mode preference applies across tabs. BlindRun skips live contest routes.
- Outside contest mode, select the company count beside the difficulty badge to browse public interview reports. Select a company to open its source. Press Escape to close the list.
- If LeetCode shows a login link, BlindRun can open sign-in in a separate tab so the editor stays open. It cannot extend a server-side login.

## Data and privacy

The extension uses the storage permission for the local mode preference, settings, stats and saved cases. The current timer uses one session storage entry on the LeetCode tab. BlindRun does not collect code, read cookies, submit solutions, or send analytics. The company index is bundled locally. External report links open only on request.

The interview-report index contains 203 companies across 428 problem pages, including 418 pages with at least one direct report match. The separate liquidslr snapshot adds 3,393 problem pages and 16,325 company–problem associations before deduplication. In the catalog snapshot used for comparison, 417 of 4,125 problems have a direct match (10.1%). Related and prep-only entries are excluded from that count. Reports are matched by title or problem number and may describe variants. Entries marked **prep** are study recommendations. These are independent sources, not official LeetCode frequency statistics. See [sources and attribution](extension/SOURCES.txt) for the TrueInterview CC BY 4.0 credit and additional sources.

## Development

Use Node.js 20 or newer. From the repository root run

```sh
npm ci
npm test
```

The jsdom regression suite simulates toolbar replacement, submission navigation, testcase switching, timer persistence, company links, and contest exclusions. It does not submit code to LeetCode. The extension depends on LeetCode's page structure, so also check the actual browser layout after UI changes.

- [Extension logic](extension/practice.js)
- [Offline company index](extension/companies.js)
- [Regression tests](tests/practice.cjs)

BlindRun is an independent project and is not affiliated with LeetCode.

## Version 3.5 settings

Use the gear beside Contest for timer presets, spoiler preferences, saved cases, and the practice log. Notes and revisit flags appear after acceptance or outside Contest mode. Stats and cases are stored locally and can be removed through the browser extension storage settings. Export stats as JSON from the gear menu.

Countdown settings apply to the next run. The optional autocomplete setting hides visual suggestion widgets. LeetCode's editor may still accept suggestions with Tab or Enter. Disable Auto Complete in LeetCode for full keyboard control.

Problem numbers are visible by default. The optional number mask uses a CSS-generated title without modifying React text nodes. Screen readers may still read the number. Related reports, including the Flood Fill matches, are labeled related.

The offline helper `scripts/build_companies.py` enriches existing matches from local CSV or JSONL rows with slug, company, reportId, and optional round, platform, lastReported, level and variant fields. It skips unmatched rows. Raw OA exports require a verified mapping to existing reports first. No OA dataset has been merged.

Reload the extension at `brave://extensions` or `chrome://extensions`. Start at the problem list, open a problem, enable Contest, submit using Ctrl+Enter or Cmd+Enter, and check the timer after a verdict. Check the gear, countdown, saved cases and theme in the browser as well.


## Coverage and sources

Coverage is a snapshot of public, self-reported interviews. A missing badge means the index has no matching report, not that the company has never asked the question. Exact title matching favors precision and misses paraphrases. The comparison catalog comes from [kamyu104's LeetCode index](https://github.com/kamyu104/LeetCode-Solutions). The denominator is the catalog snapshot, not a live LeetCode total.

Version 3.5.1 adds exact-title matches for SQL, object-oriented programming and AI coding reports from [Tech Interview Questions](https://github.com/kevin-2023-code/Tech-Interview-Questions). Reports retain their original links and category. To reproduce the additional matches, provide the downloaded source ZIP and local catalog Markdown tables.

```sh
python scripts/merge_reports.py reports.zip catalog0001-1000.md catalog1001-2000.md catalog2001-3000.md
```

The helper updates the bundled index in place. Review the diff before committing. The extension makes no automatic requests to these sources.


## Company tags and ordering

Version 3.5.2 combines the public interview reports with the [liquidslr company-tag snapshot](https://github.com/liquidslr/leetcode-company-wise-problems). Snapshot entries link to their company folder. The snapshot describes LeetCode company tags and has no explicit license file in the downloaded archive. The data may be stale and its reuse terms are unclear. Review the source terms before redistributing it.

The list deduplicates company names using a small alias map. A curated priority list puts major technology firms and commonly targeted finance employers first. Remaining companies appear alphabetically. This is a personal study priority, not a ranking of interview frequency or company value. Edit `companyPriority` and `aliases` in [practice.js](extension/practice.js) to customize it.

To rebuild the tag associations from a locally downloaded archive run `python scripts/build_community_tags.py archive.zip`. Only company names and problem slugs are bundled from that snapshot.


## Company Curated (in development)

On the LeetCode homepage or problemset page, choose **Company Curated** to browse the bundled liquidslr company snapshot. Search companies and questions by title or number prefix, filter by difficulty or status, and sort by question number, snapshot frequency, title, or difficulty. Question links open the normal LeetCode problem pages. Random unsolved opens a matching unsolved or attempted question in a new tab, using the current filters. It requires available progress. The entry appears in the sidebar when available, beside the problemset heading when available, or near the top right as a fallback. It disappears outside those pages. The question list shows solved, attempted, and unsolved states when LeetCode returns your progress. If progress is unavailable, it displays an unknown indicator. Progress is requested when the panel opens and kept in memory for the tab.

The catalog loads from the extension on first opening. Frequencies reflect the historical snapshot and may be stale. The source and reuse caveats in [SOURCES.txt](extension/SOURCES.txt) still apply.
