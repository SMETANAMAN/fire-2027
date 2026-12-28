import { cp, rm, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join, relative } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const site = join(root, 'site'), out = join(root, 'dist');
const publicUrl = process.env.PUBLIC_URL;
const isProduction = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';
if (isProduction && !publicUrl) throw new Error('PUBLIC_URL is required for deployment (GitHub Pages base_url)');
const base = publicUrl ? new URL(publicUrl) : null;
if (base && (base.protocol !== 'https:' || base.search || base.hash || base.username || base.password)) throw new Error('PUBLIC_URL must be an HTTPS site base without credentials, query or hash');
if (base && !base.pathname.endsWith('/')) base.pathname += '/';
await rm(out, { recursive:true, force:true });
await cp(site, out, { recursive:true, filter:p=>relative(site,p).split('/').every(x=>!x.startsWith('.')||x==='.nojekyll') });
const index = join(out,'index.html');
let html = await readFile(index, 'utf8');
if (base) {
  if (!html.includes('content="fire-preview.jpg"')) throw new Error('Expected v0.6 share image placeholder is missing; update build contract');
  html = html.replace('content="fire-preview.jpg"', 'content="' + new URL('fire-preview.jpg',base).href + '"');
  await writeFile(index, html);
}
await writeFile(join(out,'.nojekyll'),'');
const pkg = JSON.parse(await readFile(join(root,'package.json'),'utf8'));
await writeFile(join(out,'version.json'),JSON.stringify({version:pkg.version},null,2)+'\n');
async function size(dir){let n=0;for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);n+=e.isDirectory()?await size(p):(await stat(p)).size;}return n;}
console.log('Built',pkg.version,base?.href||'(local preview)',(await size(out)/1024/1024).toFixed(1)+' MiB');
