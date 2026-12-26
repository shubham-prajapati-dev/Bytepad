# Bytepad

Bytepad runs C++, Python, JavaScript, Java and C in the browser. The editor, fonts and language runtimes are included in the ZIP. No API keys or external compiler services are required.

The homepage at `/` lets you search languages, examples and open files. **Start coding** opens `/editor.html` with the most recent workspace. Click the Bytepad logo in the editor to go home. A language link such as `/editor.html?lang=py` opens a matching draft or creates one. Example links such as `/editor.html?lang=cpp&example=sum` preserve your edited drafts. Older share links with `/#code=…` still open in the editor.

## Accounts

The [account page](https://bytepad-code.vercel.app/account.html) supports passkey registration and sign-in. The editor and company practice remain available to guests. Sign in to create or join a quiz. Open **More → Save online** in the editor for an explicit cloud save, including standard input. Reopen the saved copy from **Programs** to update it. Guest drafts stay on that browser. Logging out clears the local signed-in workspace. Save important edits online first.

Passkeys use SimpleWebAuthn and a seven-day server session. Use a passkey synced by your password manager or available from your phone. Losing your only passkey prevents account recovery. Passkey accounts and Supabase accounts are separate. The server stores credential public keys, profile details, practice status and saved programs in private Vercel Blob. Programs persist until deleted. Quizzes are retained for 30 days. Practice progress is self-tracked and includes sample matches. Quiz accuracy is the fraction of questions solved on completed, graded attempts in your recent quizzes.

### Deployment and optional Supabase providers

Use Node 24, a private Vercel Blob store and the existing quiz configuration. The default origin is `https://bytepad-code.vercel.app`. Set `BYTEPAD_ORIGIN` without a trailing slash before deploying on another domain. Passkeys are bound to the original domain. For development use `http://localhost:4173` after building. Local account data is in memory and resets on server restart.

For Supabase, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in Vercel. Only use a publishable key. The server verifies each Supabase login token with `auth.getUser` and requires a confirmed email. Never use a service role key for this configuration.

1. In [URL Configuration](https://supabase.com/dashboard/project/_/auth/url-configuration) set the site URL to `https://bytepad-code.vercel.app`. Allow both `https://bytepad-code.vercel.app/account.html` and `https://bytepad-code.vercel.app/account.html?reset=1`. Open verification and reset links in the same browser that requested them.
2. For [Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), configure a Google web OAuth client with Bytepad's origin and the callback shown in the Supabase Google provider panel, normally `https://<project-ref>.supabase.co/auth/v1/callback`. Put the Google client ID and secret in that panel and enable the provider. The login page checks for Google availability.
3. For public email accounts, configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), keep email confirmation enabled, and include `{{ .Token }}` in the Magic Link and Confirm Signup [email templates](https://supabase.com/docs/guides/auth/auth-email-templates). Keep the recovery link in the reset template. Set `BYTEPAD_EMAIL_ENABLED=true` on Vercel and redeploy. Until enabled, registration, password login, codes and reset controls stay hidden.

## Timed coding quizzes

Open [Quiz](https://bytepad-code.vercel.app/quiz.html), choose 1–5 questions and enter 1–12 participant names. The suggested time adds 10, 20 or 35 minutes per easy, medium or hard question. Override it with any whole number of minutes from 1 to 180. Create the lobby and copy one personal link per player. Include your name to play as the host. Only the creator can open a new host link. Send each invitation privately because the first signed-in account to accept it owns that seat. For rooms created before login was introduced, the original links work for signed-in users until expiry. These are practice quizzes without proctoring.

Start quiz gives everyone a five-second countdown. The server enforces one deadline, including for late arrivals. Run sample executes locally. A final submission locks the entire attempt. At expiry, the last answers saved on the server are final even if a browser closed. Opening the host or player view processes pending grades. One point requires every case to pass. The judge compares whitespace-separated output tokens and accepts programs up to 20,000 characters per answer. Use class Main for Java. Each program runs in a WebAssembly runtime in a separate worker with a 3.5-second execution budget per input.

The [question list](public/quiz-questions.json) follows [AlgoMaster AM-600](https://algomaster.io/practice/dsa-patterns?tab=am-600). Bytepad supplies independent short prompts, standard input and output conventions, deterministic adaptations and private tests. These are practice variants, not official judge tests.

### Quiz server setup

Run `npm ci` and `npm run build` before running `npm start`. Local rooms are in memory until restart. Live rooms and answers use private Vercel Blob storage via `BLOB_READ_WRITE_TOKEN`. Quiz access expires after 30 days. Storage objects expire 30 days after their last write. Never put either server variable in client scripts, static files or Git.

Set `QUIZ_CASES_V1` on the server to the base64 encoding of gzipped UTF-8 JSON. Supply an array in question ID order, each entry an alternating list of private input and expected output strings. Keep the order stable across deployments. The production key is managed separately. The test suite uses synthetic fixtures without access to production data. A private key is required for real quiz creation and grading.

## Company practice

Open [Examples → Companies](https://bytepad-code.vercel.app/#examples) or choose **Examples → Company questions** in the editor. Search with a company name, topic, section, or question number, such as `TCS Q001`. Choose **Code in** and select **Practice**. A link like `/editor.html?lang=py&problem=tcs-001` reopens the existing draft for that language and problem, or creates one with sample input.

The **Problem** panel includes the prompt, input and output formats, constraints, source and an editable example via **Use sample input**. **Run** compares your output with the displayed example only when the input matches. It ignores trailing whitespace and preserves indentation. Other valid solutions can have different output. No hidden tests run.

The [question bank](./src/bank.js) includes 123 entries from TCS-NQT-Coding-Questions.pdf, pages 2–42. Section names, source caveats and original examples are retained. Shorthand examples are converted into console input, including dimensions for matrices. The command-line archive uses standard input in Bytepad. The other 44 problems are practice adaptations based on linked PrepInsta and GeeksforGeeks collections. Company groups are for browsing and do not imply endorsement or verified exam provenance.

The [LeetCode catalogue](./src/leetcode.json) preserves the supplied workbook's 5,502 ranked and 7,605 additional entries for 264 companies. The 2,790 problem titles and slugs are stored by LeetCode ID. Each company's rows are triples of ID, relative frequency and recent flag. Rank follows the original order on the Ranked sheet. Recent refers to six months before the workbook's undated snapshot. These are [community-reported associations](https://github.com/liquidslr/leetcode-company-wise-problems). The service and product filters are broad browsing categories assigned in Bytepad.

Choose **LeetCode** to read the original prompt and examples or **Practice** to test a console program in Bytepad. The workbook supplied links and metadata only. LeetCode drafts start with blank input and have no automatic sample check. Each company and language has its own draft. LeetCode may require an account or subscription for some links.

[Company icons](./public/logos.json) are bundled locally using the brand site icons from the domains listed in the catalogue, retrieved through Google's favicon service and DuckDuckGo. Three other logo sources are [Dream11](https://brandequity.economictimes.indiatimes.com/news/business-of-brands/dream11-teams-up-with-happy-mcgarrybowen-to-unveil-its-new-brand-identity/63326581), [Dunzo](https://www.crunchbase.com/organization/dunzo) and [Info Edge](https://companiesmarketcap.com/img/company-logos/64/NAUKRI.NS.png). Marks identify the respective companies.

## Deploy to Vercel

Import the GitHub repository with the repository root as the **Root Directory** and **Other** as the framework preset. The included [vercel.json](./vercel.json) runs `npm run build -- --deploy` and publishes `dist/`. Leave the install command on automatic. The editor and company practice work on static hosting. Shared quizzes also need the Node function in `api/quiz.js`, a private Blob store and the grading key described above.

The build copies the layout from `public/` and adds the bundled editor, workers, fonts and language runtimes to `dist/`. Publishing only `public/` leaves the page without its editor or compilers. On other static hosts, use the same build command and publish directory.

After deployment, open **Examples → Sum of two numbers** and run it with `12 30`. Expect `42`. Change the C++ expression from `a + b` to `a * b` and expect `360`. This checks the full compiler too. If the editor is blank, check that `/app.js` and `/worker.js` return JavaScript with HTTP 200. A 404 or an HTML response indicates a publishing or routing problem.

## Run performance

The deployment build compiles the bundled C and C++ examples ahead of time. The browser runs those binaries with the current input. Editing the code or choosing a different standard uses Clang on your device. A first full compile can take several seconds plus the download time, particularly for C++ programs with many headers.

- The selected runtime can start loading while you edit. Automatic loading skips built-in C/C++ examples, hidden tabs and browsers reporting data saver or 2G.
- Deployment builds fetch large runtimes in parts up to 1 MiB, with up to two retries per part. Only content-hashed files under `/assets/` receive long-lived caching. On another host, set `Cache-Control: public, max-age=31536000, immutable` for that directory. Keep HTML and the top-level scripts revalidating.
- The last eligible C and C++ builds up to 1 MiB each can be reused after refreshing the same browser tab. Session storage holds the matching source, standard and executable. Java keeps its latest compiled program in the worker. Each run starts fresh with the current input. The time in Output covers compilation and execution, excluding runtime downloads.
- Use `npm run build -- --deploy` to reproduce the hosted version locally, then run `npm test` and `npm start`. The faster development build uses the original runtime files. Use `npm run build` to regenerate the checked-in local bundles before committing.

## Run the included build

1. Extract the ZIP and open a terminal in the folder that contains this file.
2. Use Node.js 24 to run `node serve.mjs`.
3. Open [Bytepad](http://127.0.0.1:4173/) in a modern browser, choose **Start coding**, then select **Run** or press **Ctrl + Enter**. On macOS use **Command + Enter**.
4. Type a name into Input and run again. Select the language button near the Bytepad logo to switch languages. Each language opens a separate draft.
5. To test numbers in any language, open **Examples** and select **Sum of two numbers**. With input `12 30`, expect `42`.

The local server only serves files from `dist/` on the loopback interface. It does not compile or execute submissions. Opening index.html directly from disk prevents the browser from loading the compiler worker. If port 4173 is in use, set PORT to another available port before running the server. Press Ctrl + C to stop.

## Develop

Run these commands in the project directory. The first requires an internet connection.

```sh
npm ci
npm run build
npm test
npm start
```

Run the build again after changing source files and refresh the page. You can serve the contents of `dist/` from a static HTTPS host. Serve .js files as JavaScript and the .gz files unchanged. Allow same-origin workers and WebAssembly. Third-party license information is in `dist/notices.txt`.

| File | Purpose |
| --- | --- |
| public/index.html, public/home.css, src/home.js | Homepage, language selection, example search and saved files |
| public/editor.html, public/style.css | Editor layout, accessible controls and themes |
| src/app.js | Program tabs, local persistence, history, sharing, run controls and timeouts |
| src/editor.js | CodeMirror syntax highlighting, shortcuts and indentation |
| src/languages.js, src/examples.js | Language definitions, sample programs and inputs |
| src/engine.js, src/worker.js, src/artifact.js | Clang compiler, WebAssembly execution and diagnostics |
| deploy-build.mjs, src/runtime.js, src/sample.js | Deployment assets, worker initialization and precompiled programs |
| src/interpreter.js, src/python.js, src/javascript.js | Python and QuickJS workers, standard input and output |
| java-build.mjs, src/java-runner.js | Adapt and package the javac and TeaVM worker |
| src/icons.js, public/*.svg | Icons, wordmark symbol and pixel-art mascot |
| build.mjs, serve.mjs | Bundle the app and serve it locally |
| test.mjs, test-languages.mjs, test-worker.mjs | Exercise examples, input, diagnostics and recovery |

## Scope

Each tab holds one independent program. Use a recent browser with WebAssembly garbage collection for Java. The table lists the approximate size of each full runtime before extra deployment compression.

| Language | First load | How to read input |
| --- | --- | --- |
| C++ and C | 29 MB shared | Use `cin`, `getline`, `scanf` or `fgets`. Clang 22 supports C++11 through C++23 and C11, C17 and C23. The default is C++17. |
| Python | 12 MB | Use `input()` or `sys.stdin.read()`. CPython 3.12 for WASI includes a subset of the standard library. There is no pip installer. |
| JavaScript | 1 MB | Use `readLine()` for the next line, `stdin` for all text and `console.log()` for output. QuickJS supports core JavaScript, plus a small compatibility shim for standard input via `require("fs").readFileSync(0, "utf8")`. Node packages, browser APIs and timers are unavailable. |
| Java | 8 MB | Use `new Scanner(System.in)` or `BufferedReader`. Write a named class with `public static void main(String[] args)`. OpenJDK javac and TeaVM compile the code with a subset of the Java class library. |

- These runtimes target WebAssembly. Native operating system APIs, threads and arbitrary installed libraries are outside this environment. A compatibility header exposes common standard includes for bits/stdc++.h in C++.
- Programs consume the current Input text once, followed by end of file. There is no live terminal. The app stops execution after 10 seconds, caps output at about 128 KiB of text and allows 45 seconds for compilation. Stopping a run discards the worker.
- Drafts, preferences and up to 20 run snapshots are stored in this browser for this origin. For a backup, download the source file. Avoid editing the same workspace in two browser windows at once. Reloading clears the displayed output.
- Share links encode source and input in the URL fragment. They are readable by anyone holding the link. They do not change access to the site or automatically run the program. A localhost link only works for someone with this app at the same local address. Never include passwords or secrets.

