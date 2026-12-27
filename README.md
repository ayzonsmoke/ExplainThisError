<img align="right" src="mascot.svg" width="180" alt="A confused computer">

# ExplainThisError

[**Open the live app ↗**](https://ayzonsmoke.github.io/ExplainThisError/)

Paste a stack trace, drop in a log file, or pipe terminal output into the CLI. Get an explanation, a likely source location and concrete debugging steps.

No account, API key or install required for the web app.

## Try it

```text
TypeError: Cannot read properties of undefined (reading 'map')
    at renderList (src/list.jsx:24:18)
```

**The list isn’t ready for map().** Look at `src/list.jsx:24:18`. Check the response shape and distinguish loading data from an empty list. The app includes an example guard and a copyable troubleshooting checklist.

Use **Ctrl + Enter** (or **⌘ + Enter**) to analyze. **View all** opens 12 example traces. You can also choose a language or tool to narrow the search.

## Coverage and limits

55 rules cover common errors in JavaScript, Python, TypeScript, React, Git, Node.js, Java, SQL and the web platform. The local matcher reads exception names, error codes and stack frames. It prioritizes nested causes and recognizes common compiler locations.

This is a rule-based debugger. It cannot see your project, run your program or verify a proposed fix. For unfamiliar errors it shows the selected line and general checks. Use one failure at a time, up to 100,000 characters. Matching inspects the first 1,200 characters of each line.

## Privacy

Analysis happens on your device. The app keeps up to 10 analyses in memory until you clear history, reload or close the tab. Only your theme preference is saved in local storage. Fonts and icons are served with the app. Review copied results before sharing, since they can include file paths or values from your log.

## Local development

Use Node.js 22 or newer. No package installation or build step is needed.

```sh
git clone https://github.com/ayzonsmoke/ExplainThisError.git
cd ExplainThisError
npm test
npm start
```

Open [localhost on port 4319](http://127.0.0.1:4319/). Serve the directory over HTTP so the browser can load ES modules.

## Command line

```sh
echo "IndexError: list index out of range" | node cli.js
node cli.js --json < error.log
```

Exit code 0 means a match, 1 means no match and 2 means invalid input.

## Add a diagnosis

Add a signature, summary, explanation and steps in [rules.js](rules.js). Captures such as `$1` can reference the matched text. Keep code examples static. Add a synthetic regression case to [test.js](test.js) and run `npm test`. Please leave private logs out of issue reports.

## Credits

Inter and JetBrains Mono via Fontsource. Interface icons by Lucide and brand marks by Simple Icons. See [third-party notices](NOTICE.txt).
