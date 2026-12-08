import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const css = fs.readFileSync(path.join(__dirname, 'ui', 'styles.css'), 'utf8');

const result = await esbuild.build({
  entryPoints: [path.join(__dirname, 'ui', 'app.js')],
  bundle: true,
  format: 'iife',
  target: ['es2022'],
  minify: true,
  write: false,
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});

const jsBundle = result.outputFiles[0].text;
// Escape </script> inside bundled JS just in case
const safeJs = jsBundle.replace(/<\/script>/gi, '<\\/script>');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>素材库 · Creator Asset Studio</title>
  <style>${css}</style>
</head>
<body>
  <div id="app"></div>
  <script>${safeJs}</script>
</body>
</html>
`;

const outDir = path.join(root, 'dist');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'app.html');
fs.writeFileSync(outFile, html, 'utf8');

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built single-file MCP App UI: ${outFile} (${kb} KB)`);
