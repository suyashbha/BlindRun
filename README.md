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

The extension uses the storage permission for a single local mode preference. The current timer uses one session storage entry on the LeetCode tab. BlindRun does not collect code, read cookies, submit solutions, or send analytics. The company index is bundled locally. External report links open only on request.

The index covers 196 companies across 401 problems. Reports are matched by title or problem number and may describe variants. Entries marked **prep** are study recommendations. These are independent sources, not official LeetCode frequency statistics. See [sources and attribution](extension/SOURCES.txt) for the TrueInterview CC BY 4.0 credit and additional sources.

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
