export const examples = [
  [
    'JavaScript',
    'TypeError',
    "TypeError: Cannot read properties of undefined (reading 'name')\n    at renderProfile (src/profile.js:24:18)\n    at showUser (src/app.js:8:5)",
  ],
  [
    'Python',
    'ModuleNotFoundError',
    'Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    import requests\nModuleNotFoundError: No module named \'requests\'',
  ],
  [
    'TypeScript',
    'Type mismatch',
    "src/cart.ts(12,7): error TS2322: Type 'string' is not assignable to type 'number'.",
  ],
  [
    'Git',
    'Push rejected',
    '! [rejected] main -> main (non-fast-forward)\nerror: failed to push some refs\nhint: Updates were rejected because the tip of your current branch is behind',
  ],
  [
    'React',
    'Render loop',
    'Error: Too many re-renders. React limits the number of renders to prevent an infinite loop.\n    at Counter (src/Counter.jsx:21:5)',
  ],
  [
    'Node.js',
    'Port in use',
    'Error: listen EADDRINUSE: address already in use :::3000\n    at start (server.js:6:2)',
  ],
  [
    'Python',
    'IndexError',
    'Traceback (most recent call last):\n  File "scores.py", line 9, in <module>\n    print(scores[3])\nIndexError: list index out of range',
  ],
  [
    'Java',
    'NullPointerException',
    'Exception in thread "main" java.lang.NullPointerException\n    at demo.App.run(App.java:42)',
  ],
  [
    'SQL',
    'Duplicate key',
    'ERROR: duplicate key value violates unique constraint "users_email_key"',
  ],
  [
    'Web',
    'CORS policy',
    'Access to fetch from origin http://localhost:3000 has been blocked by CORS policy: No Access-Control-Allow-Origin header is present.',
  ],
  [
    'JavaScript',
    'ReferenceError',
    'ReferenceError: total is not defined\n    at checkout (cart.js:31:7)',
  ],
  [
    'Git',
    'Merge conflict',
    'CONFLICT (content): Merge conflict in index.html\nAutomatic merge failed; fix conflicts and then commit the result.',
  ],
]
