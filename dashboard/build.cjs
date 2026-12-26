const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = __dirname;
async function main() {
  const url = new URL(process.env.VISION_SUPABASE_URL || 'https://invalid.invalid');
  const publishableKey = process.env.VISION_SUPABASE_PUBLISHABLE_KEY || '';
  if (url.protocol !== 'https:' || !/^[a-z0-9]+\.supabase\.co$/.test(url.hostname) ||
    url.href !== url.origin + '/' || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey)) {
    throw new Error('Configure VISION_SUPABASE_URL and a VISION_SUPABASE_PUBLISHABLE_KEY (never a secret key).');
  }
  const dist = path.join(root, 'dist');
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });
  for (const file of ['app.js', 'ui.js', 'style.css']) fs.copyFileSync(path.join(root, file), path.join(dist, file));
  fs.cpSync(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  html = html.replace('<html lang="en">', '<html lang="en" data-cloud="true">')
    .replace('<main id="workspace">', '<main id="workspace" hidden inert>')
    .replace('<main id="authPanel" hidden>', '<main id="authPanel">')
    .replace('<!-- Cloud bundle injected by build.cjs -->', '<script src="cloud.js"></script>')
    .replace('Local workspace · Export a backup before moving browsers or folders.', 'Cloud workspace · Sign in to access your saved records.');
  fs.writeFileSync(path.join(dist, 'index.html'), html);
  await esbuild.build({
    entryPoints: [path.join(root, 'cloud-entry.js')], outfile: path.join(dist, 'cloud.js'),
    bundle: true, platform: 'browser', format: 'iife', minify: true, legalComments: 'eof',
    define: { VISION_CONFIG: JSON.stringify({ url: url.origin, publishableKey }) }
  });
  console.log('Built authenticated VISION dashboard in dist/.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
