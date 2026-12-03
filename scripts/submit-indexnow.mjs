import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const HOST = 'osaka-shinodayamashinchi-recruit.com';
const BASE_URL = `https://${HOST}`;
const INDEXNOW_KEY = '8f3c9a2e4b1d7065c8e2a1f49d3b7e62';
const KEY_LOCATION = `${BASE_URL}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_BATCH_SIZE = 10000;

function parseArgs(argv) {
  const args = {
    dryRun: false,
    only: '',
    limit: 0,
    sitemapPath: path.join(rootDir, 'public', 'sitemap.xml'),
  };
  for (const arg of argv) {
    if (arg === '--dry-run') args.dryRun = true;
    else if (arg.startsWith('--only=')) args.only = arg.slice('--only='.length).trim();
    else if (arg.startsWith('--limit=')) {
      const n = Number(arg.slice('--limit='.length));
      if (Number.isFinite(n) && n > 0) args.limit = Math.floor(n);
    } else if (arg.startsWith('--sitemap=')) {
      args.sitemapPath = path.resolve(rootDir, arg.slice('--sitemap='.length));
    }
  }
  return args;
}

function extractUrlsFromSitemap(xmlContent) {
  const urls = [];
  const seen = new Set();
  const matches = xmlContent.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g);
  for (const m of matches) {
    const raw = m[1]
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
    if (!raw.startsWith(BASE_URL)) continue;
    if (seen.has(raw)) continue;
    seen.add(raw);
    urls.push(raw);
  }
  return urls;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const keyFilePath = path.join(rootDir, 'public', `${INDEXNOW_KEY}.txt`);

  if (!fs.existsSync(keyFilePath)) {
    console.error(`[ERROR] IndexNow key file not found at ${keyFilePath}`);
    process.exit(1);
  }
  const fileKey = fs.readFileSync(keyFilePath, 'utf8').trim();
  if (fileKey !== INDEXNOW_KEY) {
    console.error(`[ERROR] IndexNow key mismatch in ${keyFilePath}`);
    process.exit(1);
  }

  if (!fs.existsSync(args.sitemapPath)) {
    console.error(`[ERROR] Sitemap not found at ${args.sitemapPath}. Run "npm run generate:sitemap" first.`);
    process.exit(1);
  }

  const sitemapXml = fs.readFileSync(args.sitemapPath, 'utf8');
  let urls = extractUrlsFromSitemap(sitemapXml);

  if (args.only) {
    urls = urls.filter((u) => u.includes(args.only));
  }
  if (args.limit > 0) {
    urls = urls.slice(0, args.limit);
  }

  if (urls.length === 0) {
    console.log('[WARN] No matching URLs found to submit.');
    return;
  }

  const batches = [];
  for (let i = 0; i < urls.length; i += MAX_BATCH_SIZE) {
    batches.push(urls.slice(i, i + MAX_BATCH_SIZE));
  }

  console.log(`[IndexNow] Host: ${HOST}`);
  console.log(`[IndexNow] Key location: ${KEY_LOCATION}`);
  console.log(`[IndexNow] Total URLs queued: ${urls.length} (${batches.length} batch${batches.length > 1 ? 'es' : ''})`);

  if (args.dryRun) {
    console.log('[IndexNow] Dry run enabled. Sample URLs:');
    urls.slice(0, 10).forEach((u) => console.log(`  - ${u}`));
    if (urls.length > 10) console.log(`  ... and ${urls.length - 10} more URLs`);
    console.log('[IndexNow] Dry run complete (no HTTP requests sent).');
    return;
  }

  for (let i = 0; i < batches.length; i++) {
    const urlList = batches[i];
    const payload = {
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    };

    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    const bodyText = await res.text().catch(() => '');
    console.log(`[IndexNow] Batch ${i + 1}/${batches.length} (${urlList.length} URLs) -> HTTP ${res.status} ${res.statusText}`);
    if (!res.ok && res.status !== 202) {
      console.error(`[ERROR] IndexNow submission failed: ${bodyText}`);
      process.exit(1);
    }
  }

  console.log('[OK] IndexNow submission completed successfully.');
}

main().catch((err) => {
  console.error('[ERROR] IndexNow script failed:', err);
  process.exit(1);
});
