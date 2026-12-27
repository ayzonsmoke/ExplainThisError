// Each rule contains a signature, summary, explanation, checks and an optional example.
// $1, $2, ... refer to captured values in the diagnostic. Keep them out of executable examples.
export const rules = {
  JavaScript: [
    [
      /cannot read (?:properties|property) of (undefined|null) \(reading ['"]([^'"]+)['"]\)/i,
      'The value before “$2” is $1',
      'Your code tried to read “$2” from a value that is currently $1. The lookup fails before JavaScript can even check whether “$2” exists.',
      [
        'Inspect the expression immediately before “$2” on the failing line. Log that value right before the lookup.',
        'Check for a missing return, an unsuccessful lookup or a request that hasn’t finished yet.',
        'If missing data is expected, handle that case explicitly. Otherwise fix the assignment that produced $1.',
      ],
      'const user = users.find(item => item.id === id)\nconst name = user?.name ?? "User unavailable"',
    ],
    [
      /cannot read property ['"]([^'"]+)['"] of (undefined|null)/i,
      'Missing object',
      'The code reads “$1” from $2.',
      ['Check where the object is assigned.', 'Handle the missing case before reading “$1”.'],
    ],
    [
      /\b([\w$.]+) is not a function/i,
      '“$1” isn’t callable',
      'JavaScript found a value where your code expected a function.',
      [
        'Check its type just before the call.',
        'Check named versus default imports and look for accidental reassignment.',
        'For array methods, verify the input with Array.isArray first.',
      ],
      'console.log(typeof handler)\nif (typeof handler === "function") handler()',
    ],
    [
      /Cannot access ['"](.+?)['"] before initialization/i,
      '“$1” is used too early',
      'A let, const or class binding exists but its initializer hasn’t run.',
      [
        'Move the declaration above the first use.',
        'Check for circular imports if the name comes from another file.',
      ],
    ],
    [
      /ReferenceError:\s*([\w$]+) is not defined/i,
      '“$1” is out of scope',
      'JavaScript couldn’t find a declaration for “$1” in the current scope.',
      [
        'Check spelling and capitalization.',
        'Declare or import it before use. If it lives inside a block, pass it to the code that needs it.',
        'For browser globals, make sure this code runs in a browser.',
      ],
    ],
    [
      /Unexpected token ['"]?<.*(?:JSON|DOCTYPE)|not valid JSON|unexpected end of JSON input/i,
      'The response isn’t valid JSON',
      'The parser received HTML, an empty body or incomplete JSON.',
      [
        'Inspect the response status and Content-Type in the Network tab.',
        'Check the endpoint and redirects. Handle empty responses before parsing.',
      ],
      'if (!response.ok) throw new Error(String(response.status))\nif (response.status === 204) return null\nreturn response.json()',
    ],
    [
      /Maximum call stack size exceeded/i,
      'Too many nested calls',
      'A function keeps calling itself, directly or indirectly, before earlier calls finish.',
      [
        'Find the repeating sequence of frames.',
        'Add a stopping condition and verify each call moves closer to it. For deep data, use a loop.',
      ],
    ],
    [
      /assignment to constant variable/i,
      'A constant was reassigned',
      'A const binding can’t point to a new value.',
      [
        'Locate the second assignment.',
        'Use a separate name for the new value, or use let if reassignment is intentional.',
      ],
    ],
    [
      /Cannot (?:find|resolve) (?:module|package) ['"]([^'"]+)['"]/i,
      'Module “$1” couldn’t be found',
      'The runtime couldn’t resolve this import from the current file.',
      [
        'For a relative path, check the filename, extension and exact letter case.',
        'For a package, check the project manifest and restore its dependencies from the project root.',
      ],
    ],
    [
      /SyntaxError: Unexpected (?:token|identifier|end)/i,
      'The parser got stuck',
      'The syntax doesn’t fit what JavaScript expects at this point.',
      [
        'Check the line before the reported position for missing quotes, commas and brackets.',
        'Format the smallest failing block to expose unbalanced delimiters.',
      ],
    ],
    [
      /failed to fetch|NetworkError when attempting to fetch/i,
      'The browser couldn’t complete a request',
      'No usable response reached your code.',
      [
        'Open the Network tab and inspect the failed request URL and status.',
        'Check server availability, HTTPS and the browser console for cross-origin errors.',
      ],
    ],
  ],
  Python: [
    [
      /ModuleNotFoundError: No module named ['"]([^'"]+)['"]/i,
      'Python can’t find “$1”',
      'The interpreter running your program can’t locate that module on its import path.',
      [
        'Confirm the interpreter and virtual environment used by your editor or terminal.',
        'For a local module, check the package layout. For a dependency, verify its distribution name in your requirements.',
        'Install the declared dependencies in that same environment and retry the import.',
      ],
      'python -c "import sys; print(sys.executable)"\npython -m pip list',
    ],
    [
      /ImportError: cannot import name ['"]([^'"]+)['"]/i,
      'Import “$1” failed',
      'Python found the module but couldn’t load that name from it.',
      [
        'Check spelling and the installed package version.',
        'Look for modules importing each other during initialization.',
      ],
    ],
    [
      /IndexError: (.+?) index out of range/i,
      'The index is outside the $1',
      'The requested position doesn’t exist. An empty sequence has no valid positions.',
      [
        'Compare the index with the length at the failing line.',
        'For positive indexes stop before the length. If you only need the values, iterate directly.',
      ],
      'for position, item in enumerate(items):\n    print(position, item)',
    ],
    [
      /KeyError:\s*(.{1,100})/i,
      'A key is missing',
      'The mapping doesn’t contain the requested key $1.',
      [
        'Inspect the available keys and check spelling, capitalization and key types.',
        'For optional fields, use get with a meaningful default. Validate mandatory fields when data enters the program.',
      ],
      'name = record.get("name", "Anonymous")',
    ],
    [
      /AttributeError: ['"]([^'"]+)['"] object has no attribute ['"]([^'"]+)['"]/i,
      '“$1” has no “$2” attribute',
      'The object you received doesn’t support that attribute or method.',
      [
        'Check the type and value immediately before the failing access.',
        'Trace where the object was created. A method that modifies an object in place may return None.',
      ],
    ],
    [
      /NameError: name ['"]([^'"]+)['"] is not defined/i,
      'Python can’t find “$1”',
      'This name has no binding available in the current scope.',
      [
        'Check spelling and imports.',
        'Ensure every branch assigns the value before its first use.',
      ],
    ],
    [
      /ZeroDivisionError/i,
      'The divisor is zero',
      'Division or a remainder operation used zero as the denominator.',
      [
        'Inspect how the denominator is calculated.',
        'Handle empty inputs before dividing. Choose what an undefined result should mean.',
      ],
      'average = sum(values) / len(values) if values else None',
    ],
    [
      /ValueError: invalid literal for int\(\) with base (\d+)/i,
      'The text isn’t an integer',
      'The supplied text cannot be converted to an integer in base $1.',
      [
        'Check for blank input, decimal points and unit suffixes.',
        'Validate the format and handle failed conversions explicitly.',
      ],
      'try:\n    count = int(raw)\nexcept ValueError:\n    print("Enter a whole number")',
    ],
    [
      /TypeError: unsupported operand type\(s\) for (\S+): ['"](\w+)['"] and ['"](\w+)['"]/i,
      'Incompatible values',
      'The operator $1 cannot combine $2 and $3 in this order.',
      [
        'Inspect each operand and decide what type the operation needs.',
        'Convert at the input boundary. Check invalid input before doing arithmetic.',
      ],
    ],
    [
      /TypeError: ['"]([^'"]+)['"] object is not (callable|subscriptable|iterable)/i,
      'This $1 is not $2',
      'The operation is unsupported by the value you received.',
      [
        'Inspect its type and check the return value of the previous function.',
        'Use parentheses for function calls and brackets for indexing. Loops require an iterable.',
      ],
    ],
    [
      /IndentationError|TabError/i,
      'Indentation is inconsistent',
      'Python uses indentation to decide which statements belong together.',
      [
        'Show whitespace in your editor and use spaces consistently.',
        'Indent the body after a colon and align sibling statements.',
      ],
    ],
    [
      /FileNotFoundError/i,
      'A file path couldn’t be resolved',
      'Python couldn’t find the named file or one of its parent directories.',
      [
        'Print the working directory and the resolved path.',
        'Check spelling and confirm the file exists on the machine running the script.',
      ],
      'from pathlib import Path\nprint(Path.cwd())\nprint(Path("data.csv").resolve())',
    ],
    [
      /SyntaxError: invalid syntax/i,
      'Invalid Python syntax',
      'The parser couldn’t continue at the marked token.',
      [
        'Look at the caret in the traceback and the line above it.',
        'Check for missing colons, quotes or parentheses and confirm your Python version supports the syntax.',
      ],
    ],
    [
      /RecursionError/i,
      'Too many recursive calls',
      'A chain of calls exceeded Python’s recursion limit.',
      [
        'Find the repeating call in the traceback.',
        'Check the base case and verify the input gets smaller on each call.',
      ],
    ],
  ],
  TypeScript: [
    [
      /Property ['"]([^'"]+)['"] does not exist on type ['"]([^'"]+)['"]/i,
      '“$1” isn’t declared on $2',
      'The compiler can’t guarantee that this value has a “$1” property.',
      [
        'Check the spelling and the type inferred by your editor.',
        'If the property exists on only some variants, narrow the type first. Otherwise correct the interface or the data.',
      ],
      'function label(value: { name: string } | { id: number }) {\n  return "name" in value ? value.name : String(value.id)\n}',
    ],
    [
      /Type ['"](.+?)['"] is not assignable to type ['"](.+?)['"]/i,
      'Type mismatch',
      'The destination expects $2, but this expression produces $1.',
      [
        'Inspect the source value and the receiving declaration.',
        'Convert or narrow the value before assignment. Change the destination type only if it truly accepts both.',
      ],
      'const raw: string = "42"\nconst count: number = Number(raw)\nif (!Number.isFinite(count)) throw new Error("Invalid count")',
    ],
    [
      /TS2345|Argument of type .+ is not assignable to parameter/i,
      'An argument has the wrong type',
      'A function received a value outside its declared parameter type.',
      [
        'Compare each argument with the function signature.',
        'Check optional values and narrow unions before calling the function.',
      ],
    ],
    [
      /TS7006|implicitly has an ['"]any['"] type/i,
      'A type is missing',
      'The compiler can’t infer a specific type here.',
      [
        'Inspect the values supplied by callers.',
        'Add a parameter annotation or provide a typed context.',
      ],
      'function greet(name: string) { return "Hi " + name }',
    ],
    [
      /TS(?:2532|18048|18047)|is possibly ['"](?:undefined|null)['"]/i,
      'This value might be missing',
      'The type includes null or undefined.',
      [
        'Decide how to handle the absent case.',
        'Check the value before use so TypeScript can narrow its type.',
      ],
      'if (user == null) return\nconsole.log(user.name)',
    ],
    [
      /TS2307|Cannot find module .+corresponding type declarations/i,
      'Unresolved import',
      'TypeScript couldn’t resolve the module or its declarations.',
      [
        'Check the import path and package installation.',
        'Inspect module resolution and path aliases in tsconfig.json. Check whether the package ships types.',
      ],
    ],
  ],
  React: [
    [
      /too many re-renders|maximum update depth exceeded/i,
      'A render triggers another update',
      'React stopped an update loop. A state setter may run during rendering or an effect may keep changing its own dependencies.',
      [
        'Check whether an event handler is called immediately in JSX. Pass a function instead.',
        'Inspect effects that set state. Compare dependencies across renders and derive simple values directly.',
      ],
      '<button onClick={() => setCount(n => n + 1)}>\n  Add one\n</button>',
    ],
    [
      /invalid hook call|hooks can only be called|rendered (?:more|fewer) hooks/i,
      'React can’t match this hook to a render',
      'Hooks must run in a consistent order inside function components or custom hooks.',
      [
        'Move hooks above early returns and out of loops, handlers and conditions.',
        'If the order is correct, check for duplicate React installations and incompatible renderer versions.',
      ],
    ],
    [
      /unique ["']key["'] prop/i,
      'List items need stable keys',
      'React uses a key to track each item when the list changes.',
      [
        'Put the key on the outer element returned by map.',
        'Use a stable identifier from the item data.',
      ],
      'items.map(item => <Row key={item.id} item={item} />)',
    ],
    [
      /hydration failed|hydration mismatch|did not match.*server/i,
      'The first render differs from the server HTML',
      'React expected the server output and initial browser render to agree.',
      [
        'Check dates, randomness, invalid nesting and browser-only data.',
        'Use the same initial data on both sides and defer client-only changes to an effect.',
      ],
    ],
    [
      /Objects are not valid as a React child/i,
      'An object reached the UI',
      'JSX tried to display an entire data object.',
      [
        'Inspect the value inside the JSX braces.',
        'Render a specific field or map a collection to elements.',
      ],
      '<span>{user.name}</span>',
    ],
  ],
  Git: [
    [
      /not a git repository/i,
      'Git can’t find a repository',
      'The current directory and its parents have no discoverable Git metadata.',
      [
        'Check your terminal’s working directory.',
        'Move into the cloned project and run git status. A downloaded ZIP may lack Git history.',
      ],
      'git status\ngit rev-parse --show-toplevel',
    ],
    [
      /non-fast-forward|tip of your current branch is behind|rejected.*fetch first/i,
      'The remote has commits you’re missing',
      'Git stopped the push because it would discard history on the destination branch.',
      [
        'Fetch the latest remote references.',
        'Review the diverging commits and integrate the remote branch using your team’s merge or rebase workflow.',
        'Resolve conflicts, test and push again.',
      ],
      'git fetch\ngit status -sb\ngit log --oneline --graph --all -15',
    ],
    [
      /CONFLICT \(.+?\)|automatic merge failed|merge conflict in/i,
      'Git needs help combining changes',
      'Two versions overlap and Git couldn’t choose between them.',
      [
        'Run git status and open each unmerged file.',
        'Combine the intended changes, remove conflict markers and test.',
        'Stage the resolved files and follow the continuation command shown by git status.',
      ],
      'git status\ngit diff --name-only --diff-filter=U',
    ],
    [
      /src refspec (.+?) does not match any/i,
      'Git can’t find “$1” locally',
      'The name you’re pushing doesn’t resolve to a local commit.',
      [
        'Check the current branch and spelling.',
        'If this is a new repository, create the first commit before pushing.',
      ],
      'git branch --show-current\ngit status',
    ],
    [
      /Please tell me who you are|unable to auto-detect email address/i,
      'Missing commit identity',
      'Git needs an author name and email to record a commit.',
      [
        'Review the identity configured for this repository.',
        'Set your desired name and commit email locally. Use a GitHub no-reply address if preferred.',
      ],
      'git config --get user.name\ngit config --get user.email',
    ],
  ],
  'Node.js': [
    [
      /EADDRINUSE|address already in use/i,
      'The port is already taken',
      'Another listener has claimed the requested address and port.',
      [
        'Check for an earlier copy of your development server.',
        'Stop your own duplicate instance or configure an unused port and update the client URL.',
      ],
    ],
    [
      /ECONNREFUSED|connection refused/i,
      'The target refused the connection',
      'No service accepted the connection at the requested address.',
      [
        'Check the host and port against the service configuration.',
        'Confirm the service is running. Inside a container, localhost refers to that container.',
      ],
    ],
    [
      /ENOENT/i,
      'A file or executable is missing',
      'The operating system couldn’t resolve a path.',
      [
        'Check the path printed after the error and inspect the working directory.',
        'For a spawned command, check the executable name and PATH. For a file, check its parent directories.',
      ],
    ],
    [
      /ERESOLVE/i,
      'Dependencies disagree',
      'npm found version requirements that can’t all be satisfied.',
      [
        'Compare the versions under Found and Could not resolve dependency.',
        'Choose compatible package versions and reinstall using the project’s package manager.',
      ],
    ],
    [
      /EACCES|EPERM/i,
      'The operation isn’t allowed',
      'The operating system denied a file or process operation.',
      [
        'Check the named path, user and permissions.',
        'Use a project-owned location and close any program holding an exclusive lock.',
      ],
    ],
  ],
  Java: [
    [
      /NullPointerException/,
      'An object reference is null',
      'The code attempted to use a missing object.',
      [
        'Find the first application frame beneath the exception.',
        'Trace initialization and check method results. Handle nullable inputs before accessing them.',
      ],
    ],
    [
      /(?:Array|String)?IndexOutOfBoundsException/,
      'Invalid index',
      'The requested position falls outside the available range.',
      [
        'Compare the index with the current length or size.',
        'Start at zero and stop before the size, or use an enhanced for loop.',
      ],
    ],
    [
      /ClassNotFoundException|NoClassDefFoundError/,
      'A class could not load',
      'The JVM could not locate or initialize a required class.',
      [
        'Read the deepest cause for initialization errors.',
        'Check the runtime classpath, package name and dependency scope.',
      ],
    ],
  ],
  SQL: [
    [
      /duplicate key value|unique constraint failed|duplicate entry .* for key/i,
      'A unique value already exists',
      'The write would create a duplicate in a column or group of columns that must be unique.',
      [
        'Read the constraint name and identify the conflicting fields.',
        'Check for repeated inserts. Decide whether to reject the duplicate or update the existing row.',
      ],
    ],
    [
      /no such table|relation .+ does not exist|table .+ doesn't exist/i,
      'Table not found',
      'The query refers to an object the active database can’t resolve.',
      [
        'Confirm the database, schema and table name.',
        'Check the migration status in this environment.',
      ],
    ],
    [
      /no such column|unknown column|column .+ does not exist/i,
      'Column not found',
      'A column name doesn’t match the query’s available fields.',
      [
        'Check the schema, aliases and identifier casing.',
        'Verify that the migration adding this column ran against the current database.',
      ],
    ],
  ],
  Web: [
    [
      /blocked by CORS|access-control-allow-origin|CORS policy/i,
      'The browser blocked cross-origin access',
      'The server’s response doesn’t grant this page permission to read it.',
      [
        'Inspect the origin, response headers and OPTIONS request in the Network tab.',
        'Configure the server to allow the intended origin, methods and headers. For third-party APIs, use their supported integration.',
      ],
    ],
    [
      /\b404\b.*not found|HTTP(?:\/[\d.]+)? 404/i,
      'Resource not found',
      'The server couldn’t locate the requested resource.',
      [
        'Check the URL, HTTP method and deployment base path.',
        'Compare the route and resource identifier with the server configuration.',
      ],
    ],
    [
      /\b500\b.*internal server error|HTTP(?:\/[\d.]+)? 500/i,
      'The server failed while handling the request',
      'The response reports a server-side failure without identifying its cause.',
      [
        'Find the request ID and timestamp.',
        'Match them to the server logs and inspect the underlying exception.',
      ],
    ],
  ],
}
