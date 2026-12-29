// Shows one part of the app alone on an empty page of the development server (port 5173, playwright.config.ts).
export const DEV = 'http://127.0.0.1:5173';
const REACT = `/@fs${new URL('./react.ts', import.meta.url).pathname}`;

/** `imports`: { Name: '/src/file.tsx' }, or '* as name' for a whole file such as a style sheet; `draw`: the text of an expression that uses h(...) and the names. */
export async function showPart(page, imports, draw) {
  const names = Object.entries(imports).map(([names, from]) => `import ${names.startsWith('*') ? names : `{ ${names} }`} from ${JSON.stringify(from)};`).join('\n');
  await page.route(`${DEV}/part`, (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html lang="en"><head>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>part</title>
<script type="module">
import RefreshRuntime from '/@react-refresh';
RefreshRuntime.injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;
window.__vite_plugin_react_preamble_installed__ = true;
</script></head><body><div id="part"></div>
<script type="module">
import { createElement as h, createRoot } from ${JSON.stringify(REACT)};
${names}
createRoot(document.getElementById('part')).render(${draw});
</script></body></html>` }));
  await page.goto(`${DEV}/part`);
}
