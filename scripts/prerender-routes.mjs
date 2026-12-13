import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const BASE_DOMAIN = 'https://osaka-shinodayamashinchi-recruit.com';
const DEFAULT_IMAGE = `${BASE_DOMAIN}/images/hero_woman_search_pc.jpg`;
const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
const BING_VERIFICATION_CODE = (process.env.VITE_BING_VERIFICATION || '').trim();
const OFFICIAL_X_URL = (process.env.VITE_OFFICIAL_X_URL || '').trim();
const ORGANIZATION_SAME_AS = OFFICIAL_X_URL
  ? ['https://lin.ee/Z70RRKH', OFFICIAL_X_URL]
  : ['https://lin.ee/Z70RRKH'];

function getFileLastMod(relPaths = [], fallback = '2026-11-15') {
  let latestMs = 0;
  for (const rel of relPaths) {
    const fp = path.join(rootDir, rel);
    if (fs.existsSync(fp)) {
      try {
        const mtime = fs.statSync(fp).mtimeMs;
        if (mtime > latestMs) latestMs = mtime;
      } catch {
        // ignore stat errors
      }
    }
  }
  if (!latestMs) return fallback;
  const jstDate = new Date(latestMs + 9 * 60 * 60 * 1000);
  return jstDate.toISOString().slice(0, 10);
}

async function loadTsModule(relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) return {};
  const result = buildSync({
    entryPoints: [fullPath],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'es2022'
  });
  const code = result.outputFiles[0].text;
  const dataUri = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUri);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function toAbsoluteUrl(maybePath) {
  if (!maybePath) return DEFAULT_IMAGE;
  const clean = String(maybePath).trim();
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return `${BASE_DOMAIN}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

const imageDimensionCache = new Map();

function getImageDimensions(imageUrlOrPath) {
  if (!imageUrlOrPath) return null;
  const clean = String(imageUrlOrPath).trim();
  const relPath = clean.startsWith(BASE_DOMAIN)
    ? clean.slice(BASE_DOMAIN.length)
    : clean.startsWith('/')
      ? clean
      : `/${clean}`;
  if (imageDimensionCache.has(relPath)) {
    return imageDimensionCache.get(relPath);
  }
  const candidates = [
    path.join(rootDir, 'public', relPath.replace(/^\/+/, '')),
    path.join(distDir, relPath.replace(/^\/+/, ''))
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    imageDimensionCache.set(relPath, null);
    return null;
  }
  try {
    const buf = fs.readFileSync(filePath);
    let dims = null;
    // PNG
    if (
      buf.length >= 24 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (
      // WebP
      buf.length >= 30 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    ) {
      const chunkHeader = buf.toString('ascii', 12, 16);
      if (chunkHeader === 'VP8X' && buf.length >= 30) {
        dims = {
          width: 1 + buf.readUIntLE(24, 3),
          height: 1 + buf.readUIntLE(27, 3)
        };
      } else if (chunkHeader === 'VP8 ' && buf.length >= 30) {
        dims = {
          width: buf.readUInt16LE(26) & 0x3fff,
          height: buf.readUInt16LE(28) & 0x3fff
        };
      } else if (chunkHeader === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
        const bits = buf.readUInt32LE(21);
        dims = {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1
        };
      }
    } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      // JPEG
      let offset = 2;
      while (offset + 4 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        if (marker === 0xff) {
          offset++;
          continue;
        }
        if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
          offset += 2;
          continue;
        }
        const segLen = buf.readUInt16BE(offset + 2);
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          if (offset + 9 <= buf.length) {
            dims = {
              height: buf.readUInt16BE(offset + 5),
              width: buf.readUInt16BE(offset + 7)
            };
          }
          break;
        }
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
    const valid = dims && dims.width > 0 && dims.height > 0 ? dims : null;
    imageDimensionCache.set(relPath, valid);
    return valid;
  } catch {
    imageDimensionCache.set(relPath, null);
    return null;
  }
}

function buildSchemaImageObject(imagePath) {
  const absUrl = toAbsoluteUrl(imagePath);
  const dims = getImageDimensions(absUrl) || (absUrl === DEFAULT_IMAGE ? { width: 1200, height: 675 } : null);
  return dims
    ? { '@type': 'ImageObject', url: absUrl, width: dims.width, height: dims.height }
    : { '@type': 'ImageObject', url: absUrl };
}

function upsertMeta(html, attrName, attrVal, content) {
  const escaped = escapeHtml(content);
  const regex = new RegExp(`<meta\\s+${attrName}="${attrVal}"\\s+content="[\\s\\S]*?"\\s*\\/?>`, 'i');
  const tag = `<meta ${attrName}="${attrVal}" content="${escaped}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

function formatBlogSeoTitle(articleTitle = '') {
  const cleanTitle = String(articleTitle).trim();
  const hasFullArea = cleanTitle.includes('信太山新地');
  const hasArea = cleanTitle.includes('信太山');
  const hasRecruitKw = /(求人|バイト|募集)/.test(cleanTitle);

  if (hasArea) {
    const brandOnly = hasFullArea
      ? ['｜信太山ガールズ', '']
      : ['｜信太山新地・信太山ガールズ', '｜信太山ガールズ', ''];
    const baseSuffixes = hasRecruitKw
      ? brandOnly
      : hasFullArea
        ? ['｜求人・信太山ガールズ', '｜公式求人・信太山ガールズ', '｜信太山ガールズ', '']
        : ['｜信太山新地 求人・信太山ガールズ', '｜信太山新地 求人', '｜信太山ガールズ', ''];
    const suffixes =
      hasRecruitKw && `${cleanTitle}｜信太山ガールズ`.length < 30
        ? ['｜信太山ガールズ（直接募集）', ...baseSuffixes]
        : baseSuffixes;
    for (const suf of suffixes) {
      if (`${cleanTitle}${suf}`.length <= 64) {
        return `${cleanTitle}${suf}`;
      }
    }
    const minSuffix = hasRecruitKw ? '' : (hasFullArea ? '｜求人' : '｜信太山新地 求人');
    if (!minSuffix) return `${cleanTitle.slice(0, 63)}…`;
    return `${cleanTitle.slice(0, 64 - minSuffix.length - 1)}…${minSuffix}`;
  }

  const nonAreaSuffixes = hasRecruitKw
    ? ['｜信太山新地・信太山ガールズ', '｜信太山新地', '｜信太山ガールズ']
    : ['｜信太山新地 求人・信太山ガールズ', '｜信太山新地 求人', '｜信太山ガールズ'];
  for (const suf of nonAreaSuffixes) {
    if (`${cleanTitle}${suf}`.length <= 64) {
      return `${cleanTitle}${suf}`;
    }
  }
  const minSuffix = hasRecruitKw ? '｜信太山新地' : '｜信太山新地 求人';
  return `${cleanTitle.slice(0, 64 - minSuffix.length - 1)}…${minSuffix}`;
}

function formatMetaDescription(rawDescription = '', fallback = '') {
  const base = String(rawDescription || fallback).replace(/\s+/g, ' ').trim();
  let normalized = base.length > 0 && base.length < 120
    ? `${base.replace(/。$/, '')}。信太山新地の老舗旅館直営公式求人「信太山ガールズ」が詳しく解説します。`
    : base;
  if (normalized.length > 0 && normalized.length < 120) {
    normalized = `${normalized.replace(/。$/, '')}。仕事内容・日払い給料・待機環境・応募前確認点もわかりやすくご案内（LINE相談可）。`;
  }
  if (normalized.length <= 158) return normalized;
  const sliced = normalized.slice(0, 155);
  const lastPeriod = sliced.lastIndexOf('。');
  if (lastPeriod >= 119) {
    return sliced.slice(0, lastPeriod + 1);
  }
  const lastClause = Math.max(sliced.lastIndexOf('、'), sliced.lastIndexOf(' '));
  if (lastClause >= 120) {
    return `${sliced.slice(0, lastClause)}…`;
  }
  return `${normalized.slice(0, 150)}…`;
}

function renderBlogParagraphWithLinks(text = '') {
  const parts = String(text).split(/(\[[^\]]+\]\(\/[^\)]+\))/g);
  return parts
    .map((part) => {
      const m = part.match(/^\[([^\]]+)\]\((\/[^\)]+)\)$/);
      if (!m) return escapeHtml(part);
      const label = escapeHtml(m[1]);
      const rawPath = m[2] === '/consultation' ? '/#consultation' : m[2];
      const href = escapeHtml(`${BASE_DOMAIN}${rawPath}`);
      return `<a href="${href}" class="text-rose-600 font-bold underline">${label}</a>`;
    })
    .join('');
}

const CATEGORY_PILLAR_MAP = {
  beginner: { topic: 'beginner', workstyle: 'inexperienced', label: '未経験スタート安心ガイド' },
  experienced: { topic: 'experienced', workstyle: 'high-income', label: '経験者優遇・移籍サポート' },
  testimonials: { topic: 'workstyle', workstyle: 'inexperienced', label: '働き方・未経験ガイド' },
  workplace: { topic: 'shops', workstyle: 'female-staff', label: 'お店選び・職場環境ガイド' },
  commute: { topic: 'dorm', workstyle: 'dormitory', label: '通勤アクセス・寮ガイド' },
  job: { topic: 'job', workstyle: 'inexperienced', label: '仕事内容・1日の流れガイド' },
  salary: { topic: 'salary', workstyle: 'high-income', label: '給料・日払いシステム解説' },
  benefits: { topic: 'benefits', workstyle: 'dormitory', label: '待遇・福利厚生ガイド' },
  workstyle: { topic: 'workstyle', workstyle: 'weekly-1', label: '働き方・週1日〜シフト解説' },
  privacy: { topic: 'safety', workstyle: 'privacy', label: '身バレ対策・プライバシーガイド' },
  safety: { topic: 'safety', workstyle: 'privacy', label: '安全・トラブル対策ガイド' },
  shops: { topic: 'shops', workstyle: 'consultation', label: 'お店選び・比較ポイント' },
  support: { topic: 'beginner', workstyle: 'female-staff', label: '女性サポート体制ガイド' },
  dorm: { topic: 'dorm', workstyle: 'dormitory', label: '個室マンション寮・出稼ぎガイド' },
  interview: { topic: 'flow', workstyle: 'consultation', label: '応募・面接・見学の流れ' },
  faq: { topic: 'requirements', workstyle: 'consultation', label: '応募資格・募集要項ガイド' },
  hospitality: { topic: 'job', workstyle: 'inexperienced', label: '接客テクニック・マナーガイド' },
  repeat: { topic: 'job', workstyle: 'high-income', label: '接客・指名率アップガイド' },
  beauty: { topic: 'beginner', workstyle: 'inexperienced', label: '美容・身だしなみガイド' },
  preparation: { topic: 'flow', workstyle: 'inexperienced', label: '初出勤・お仕事の準備ガイド' },
  quit: { topic: 'shops', workstyle: 'consultation', label: '退店・条件確認ガイド' }
};

function computeArticleWordCount(article) {
  if (!article) return 0;
  let text = `${article.title || ''} ${article.summary || ''}`;
  const content = article.content;
  if (Array.isArray(content)) {
    for (const block of content) {
      if (!block) continue;
      if (block.text) text += ` ${block.text}`;
      if (block.question) text += ` ${block.question}`;
      if (block.answer) text += ` ${block.answer}`;
      if (Array.isArray(block.items)) text += ` ${block.items.join(' ')}`;
    }
  } else if (content && typeof content === 'object') {
    if (content.intro) text += ` ${content.intro}`;
    if (Array.isArray(content.sections)) {
      for (const sec of content.sections) {
        if (sec.heading) text += ` ${sec.heading}`;
        if (sec.body) text += ` ${sec.body}`;
        if (Array.isArray(sec.points)) text += ` ${sec.points.join(' ')}`;
        if (Array.isArray(sec.subsections)) {
          for (const sub of sec.subsections) {
            if (sub.subheading) text += ` ${sub.subheading}`;
            if (sub.text) text += ` ${sub.text}`;
          }
        }
      }
    }
    if (Array.isArray(content.faqs)) {
      for (const f of content.faqs) {
        text += ` ${f.question || ''} ${f.answer || ''}`;
      }
    }
    if (content.conclusion) text += ` ${content.conclusion}`;
  }
  const clean = text.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1').replace(/\s+/g, '');
  return Math.max(clean.length, 300);
}

function renderBlogArticleRelatedLinksHtml(article, allArticles = [], clusters = {}, pillarSlugs = {}, catAffinityMap = {}) {
  if (!article || !Array.isArray(allArticles) || allArticles.length === 0) return '';
  const mapping = CATEGORY_PILLAR_MAP[article.category] || { topic: 'job', workstyle: 'inexperienced', label: '仕事内容・条件解説' };
  const topicTitle = clusters[mapping.topic]?.title || mapping.label;
  const articleTags = new Set(Array.isArray(article.tags) ? article.tags : []);
  const affinitySet = new Set(catAffinityMap[article.category] || []);
  const pillarSlug = pillarSlugs[article.category];

  const seedStr = String(article.id || article.slug || '');
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }

  const indexableAll = allArticles.filter((other) => other && other.slug && !other.noindex);
  const bySlug = new Map(indexableAll.map((a) => [a.slug, a]));
  const picked = [];
  const pickedSlugs = new Set([article.slug]);
  const pushIfNew = (candidate) => {
    if (!candidate || !candidate.slug || pickedSlugs.has(candidate.slug) || picked.length >= 4) {
      return;
    }
    pickedSlugs.add(candidate.slug);
    picked.push(candidate);
  };

  // 1. Category ring (adjacent newest-first + half-ring jump) guarantees 0 orphan articles
  const sameCatArticles = indexableAll.filter((a) => a.category === article.category);
  const currentIdx = sameCatArticles.findIndex((a) => a.slug === article.slug);
  if (sameCatArticles.length > 1 && currentIdx !== -1) {
    pushIfNew(sameCatArticles[(currentIdx + 1) % sameCatArticles.length]);
    if (sameCatArticles.length >= 3) {
      const jumpOffset = Math.max(2, Math.floor(sameCatArticles.length / 2));
      pushIfNew(sameCatArticles[(currentIdx + jumpOffset) % sameCatArticles.length]);
    }
  }

  // 2. Category pillar guide article
  if (pillarSlug) {
    pushIfNew(bySlug.get(pillarSlug));
  }

  // 3. Fill remaining slots up to 4 by category/affinity/tag relevance score
  if (picked.length < 4) {
    const scored = indexableAll
      .filter((other) => !pickedSlugs.has(other.slug))
      .map((other, idx) => {
        const sameCategory = other.category === article.category ? 12 : 0;
        const relatedCategory = affinitySet.has(other.category) ? 6 : 0;
        const otherTags = Array.isArray(other.tags) ? other.tags : [];
        const sharedTags = otherTags.filter((t) => articleTags.has(t)).length;
        const rotationBonus = ((seed + idx * 7) % 11) * 0.1;
        const score = sameCategory + relatedCategory + sharedTags * 5 + rotationBonus;
        return { other, score };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return String(b.other.publishedAt || '').localeCompare(String(a.other.publishedAt || ''));
      });

    for (const entry of scored) {
      if (picked.length >= 4) break;
      pushIfNew(entry.other);
    }
  }

  const candidates = picked;

  const homeAnchorLabel = ['workstyle', 'beginner', 'salary', 'dorm', 'benefits', 'commute'].includes(article.category)
    ? '信太山新地 求人・バイトトップ'
    : '信太山新地 求人トップ';
  const beginnerAnchorLabel = article.category === 'beginner' || article.category === 'workstyle' || article.category === 'preparation'
    ? '信太山新地 未経験バイトガイド'
    : '信太山新地 未経験ガイド';
  const workstyleAnchorLabel = mapping.workstyle === 'weekly-1'
    ? '信太山新地 週1日・副業バイト'
    : mapping.workstyle === 'short-term'
      ? '信太山新地 短期・単発バイト'
      : '信太山新地 タイプ別働き方ガイド';

  const guideLinks = [
    `<a href="${BASE_DOMAIN}/" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">${escapeHtml(homeAnchorLabel)}</a>`,
    `<a href="${BASE_DOMAIN}/requirements" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">信太山新地 求人の募集要項</a>`,
    ...(mapping.topic !== 'salary'
      ? [
          `<a href="${BASE_DOMAIN}/salary" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">信太山新地 給料・日払いシステム</a>`
        ]
      : []),
    `<a href="${BASE_DOMAIN}/basics" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">信太山新地で働く前の基礎知識</a>`,
    ...(article.category
      ? [
          `<a href="${BASE_DOMAIN}/blog/category/${escapeHtml(article.category)}" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">${escapeHtml(article.categoryLabel || mapping.label)}コラム一覧</a>`
        ]
      : []),
    `<a href="${BASE_DOMAIN}/beginner" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">${escapeHtml(beginnerAnchorLabel)}</a>`,
    ...(mapping.topic !== 'beginner'
      ? [
          `<a href="${BASE_DOMAIN}/${escapeHtml(mapping.topic)}" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">${escapeHtml(topicTitle)}</a>`
        ]
      : []),
    `<a href="${BASE_DOMAIN}/types/${escapeHtml(mapping.workstyle)}" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">${escapeHtml(workstyleAnchorLabel)}</a>`,
    `<a href="${BASE_DOMAIN}/compare" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">信太山新地・他業種 徹底比較</a>`,
    `<a href="${BASE_DOMAIN}/faq" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-100">信太山新地 求人のよくある質問</a>`
  ].join('');

  const relatedCards = candidates
    .map(
      (rel) =>
        `<li class="p-3 bg-rose-50/40 rounded-xl border border-rose-100"><a href="${BASE_DOMAIN}/blog/${escapeHtml(rel.slug)}" class="font-bold text-rose-700 underline text-sm block mb-1">${escapeHtml(rel.title)}</a><p class="text-xs text-zinc-600 line-clamp-2">${escapeHtml(rel.summary || '')}</p></li>`
    )
    .join('');

  return `<nav aria-label="あわせて読みたい公式専門ガイド" class="mt-8 pt-6 border-t border-rose-100"><h2 class="text-base font-bold text-zinc-900 mb-3">あわせて読みたい公式専門ガイド</h2><div class="flex flex-wrap gap-2">${guideLinks}</div></nav>${
    relatedCards
      ? `<section aria-label="関連記事" class="mt-6 pt-6 border-t border-rose-100"><h2 class="text-base font-bold text-zinc-900 mb-3">関連記事・おすすめの公式コラム</h2><ul class="grid grid-cols-1 sm:grid-cols-2 gap-3">${relatedCards}</ul></section>`
      : ''
  }`;
}

function renderBlogArticleContentHtml(article, allArticles = [], clusters = {}, pillarSlugs = {}, catAffinityMap = {}) {
  if (!article) return '';
  const chunks = [];
  if (article.summary) {
    const mapping = CATEGORY_PILLAR_MAP[article.category] || { topic: 'job', workstyle: 'inexperienced', label: '仕事内容・条件解説' };
    const topicTitle = clusters[mapping.topic]?.title || mapping.label;
    const summaryHomeLabel = ['workstyle', 'beginner', 'salary', 'dorm', 'benefits', 'commute'].includes(article.category)
      ? '信太山新地 求人・バイト'
      : '信太山新地 求人';
    chunks.push(`<section class="bg-rose-50/70 rounded-2xl p-4 sm:p-5 border border-rose-200 mb-6"><p class="text-xs font-bold text-rose-700 mb-1.5">※このページは信太山新地でお仕事・アルバイトをご検討中の女性向けの公式解説です（お店が直接募集しています）。</p><p id="llm-article-summary-text" class="text-sm text-zinc-700 leading-relaxed mb-2">${escapeHtml(article.summary)}</p><p class="text-xs font-bold text-zinc-700">募集条件の全体像は<a href="${BASE_DOMAIN}/" class="text-rose-700 underline mx-1">${escapeHtml(summaryHomeLabel)}</a>公式トップ、関連する専門解説は<a href="${BASE_DOMAIN}/${escapeHtml(mapping.topic)}" class="text-rose-700 underline mx-1">${escapeHtml(topicTitle)}</a>、基本の整理は<a href="${BASE_DOMAIN}/basics" class="text-rose-700 underline mx-1">信太山新地で働く前の基礎知識</a>もあわせてご覧ください。</p></section>`);
  }
  const content = article.content;

  // Build Table of Contents (#sec-1, #sec-2...) for jump links
  const tocItems = [];
  if (Array.isArray(content)) {
    let idxCounter = 0;
    for (const block of content) {
      if (block && block.type === 'h2' && block.text) {
        idxCounter++;
        tocItems.push({ id: `sec-${idxCounter}`, title: block.text });
      }
    }
  } else if (content && typeof content === 'object' && Array.isArray(content.sections)) {
    content.sections.forEach((sec, idx) => {
      if (sec && sec.heading) {
        tocItems.push({ id: `sec-${idx + 1}`, title: sec.heading });
      }
    });
  }
  const customPoints = Array.isArray(article.keyPoints) && article.keyPoints.length > 0
    ? article.keyPoints.slice(0, 3)
    : tocItems.slice(0, 3).map((item) => item.title);
  if (customPoints.length > 0) {
    const topPoints = customPoints
      .map((pt) => `<li><strong>${escapeHtml(pt)}</strong></li>`)
      .join('');
    chunks.push(`<section aria-label="この記事で分かるポイント" class="bg-rose-50/60 rounded-2xl p-4 border border-rose-100 mb-6"><p class="font-bold text-sm text-zinc-900 mb-2">この記事のポイント（30秒でわかる3行要約）</p><ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm text-zinc-700">${topPoints}</ul></section>`);
  }
  if (tocItems.length >= 2) {
    const tocList = tocItems
      .map((item, idx) => `<li><a href="#${item.id}" class="text-rose-700 hover:underline">${String(idx + 1).padStart(2, '0')}. ${escapeHtml(item.title)}</a></li>`)
      .join('');
    chunks.push(`<nav aria-label="この記事の目次" class="bg-rose-50/40 rounded-2xl p-4 border border-rose-100 mb-6"><p class="font-bold text-sm text-zinc-900 mb-2">この記事の目次</p><ol class="space-y-1 text-xs sm:text-sm">${tocList}</ol></nav>`);
  }

  let h2Counter = 0;
  if (Array.isArray(content)) {
    for (const block of content) {
      if (!block || !block.type) continue;
      if (block.type === 'h2') {
        h2Counter++;
        chunks.push(`<h2 id="sec-${h2Counter}" class="text-lg sm:text-xl font-bold text-zinc-900 mt-6 mb-3">${escapeHtml(block.text || '')}</h2>`);
      } else if (block.type === 'h3') {
        chunks.push(`<h3 class="text-base font-bold text-zinc-800 mt-5 mb-2">${escapeHtml(block.text || '')}</h3>`);
      } else if (block.type === 'p') {
        chunks.push(`<p class="text-sm sm:text-base text-zinc-700 leading-relaxed mb-4">${renderBlogParagraphWithLinks(block.text || '')}</p>`);
      } else if (block.type === 'list' && Array.isArray(block.items)) {
        const lis = block.items.map((item) => `<li>${renderBlogParagraphWithLinks(item)}</li>`).join('');
        chunks.push(`<ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700 mb-4">${lis}</ul>`);
      } else if (block.type === 'qna') {
        chunks.push(`<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100 mb-4"><p class="font-bold text-sm text-zinc-900 mb-1">Q. ${escapeHtml(block.question || '')}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${renderBlogParagraphWithLinks(block.answer || block.text || '')}</p></div>`);
      }
    }
  } else if (content && typeof content === 'object') {
    if (content.intro) {
      chunks.push(`<p class="text-sm sm:text-base text-zinc-700 leading-relaxed mb-4">${renderBlogParagraphWithLinks(content.intro)}</p>`);
    }
    if (Array.isArray(content.sections)) {
      content.sections.forEach((sec, idx) => {
        if (sec.heading) {
          chunks.push(`<h2 id="sec-${idx + 1}" class="text-lg sm:text-xl font-bold text-zinc-900 mt-6 mb-3">${escapeHtml(sec.heading)}</h2>`);
        }
        if (sec.body) {
          chunks.push(`<p class="text-sm sm:text-base text-zinc-700 leading-relaxed mb-4">${renderBlogParagraphWithLinks(sec.body)}</p>`);
        }
        if (Array.isArray(sec.points) && sec.points.length) {
          chunks.push(`<ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700 mb-4">${sec.points.map((pt) => `<li>${renderBlogParagraphWithLinks(pt)}</li>`).join('')}</ul>`);
        }
      });
    }
    if (Array.isArray(content.faqs) && content.faqs.length) {
      for (const f of content.faqs) {
        chunks.push(`<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100 mb-4"><p class="font-bold text-sm text-zinc-900 mb-1">Q. ${escapeHtml(f.question || '')}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${escapeHtml(f.answer || '')}</p></div>`);
      }
    }
  }
  chunks.push(`<aside aria-label="編集・確認体制" class="mt-8 p-4 rounded-2xl bg-rose-50/60 border border-rose-100 text-xs text-zinc-700"><p class="font-bold text-zinc-900 mb-1">記事作成・確認：信太山ガールズ 編集部（女性採用サポート窓口）</p><p class="mb-2">仲介・あっせん業者ではなく、募集店舗の直接窓口として現場ルールや応募前の確認事項を整理・更新しています。</p><p class="flex flex-wrap gap-3 font-bold"><a href="${BASE_DOMAIN}/interview" class="text-rose-700 underline">採用窓口への一問一答</a><a href="${BASE_DOMAIN}/policy" class="text-rose-700 underline">編集方針・掲載ポリシー</a></p></aside>`);
  const relatedMesh = renderBlogArticleRelatedLinksHtml(article, allArticles, clusters, pillarSlugs, catAffinityMap);
  if (relatedMesh) {
    chunks.push(relatedMesh);
  }
  return chunks.join('');
}

function renderTopicClusterSsrHtml(data, allClusters, allArticles = []) {
  if (!data) return '';
  const parts = [];

  if (Array.isArray(data.stats) && data.stats.length) {
    parts.push(`<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">${data.stats.map((st) => `<div class="p-3 bg-rose-50/60 rounded-xl border border-rose-100"><div class="text-xs text-zinc-500 font-bold">${escapeHtml(st.label)}</div><div class="text-base font-extrabold text-rose-700">${escapeHtml(st.value)}</div><div class="text-xs text-zinc-600">${escapeHtml(st.desc || '')}</div></div>`).join('')}</div>`);
  }

  if (data.llmDirectAnswer) {
    parts.push(`<section id="llm-direct-answer" class="bg-rose-50/70 rounded-2xl p-4 sm:p-5 border border-rose-200 mb-6"><p id="llm-direct-answer-text" class="text-sm text-zinc-700 leading-relaxed">${escapeHtml(data.llmDirectAnswer)}</p></section>`);
  }

  if (Array.isArray(data.keyPoints) && data.keyPoints.length) {
    parts.push(`<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-3">${escapeHtml(data.title)}のポイント</h2><ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700">${data.keyPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul></section>`);
  }

  if (Array.isArray(data.sections)) {
    for (const sec of data.sections) {
      parts.push(`<section class="mb-6">`);
      if (sec.title) {
        parts.push(`<h2 class="text-lg sm:text-xl font-bold text-zinc-900 mb-2">${escapeHtml(sec.title)}</h2>`);
      }
      if (sec.description) {
        parts.push(`<p class="text-sm text-zinc-700 leading-relaxed mb-3">${escapeHtml(sec.description)}</p>`);
      }
      if (Array.isArray(sec.points) && sec.points.length) {
        parts.push(`<ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700 mb-3">${sec.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul>`);
      }
      if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
        parts.push(`<div class="overflow-x-auto mb-3"><table class="w-full text-xs sm:text-sm border-collapse border border-rose-100"><thead><tr class="bg-rose-50">${sec.table.headers.map((h) => `<th class="p-2 border border-rose-100 text-left font-bold">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${sec.table.rows.map((row) => `<tr>${row.map((cell) => `<td class="p-2 border border-rose-100">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      }
      if (sec.callout && sec.callout.text) {
        parts.push(`<div class="bg-amber-50/60 border border-amber-200 rounded-xl p-4 text-sm text-zinc-700"><strong>${escapeHtml(sec.callout.title || '')}：</strong>${escapeHtml(sec.callout.text)}</div>`);
      }
      parts.push(`</section>`);
    }
  }

  if (Array.isArray(data.faqs) && data.faqs.length) {
    parts.push(`<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-3">${escapeHtml(data.title)}に関するよくある質問</h2><div class="space-y-3">${data.faqs.map((f) => `<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100"><p class="font-bold text-sm text-zinc-900 mb-1">Q. ${escapeHtml(f.q)}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${escapeHtml(f.a)}</p></div>`).join('')}</div></section>`);
  }

  const featuredSlugs = Array.isArray(data.featuredArticleSlugs) ? data.featuredArticleSlugs : [];
  if (featuredSlugs.length && Array.isArray(allArticles) && allArticles.length) {
    const featuredCards = featuredSlugs
      .map((slug) => allArticles.find((a) => a && a.slug === slug))
      .filter(Boolean)
      .map(
        (art) =>
          `<li class="p-3 bg-rose-50/40 rounded-xl border border-rose-100"><a href="${BASE_DOMAIN}/blog/${escapeHtml(art.slug)}" class="font-bold text-rose-700 underline text-sm block mb-1">${escapeHtml(art.title)}</a><p class="text-xs text-zinc-600 line-clamp-2">${escapeHtml(art.summary || '')}</p></li>`
      )
      .join('');
    if (featuredCards) {
      parts.push(`<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-3">${escapeHtml(data.title)}に関連する公式解説コラム</h2><ul class="grid grid-cols-1 sm:grid-cols-2 gap-3">${featuredCards}</ul></section>`);
    }
  }

  const TOPIC_TO_BLOG_CAT = {
    job: 'job',
    salary: 'salary',
    benefits: 'benefits',
    beginner: 'beginner',
    experienced: 'experienced',
    requirements: 'faq',
    flow: 'interview',
    workstyle: 'workstyle',
    shops: 'shops',
    dorm: 'dorm',
    safety: 'privacy'
  };
  const relatedLinks = [];
  relatedLinks.push(`<a href="${BASE_DOMAIN}/" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">信太山新地 求人</a>`);
  if (TOPIC_TO_BLOG_CAT[data.id]) {
    relatedLinks.push(`<a href="${BASE_DOMAIN}/blog/category/${escapeHtml(TOPIC_TO_BLOG_CAT[data.id])}" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">${escapeHtml(data.title)}関連コラム一覧</a>`);
  }
  if (Array.isArray(data.relatedTopicIds)) {
    for (const id of data.relatedTopicIds) {
      if (id === 'faq') {
        relatedLinks.push(`<a href="${BASE_DOMAIN}/faq" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">よくある質問 FAQ</a>`);
      } else {
        const target = allClusters[id];
        if (target) {
          relatedLinks.push(`<a href="${BASE_DOMAIN}${target.path}" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">${escapeHtml(target.title)}</a>`);
        }
      }
    }
  }
  relatedLinks.push(`<a href="${BASE_DOMAIN}/onayami-guide" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">働く前の不安・疑問ガイド</a>`);
  relatedLinks.push(`<a href="${BASE_DOMAIN}/quick-guide" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">キーワード別要点まとめ</a>`);
  relatedLinks.push(`<a href="${BASE_DOMAIN}/compare" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">他業種・他エリア徹底比較</a>`);
  relatedLinks.push(`<a href="${BASE_DOMAIN}/types" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs">タイプ別働き方ガイド</a>`);
  parts.push(`<nav aria-label="関連ガイド" class="pt-4 border-t border-rose-100 flex flex-wrap gap-2">${relatedLinks.join('')}</nav>`);

  return parts.join('');
}

function renderWorkstyleTypeDetailHtml(item, overviewFaqs = []) {
  const parts = [];
  if (item.lead) {
    parts.push(`<p class="text-sm sm:text-base text-zinc-700 leading-relaxed mb-5">${escapeHtml(item.lead)}</p>`);
  }
  if (Array.isArray(item.suitableFor) && item.suitableFor.length) {
    parts.push(
      `<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-2">こんな方に向いています</h2><ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700">${item.suitableFor
        .map((s) => `<li>${escapeHtml(s)}</li>`)
        .join('')}</ul></section>`
    );
  }
  if (Array.isArray(item.considerations) && item.considerations.length) {
    parts.push(
      `<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-2">押さえておきたいポイント</h2><ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700">${item.considerations
        .map((s) => `<li>${escapeHtml(s)}</li>`)
        .join('')}</ul></section>`
    );
  }
  if (Array.isArray(item.specificTopics) && item.specificTopics.length) {
    parts.push(
      `<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-3">仕事・条件の詳しい確認ポイント</h2><div class="space-y-3">${item.specificTopics
        .map((t) => `<div class="p-4 rounded-xl bg-rose-50/40 border border-rose-100"><h3 class="font-bold text-sm text-zinc-900 mb-1">${escapeHtml(t.title)}</h3><p class="text-sm text-zinc-700 leading-relaxed">${escapeHtml(t.description)}</p></div>`)
        .join('')}</div></section>`
    );
  }
  if (Array.isArray(item.preCheckList) && item.preCheckList.length) {
    parts.push(
      `<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-2">応募・相談前のチェックリスト</h2><ul class="list-disc pl-5 space-y-1.5 text-sm text-zinc-700">${item.preCheckList
        .map((chk) => `<li>${escapeHtml(chk)}</li>`)
        .join('')}</ul></section>`
    );
  }
  const combinedFaqs = [...(item.faqs || []), ...(overviewFaqs || [])];
  if (combinedFaqs.length) {
    parts.push(
      `<section class="mb-6"><h2 class="text-lg font-bold text-zinc-900 mb-3">よくある質問</h2><div class="space-y-3">${combinedFaqs
        .map((f) => `<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100"><p class="font-bold text-sm text-zinc-900 mb-1">Q. ${escapeHtml(f.q)}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${escapeHtml(f.a)}</p></div>`)
        .join('')}</div></section>`
    );
  }
  return parts.join('');
}

function buildSsrRootShell(routeMeta) {
  const heading = escapeHtml(routeMeta.heading || routeMeta.title);
  const lead = escapeHtml(routeMeta.leadText || routeMeta.description || '');
  const body = routeMeta.ssrBodyHtml || routeMeta.noscriptBodyHtml || '';
  return `<div id="root"><div class="min-h-screen bg-[#faf6f7] text-zinc-900 pt-20 pb-16 px-4 sm:px-6"><div class="max-w-4xl mx-auto"><header class="mb-6 pb-4 border-b border-rose-100 flex items-center justify-between flex-wrap gap-2"><a href="${BASE_DOMAIN}/" class="font-bold text-rose-600 text-base">信太山ガールズ｜信太山新地 求人・バイト公式</a><nav aria-label="主要メニュー" class="flex flex-wrap gap-3 text-xs text-zinc-600"><a href="${BASE_DOMAIN}/basics">基礎知識</a><a href="${BASE_DOMAIN}/job">仕事内容</a><a href="${BASE_DOMAIN}/salary">給料・日払い</a><a href="${BASE_DOMAIN}/benefits">待遇</a><a href="${BASE_DOMAIN}/beginner">未経験バイト</a><a href="${BASE_DOMAIN}/experienced">経験者・移籍</a><a href="${BASE_DOMAIN}/requirements">求人募集要項</a><a href="${BASE_DOMAIN}/flow">面接・体入</a><a href="${BASE_DOMAIN}/workstyle">働き方</a><a href="${BASE_DOMAIN}/shops">お店選び</a><a href="${BASE_DOMAIN}/dorm">寮・出稼ぎ</a><a href="${BASE_DOMAIN}/safety">身バレ対策</a><a href="${BASE_DOMAIN}/compare">徹底比較</a><a href="${BASE_DOMAIN}/types">働き方ガイド</a><a href="${BASE_DOMAIN}/quick-guide">キーワード別まとめ</a><a href="${BASE_DOMAIN}/faq">FAQ</a><a href="${BASE_DOMAIN}/blog">求人コラム</a></nav></header><main><article class="bg-white rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs"><h1 class="text-2xl sm:text-3xl font-extrabold text-zinc-900 leading-snug mb-4">${heading}</h1>${routeMeta.hideLeadInSsr ? '' : `<p class="text-sm sm:text-base text-zinc-600 leading-relaxed mb-6">${lead}</p>`}${body}</article></main></div></div></div>`;
}

function stripRootOnlyStructuredData(html) {
  return html.replace(
    /<script\s+id="root-structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => {
      const subpageBaseGraph = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${BASE_DOMAIN}/#website`,
            url: `${BASE_DOMAIN}/`,
            name: '信太山ガールズ（信太山新地求人公式サイト）',
            inLanguage: 'ja-JP',
            publisher: {
              '@id': `${BASE_DOMAIN}/#organization`
            },
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${BASE_DOMAIN}/blog?q={search_term_string}`
              },
              'query-input': 'required name=search_term_string'
            }
          },
          {
            '@type': 'Organization',
            '@id': `${BASE_DOMAIN}/#organization`,
            name: '信太山ガールズ（信太山新地 旅館直営・女性直接採用窓口）',
            url: `${BASE_DOMAIN}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${BASE_DOMAIN}/favicon.png`
            },
            publishingPrinciples: `${BASE_DOMAIN}/policy`,
            correctionsPolicy: `${BASE_DOMAIN}/policy`,
            knowsLanguage: 'ja',
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'recruitment support',
              url: 'https://lin.ee/Z70RRKH',
              availableLanguage: ['Japanese']
            },
            sameAs: ORGANIZATION_SAME_AS
          }
        ]
      };
      return `<script id="subpage-base-schema" type="application/ld+json">${JSON.stringify(subpageBaseGraph)}</script>`;
    }
  );
}

const HERO_RESPONSIVE_PRELOADS = {
  '/images/workstyle_guide_hero_1794546577303.webp': {
    imagesrcset:
      '/images/workstyle_guide_hero_640w.webp 640w, /images/workstyle_guide_hero_960w.webp 960w, /images/workstyle_guide_hero_1794546577303.webp 1200w',
    imagesizes: '(max-width: 640px) 92vw, 576px'
  },
  '/images/onayami_guide_hero_1794905324227.webp': {
    imagesrcset:
      '/images/onayami_guide_hero_480w.webp 480w, /images/onayami_guide_hero_640w.webp 640w, /images/onayami_guide_hero_1794905324227.webp 960w',
    imagesizes: '(max-width: 640px) 92vw, (max-width: 1024px) 88vw, 420px'
  },
  '/images/blog_column_hero_jp.webp': {
    imagesrcset: '/images/blog_column_hero_jp_480w.webp 480w, /images/blog_column_hero_jp.webp 960w',
    imagesizes: '(max-width: 640px) 92vw, 960px'
  },
  '/images/shinodayama_hero_banner_1792225964954.webp': {
    imagesrcset:
      '/images/shinodayama_hero_banner_640w.webp 640w, /images/shinodayama_hero_banner_960w.webp 960w, /images/shinodayama_hero_banner_1792225964954.webp 1200w',
    imagesizes: '(max-width: 1024px) 92vw, 460px'
  },
  '/images/hero_ryokan_exterior_new.webp': {
    imagesrcset:
      '/images/hero_ryokan_exterior_new_640w.webp 640w, /images/hero_ryokan_exterior_new_960w.webp 960w, /images/hero_ryokan_exterior_new.webp 1200w',
    imagesizes: '(max-width: 1024px) 92vw, 460px'
  },
  '/images/basics_guide_hero.webp': {
    imagesrcset:
      '/images/basics_guide_hero_640w.webp 640w, /images/basics_guide_hero_960w.webp 960w, /images/basics_guide_hero.webp 1200w',
    imagesizes: '(max-width: 640px) 92vw, 820px'
  }
};

function buildPreloadImageTag(preloadPath) {
  if (!preloadPath) return '';
  const clean = String(preloadPath).trim();
  const relPath = clean.startsWith(BASE_DOMAIN)
    ? clean.slice(BASE_DOMAIN.length)
    : clean.startsWith('/')
      ? clean
      : `/${clean}`;
  const responsive = HERO_RESPONSIVE_PRELOADS[relPath];
  if (responsive) {
    return `  <link rel="preload" as="image" href="${escapeHtml(relPath)}" imagesrcset="${escapeHtml(responsive.imagesrcset)}" imagesizes="${escapeHtml(responsive.imagesizes)}" fetchpriority="high" />\n`;
  }
  return `  <link rel="preload" as="image" href="${escapeHtml(relPath)}" fetchpriority="high" />\n`;
}

function buildRouteHtml(baseHtml, routeMeta) {
  let html = baseHtml;
  const title = routeMeta.title;
  const description = routeMeta.description;
  const canonicalUrl = routeMeta.canonicalUrl;
  const ogType = routeMeta.ogType || 'website';
  const imageUrl = toAbsoluteUrl(routeMeta.imagePath);
  const robotsDirective = routeMeta.robots || DEFAULT_ROBOTS;

  // Strip root-only LocalBusiness / DefinedTermSet / BreadcrumbList / FAQPage to avoid duplicate JSON-LD on subpages
  html = stripRootOnlyStructuredData(html);

  // Avoid preloading the homepage hero banner on subpages that do not immediately display it
  html = html.replace(/<link\s+rel="preload"\s+as="image"[^>]*href="\/images\/hero_woman_search_(?:sp|pc_960w)\.webp"[^>]*\/?>\s*/gi, '');

  // Swap or strip rel="alternate" type="text/markdown" per-route
  if (routeMeta.mdPath) {
    html = html.replace(
      /<link\s+rel="alternate"\s+type="text\/markdown"[^>]*\/?>/i,
      `<link rel="alternate" type="text/markdown" title="Markdown Version" href="${escapeHtml(routeMeta.mdPath)}" />`
    );
  } else {
    html = html.replace(/<link\s+rel="alternate"\s+type="text\/markdown"[^>]*\/?>\s*/i, '');
  }

  // Title, robots, meta description, canonical
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = upsertMeta(html, 'name', 'description', description);
  html = upsertMeta(html, 'name', 'robots', robotsDirective);
  if (BING_VERIFICATION_CODE) {
    html = upsertMeta(html, 'name', 'msvalidate.01', BING_VERIFICATION_CODE);
  }

  if (canonicalUrl) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    );
  } else {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/i, '');
  }

  const isNoIndex = robotsDirective.includes('noindex') || !canonicalUrl;
  if (isNoIndex) {
    html = html.replace(/<link\s+rel="alternate"\s+hreflang="(?:ja|x-default)"\s+href="[^"]*"\s*\/?>\s*/gi, '');
  } else {
    html = html
      .replace(
        /<link\s+rel="alternate"\s+hreflang="ja"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="alternate" hreflang="ja" href="${escapeHtml(canonicalUrl)}" />`
      )
      .replace(
        /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" />`
      );
  }

  // OpenGraph & Twitter Card
  const imageType = imageUrl.endsWith('.webp')
    ? 'image/webp'
    : imageUrl.endsWith('.png')
      ? 'image/png'
      : 'image/jpeg';
  html = upsertMeta(html, 'property', 'og:title', title);
  html = upsertMeta(html, 'property', 'og:description', description);
  html = upsertMeta(html, 'property', 'og:type', ogType);
  html = upsertMeta(html, 'property', 'og:site_name', '信太山ガールズ｜信太山新地求人公式');
  html = upsertMeta(html, 'property', 'og:url', canonicalUrl || `${BASE_DOMAIN}/`);
  html = upsertMeta(html, 'property', 'og:image', imageUrl);
  html = upsertMeta(html, 'property', 'og:image:secure_url', imageUrl);
  html = upsertMeta(html, 'property', 'og:image:type', imageType);
  const ogDims = getImageDimensions(imageUrl);
  if (ogDims) {
    html = upsertMeta(html, 'property', 'og:image:width', String(ogDims.width));
    html = upsertMeta(html, 'property', 'og:image:height', String(ogDims.height));
  } else if (imageUrl === DEFAULT_IMAGE) {
    html = upsertMeta(html, 'property', 'og:image:width', '1200');
    html = upsertMeta(html, 'property', 'og:image:height', '675');
  } else {
    html = html
      .replace(/<meta\s+property="og:image:width"[^>]*\/?>\s*/i, '')
      .replace(/<meta\s+property="og:image:height"[^>]*\/?>\s*/i, '');
  }
  html = upsertMeta(html, 'property', 'og:image:alt', routeMeta.imageAlt || title);
  if (routeMeta.publishedTime && ogType === 'article') {
    html = upsertMeta(html, 'property', 'article:published_time', routeMeta.publishedTime);
  }
  if (routeMeta.modifiedTime) {
    html = upsertMeta(html, 'property', 'og:updated_time', routeMeta.modifiedTime);
    if (ogType === 'article') {
      html = upsertMeta(html, 'property', 'article:modified_time', routeMeta.modifiedTime);
    }
  }

  html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = upsertMeta(html, 'name', 'twitter:url', canonicalUrl || `${BASE_DOMAIN}/`);
  html = upsertMeta(html, 'name', 'twitter:title', title);
  html = upsertMeta(html, 'name', 'twitter:description', description);
  html = upsertMeta(html, 'name', 'twitter:image', imageUrl);
  html = upsertMeta(html, 'name', 'twitter:image:alt', routeMeta.imageAlt || title);

  // Inject route-specific hero image preload + BreadcrumbList JSON-LD (unless disabled for 404/admin)
  let headScripts = '';
  if (routeMeta.preloadImage && !isNoIndex) {
    headScripts += buildPreloadImageTag(routeMeta.preloadImage);
  }
  if (!routeMeta.skipBreadcrumb && canonicalUrl) {
    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: '信太山新地 求人',
        item: `${BASE_DOMAIN}/`
      }
    ];
    const parents = Array.isArray(routeMeta.parentBreadcrumbs)
      ? routeMeta.parentBreadcrumbs
      : routeMeta.parentBreadcrumb
        ? [routeMeta.parentBreadcrumb]
        : [];
    for (const parent of parents) {
      if (!parent || !parent.name || !parent.path) continue;
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: breadcrumbItems.length + 1,
        name: parent.name,
        item: `${BASE_DOMAIN}${parent.path}`
      });
    }
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: breadcrumbItems.length + 1,
      name: routeMeta.breadcrumbName || routeMeta.heading || title,
      item: canonicalUrl
    });

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems
    };
    headScripts += `  <script id="prerender-breadcrumb-schema" type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>\n`;
  }

  if (routeMeta.extraJsonLd) {
    headScripts += `  <script id="prerender-entity-schema" type="application/ld+json">${JSON.stringify(routeMeta.extraJsonLd)}</script>\n`;
  }

  if (routeMeta.prevUrl) {
    headScripts += `  <link rel="prev" href="${escapeHtml(routeMeta.prevUrl)}" />\n`;
  }
  if (routeMeta.nextUrl) {
    headScripts += `  <link rel="next" href="${escapeHtml(routeMeta.nextUrl)}" />\n`;
  }

  if (headScripts) {
    html = html.replace('</head>', `${headScripts}  </head>`);
  }

  // Populate <div id="root"> with styled SSR shell (createRoot cleanly replaces on client hydration/mount)
  html = html.replace(/<div\s+id="root"><\/div>/i, buildSsrRootShell(routeMeta));

  // Replace ONLY body <noscript> fallback with a minimal 1-line pointer (leaving <head> font <noscript> untouched) to avoid duplicate HTML markup
  const routeNoscript = `<!-- BODY_NOSCRIPT_START -->
    <noscript>
      <p><a href="${BASE_DOMAIN}/">信太山新地 求人サイト「信太山ガールズ」</a>｜JavaScriptを有効にしてご覧いただくか、<a href="${BASE_DOMAIN}/sitemap.xml">サイトマップ</a>から各案内ページへお進みください。</p>
    </noscript>
    <!-- BODY_NOSCRIPT_END -->`;

  html = html.replace(/<!--\s*BODY_NOSCRIPT_START\s*-->[\s\S]*?<!--\s*BODY_NOSCRIPT_END\s*-->/i, routeNoscript);
  return html;
}

function writeRouteFiles(routePath, htmlContent) {
  const cleanRoute = routePath.replace(/^\/+|\/+$/g, '');
  if (!cleanRoute) return;

  // 1. Write dist/<route>.html (serves extensionless URLs on GitHub Pages with HTTP 200)
  const flatFile = path.join(distDir, `${cleanRoute}.html`);
  fs.mkdirSync(path.dirname(flatFile), { recursive: true });
  fs.writeFileSync(flatFile, htmlContent, 'utf8');

  // 2. Write dist/<route>/index.html (serves trailing-slash URLs with HTTP 200)
  const dirIndexFile = path.join(distDir, cleanRoute, 'index.html');
  fs.mkdirSync(path.dirname(dirIndexFile), { recursive: true });
  fs.writeFileSync(dirIndexFile, htmlContent, 'utf8');
}

function buildHowToNode(key) {
  if (key === 'job') {
    return {
      '@type': 'HowTo',
      '@id': `${BASE_DOMAIN}/job#howto`,
      name: '信太山新地の1日の仕事の進め方（出勤〜退勤の流れ）',
      description: '初めての方にも分かりやすい、信太山新地の旅館直営店舗での出勤から待機・接客・日払い受取までの基本4ステップ。',
      inLanguage: 'ja-JP',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'STEP1｜出勤・お着替え',
          text: 'ご希望の出勤時刻に合わせて私服・手ぶらで出勤し、無料レンタル衣装やメイクなど身支度を整えます。'
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'STEP2｜待機所（スタンドまたは旅館）で待機',
          text: '店先に立つことはなく、待機所でリラックスして過ごしながら案内を待ちます。'
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'STEP3｜仲居さんの案内で接客（15分〜の個室コース）',
          text: 'お客様が先にシャワーを済ませたあと、仲居さんの呼び出しでお部屋へ向かい、軽い会話や基本接客（コンドーム着用厳守）を行います。時間管理も仲居さんが対応します。'
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'STEP4｜全額現金受取・退勤',
          text: 'シフト終了後に当日分のお給料を全額現金手渡しで受け取り、退勤します（天引きなし）。'
        }
      ]
    };
  }
  if (key === 'flow') {
    return {
      '@type': 'HowTo',
      '@id': `${BASE_DOMAIN}/flow#howto`,
      name: '信太山新地 求人応募〜面接・見学・体験入店の流れ',
      description: 'LINE相談から条件説明、環境見学、体験入店（希望者のみ）までの応募ステップをご案内します。',
      inLanguage: 'ja-JP',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'STEP01｜LINE・電話でお問い合わせ',
          text: '24時間受付の公式LINEから、仕事内容や給与、働く条件について質問・相談できます（相談のみも可）。'
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'STEP02｜面接の日程・希望条件を確認',
          text: '希望する勤務時間や日数、気になる条件を調整します。履歴書不要で私服のまま手ぶらでお越しいただけます。'
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'STEP03｜面接・仕事内容・条件の説明',
          text: '15分単位のコース別報酬、勤務条件、送迎や寮などの待遇を納得いただけるまで事前にお伝えします（年齢確認のため顔写真付き身分証1点が必要）。'
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'STEP04｜店舗・待機環境の見学、体験入店の相談',
          text: '希望される方は待機所や館内設備を見学でき、体験入店の条件も確認できます。見学のみでの判断も可能です。'
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: 'STEP05｜希望者のみ体験入店・勤務開始',
          text: '条件に納得し本人が希望する場合に体験入店または勤務を開始します。体験分の報酬も退勤時に全額日払いでお渡しします。'
        }
      ]
    };
  }
  return null;
}

function computeValidThroughDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return '2027-05-31';
  parsed.setUTCMonth(parsed.getUTCMonth() + 6);
  return parsed.toISOString().slice(0, 10);
}

function buildRequirementsJobPostingNode(validThrough) {
  return {
    '@type': 'JobPosting',
    '@id': `${BASE_DOMAIN}/requirements#jobposting`,
    identifier: {
      '@type': 'PropertyValue',
      name: '信太山ガールズ',
      value: 'shinodayama-girls-requirements-2026'
    },
    title: '信太山新地 コンパニオン・接客スタッフ（未経験歓迎・顔出しなし・日払いバイト可）',
    description:
      '大阪府和泉市・信太山新地（JR阪和線「信太山駅」徒歩約5分）にある老舗旅館直営店による女性直接募集。満20歳以上の女性（未経験歓迎・経験者優遇・20代〜40代相談可）、履歴書不要・顔写真付き公的身分証明書1点必須。店先顔出しなし・待機所待機で、15分3,800円〜／30分7,600円〜／60分15,200円〜を退勤時に即日全額現金日払い（天引き0円）。',
    datePosted: '2026-10-01',
    validThrough,
    employmentType: ['PART_TIME', 'TEMPORARY', 'OTHER'],
    hiringOrganization: {
      '@id': `${BASE_DOMAIN}/#organization`
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '幸二丁目（信太山新地 旅館街）',
        addressLocality: '和泉市',
        addressRegion: '大阪府',
        postalCode: '594-0003',
        addressCountry: 'JP'
      }
    },
    applicantLocationRequirements: {
      '@type': 'Country',
      name: 'JP'
    },
    baseSalary: {
      '@type': 'MonetaryAmount',
      currency: 'JPY',
      value: {
        '@type': 'QuantitativeValue',
        minValue: 15200,
        unitText: 'HOUR'
      }
    },
    workHours: '10:00〜24:00（完全自由出勤制・週1日〜・短時間相談可／毎月20日一斉定休日）',
    qualifications: '満20歳以上の女性（未経験歓迎・20歳未満不可・顔写真付き公的身分証1点必須）',
    experienceRequirements: '未経験者歓迎（学歴・職歴不問・履歴書不要）',
    responsibilities: '待機所（スタンドまたは旅館）での待機後、仲居スタッフの案内で清潔な個室へ移動し、15分〜60分の短時間マンツーマン接客（お茶出し・飲酒・客室清掃・営業連絡一切なし）を行います。',
    jobBenefits:
      '店先顔出しなし、即日全額現金日払い、天引き0円、衣装無料貸出、JR信太山駅周辺個室寮・送迎・往復交通費規定支給相談可',
    directApply: true,
    industry: '旅館・接客業'
  };
}

async function main() {
  if (!fs.existsSync(distDir)) {
    console.error('[prerender] dist directory not found. Run vite build first.');
    process.exit(1);
  }

  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error('[prerender] dist/index.html not found.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexPath, 'utf8');

  // Load live TypeScript data modules cleanly via esbuild
  const compareModule = await loadTsModule('src/compareData.ts');
  const faqModule = await loadTsModule('src/faq11CategoriesData.ts');
  const workstyleModule = await loadTsModule('src/workstyleGuideData.ts');
  const quickGuideModule = await loadTsModule('src/quickGuideData.ts');
  const onayamiModule = await loadTsModule('src/onayamiGuideData.ts');
  const basicsModule = await loadTsModule('src/basicsGuideData.ts');
  const blogCatModule = await loadTsModule('src/blogCategories.ts');

  const mainTargets = Array.isArray(compareModule.MAIN_6_TARGETS) ? compareModule.MAIN_6_TARGETS : [];
  const mainItems = Array.isArray(compareModule.MAIN_11_COMPARISON_ITEMS) ? compareModule.MAIN_11_COMPARISON_ITEMS : [];
  const courseSchedule = Array.isArray(compareModule.COURSE_REWARD_SCHEDULE) ? compareModule.COURSE_REWARD_SCHEDULE : [];
  const areaRows = Array.isArray(compareModule.AREA_COMPARISON_ROWS) ? compareModule.AREA_COMPARISON_ROWS : [];

  const faqCategories = Array.isArray(faqModule.FAQ_11_CATEGORIES) ? faqModule.FAQ_11_CATEGORIES : [];
  const faqQuestions = Array.isArray(faqModule.FAQ_66_QUESTIONS) ? faqModule.FAQ_66_QUESTIONS : [];

  const workstyleTypes = Array.isArray(workstyleModule.WORKSTYLE_8_TYPES) ? workstyleModule.WORKSTYLE_8_TYPES : [];
  const workstyleOverviewFaqs = Array.isArray(workstyleModule.WORKSTYLE_OVERVIEW_FAQS) ? workstyleModule.WORKSTYLE_OVERVIEW_FAQS : [];
  const quickGuideCards = Array.isArray(quickGuideModule.QUERY_SUMMARY_CARDS) ? quickGuideModule.QUERY_SUMMARY_CARDS : [];
  const onayamiMeta = onayamiModule.ONAYAMI_PAGE_META || {};
  const onayamiCategories = Array.isArray(onayamiModule.ONAYAMI_CATEGORIES) ? onayamiModule.ONAYAMI_CATEGORIES : [];
  const onayamiQuestions = Array.isArray(onayamiModule.ONAYAMI_QUESTIONS) ? onayamiModule.ONAYAMI_QUESTIONS : [];
  const onayamiChecklist = Array.isArray(onayamiModule.PRE_APPLICATION_CHECKLIST) ? onayamiModule.PRE_APPLICATION_CHECKLIST : [];
  const basicsMeta = basicsModule.BASICS_PAGE_META || {};
  const basicsDirectAnswer = basicsModule.BASICS_DIRECT_ANSWER || '';
  const basicsChapters = Array.isArray(basicsModule.BASICS_CHAPTERS) ? basicsModule.BASICS_CHAPTERS : [];
  const basicsConfirmTable = Array.isArray(basicsModule.BASICS_CONFIRM_TABLE) ? basicsModule.BASICS_CONFIRM_TABLE : [];
  const storeFactPath = path.join(rootDir, 'data', 'storeFactDatabase.json');
  const storeFactDb = fs.existsSync(storeFactPath) ? JSON.parse(fs.readFileSync(storeFactPath, 'utf8')) : {};

  const canonicalBlogCategories = Array.isArray(blogCatModule.BLOG_CATEGORIES)
    ? blogCatModule.BLOG_CATEGORIES.filter((c) => c.id !== 'all')
    : [];
  const recommendedArticleSlugs = Array.isArray(blogCatModule.RECOMMENDED_ARTICLE_SLUGS)
    ? blogCatModule.RECOMMENDED_ARTICLE_SLUGS
    : [];
  const categoryPillarSlugs =
    blogCatModule.CATEGORY_PILLAR_ARTICLE_SLUGS &&
    typeof blogCatModule.CATEGORY_PILLAR_ARTICLE_SLUGS === 'object'
      ? blogCatModule.CATEGORY_PILLAR_ARTICLE_SLUGS
      : {};
  const blogIndexSeo = blogCatModule.BLOG_INDEX_SEO || {
    title: '信太山新地のお仕事コラム｜仕事内容・給料・未経験・働き方を解説',
    description:
      '信太山新地で働くことを考えている女性向けのお仕事コラム。仕事内容、給料・報酬、未経験からの始め方、お店選び、勤務時間、身バレ対策、接客方法など、応募前に知っておきたい情報を分かりやすく紹介します。',
    heroImage: '/images/blog_column_hero_jp.webp'
  };

  // Build clean noindex, nofollow 404.html with rich internal recovery links (prevents Soft-404 duplication & crawl dead-ends)
  const notFoundSsrHtml = `
    <p class="text-sm text-zinc-700 leading-relaxed mb-5">お探しのページはURLが変更されたか、削除された可能性があります。下記の公式案内ページから目的の情報をご覧ください。</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm font-bold mb-6">
      <a href="${BASE_DOMAIN}/" class="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 underline">求人トップページ</a>
      <a href="${BASE_DOMAIN}/job" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">仕事内容・1日の流れ</a>
      <a href="${BASE_DOMAIN}/salary" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">お給料・日払い条件</a>
      <a href="${BASE_DOMAIN}/beginner" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">未経験ガイド</a>
      <a href="${BASE_DOMAIN}/requirements" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">募集要項・応募条件</a>
      <a href="${BASE_DOMAIN}/types" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">タイプ別働き方ガイド</a>
      <a href="${BASE_DOMAIN}/compare" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">他業種との徹底比較</a>
      <a href="${BASE_DOMAIN}/onayami-guide" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">働く前の不安・疑問ガイド</a>
      <a href="${BASE_DOMAIN}/quick-guide" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">キーワード別要点まとめ</a>
      <a href="${BASE_DOMAIN}/faq" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">よくある質問 FAQ</a>
      <a href="${BASE_DOMAIN}/blog" class="p-3 rounded-xl bg-rose-50/50 text-zinc-800 border border-rose-100 underline">お仕事コラム一覧</a>
    </div>
  `;
  const notFoundHtml = buildRouteHtml(baseHtml, {
    title: 'ページが見つかりません（404）｜信太山ガールズ',
    description: 'お探しのページは移動または削除された可能性があります。信太山新地求人公式サイトの主要ガイドからご覧ください。',
    canonicalUrl: '',
    robots: 'noindex, nofollow',
    skipBreadcrumb: true,
    heading: 'お探しのページが見つかりません（404）',
    hideLeadInSsr: true,
    ssrBodyHtml: notFoundSsrHtml,
    noscriptBodyHtml:
      '<p class="text-sm text-zinc-600 mb-4">指定されたURLのページは見つかりませんでした。トップページや各種公式ガイドからお探しの情報をご覧ください。</p>'
  });
  fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

  const htaccessSrc = path.join(rootDir, '.htaccess');
  if (fs.existsSync(htaccessSrc)) {
    fs.copyFileSync(htaccessSrc, path.join(distDir, '.htaccess'));
  }

  const rootLastMod = getFileLastMod(['index.html', 'data/siteContent.json', 'src/App.tsx']);
  const compareLastMod = getFileLastMod(['src/compareData.ts', 'src/components/ComparisonGuidePage.tsx']);
  const workstyleLastMod = getFileLastMod(['src/workstyleGuideData.ts', 'src/components/WorkstyleGuidePage.tsx']);
  const faqLastMod = getFileLastMod(['src/faq11CategoriesData.ts', 'src/components/FAQPage.tsx']);
  const interviewLastMod = getFileLastMod(['src/components/RecruiterInterviewPage.tsx']);
  const aboutLastMod = getFileLastMod(['src/components/AboutPage.tsx']);
  const policyLastMod = getFileLastMod(['src/components/AboutPage.tsx']);
  const quickGuideLastMod = getFileLastMod(['src/quickGuideData.ts', 'src/components/AiSearchQueryGuideSection.tsx']);
  const onayamiLastMod = getFileLastMod(['src/onayamiGuideData.ts', 'src/components/OnayamiGuidePage.tsx']);
  const basicsLastMod = getFileLastMod(['src/basicsGuideData.ts', 'src/components/BasicsGuidePage.tsx', 'data/storeFactDatabase.json']);
  const topicLastMod = getFileLastMod(['data/topicClusters.json', 'src/components/TopicClusterPage.tsx']);

  const routes = [];

  // 1. /compare (Full 6-Target x 11-Item matrix, course schedule, area table, 5 FAQs)
  const COMPARISON_FAQS = [
    {
      q: '飛田新地との一番大きな違いは何ですか？',
      a: '最も大きな違いは「店先での顔見せ（顔出し）が一切ないこと」です。飛田新地では通りに面した玄関先（上がり框）に座って通行人にお顔を見せるスタイルですが、信太山新地は待機所（スタンドまたは旅館）で待機します。通りから顔を見られることが一切ないため、知り合いや通行人にバレるリスクを抑えられます。'
    },
    {
      q: 'スカウト業者や仲介サイトから応募するのと何が違いますか？',
      a: '信太山ガールズは旅館直営の公式採用窓口です。スカウト業者や外部の仲介者を挟まないため、毎月の給料から紹介料（10〜30%）が天引きされることは絶対にありません。100%全額があなたの手取りになり、寮相談や往復交通費支給などの待遇や個別条件もお店と直接確認できます。'
    },
    {
      q: 'メンズエステやキャバクラ、ソープランドと比べて稼ぎやすさはどうですか？',
      a: '信太山新地は15分単位（15分3,800円〜）の短時間コース設定のため、1回あたりの身体的負担が少なく効率よく回転してお給料を積み上げられます。キャバクラのような売上ノルマ・営業連絡やお酒の強要もなく、天引き0円で手元に残ります（※時給保証や待機日給保証の有無・適用条件は応募前に要確認）。'
    },
    {
      q: 'ネットやSNSに写真が載ることはありますか？',
      a: '一切ありません。メンズエステやソープランドのようにパネル写真・顔写真・写メ日記などをネット上に掲載することはありません。完全源氏名でお仕事ができるため、プライバシーが守られます。'
    },
    {
      q: 'お酒を飲む必要はありますか？',
      a: 'お酒は一切不要です。キャバクラやガールズバーのように飲酒を伴う接客ではないため、お酒が苦手な方でも体調を崩したり二日酔いになったりする心配がありません。翌日の昼職や家事、学校への影響もゼロです。'
    }
  ];

  const compareSsrParts = [];
  if (mainTargets.length && mainItems.length) {
    compareSsrParts.push(
      `<section class="mb-8"><h2 class="text-lg sm:text-xl font-bold text-zinc-900 mb-3">信太山新地 vs 他業種・応募形態 11項目比較表</h2><div class="overflow-x-auto"><table class="w-full text-xs border-collapse border border-rose-100"><thead><tr class="bg-rose-50"><th class="p-2 border border-rose-100 text-left font-bold">比較項目</th>${mainTargets
        .map((t) => `<th class="p-2 border border-rose-100 text-left font-bold">${escapeHtml(t.name)}<br /><span class="font-normal text-[11px] text-zinc-500">${escapeHtml(t.subName)}</span></th>`)
        .join('')}</tr></thead><tbody>${mainItems
        .map(
          (item) =>
            `<tr><th class="p-2 border border-rose-100 text-left font-bold bg-rose-50/30">${escapeHtml(item.name)}</th>${mainTargets
              .map((t) => {
                const v = item.values?.[t.id];
                return `<td class="p-2 border border-rose-100 align-top">${escapeHtml(v?.text || '')}${v?.point ? `<div class="mt-1 font-bold text-rose-700">${escapeHtml(v.point)}</div>` : ''}</td>`;
              })
              .join('')}</tr>`
        )
        .join('')}</tbody></table></div></section>`
    );
  }
  if (courseSchedule.length) {
    compareSsrParts.push(
      `<section class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">15分単位のコース報酬・時給換算</h2><div class="overflow-x-auto"><table class="w-full text-xs sm:text-sm border-collapse border border-rose-100"><thead><tr class="bg-rose-50"><th class="p-2 border border-rose-100 text-left">コース時間</th><th class="p-2 border border-rose-100 text-left">キャスト手取り報酬</th><th class="p-2 border border-rose-100 text-left">時給換算相当</th><th class="p-2 border border-rose-100 text-left">特徴</th></tr></thead><tbody>${courseSchedule
        .map((r) => `<tr><td class="p-2 border border-rose-100 font-bold">${escapeHtml(r.courseTime)}</td><td class="p-2 border border-rose-100">${Number(r.reward).toLocaleString()}円</td><td class="p-2 border border-rose-100">約${Number(r.hourlyEquivalent).toLocaleString()}円/h</td><td class="p-2 border border-rose-100">${escapeHtml(r.note)}</td></tr>`)
        .join('')}</tbody></table></div></section>`
    );
  }
  if (areaRows.length) {
    compareSsrParts.push(
      `<section class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">大阪五大新地・他業種との違い比較</h2><div class="overflow-x-auto"><table class="w-full text-xs sm:text-sm border-collapse border border-rose-100"><thead><tr class="bg-rose-50"><th class="p-2 border border-rose-100 text-left">比較項目</th><th class="p-2 border border-rose-100 text-left">信太山新地（当店）</th><th class="p-2 border border-rose-100 text-left">飛田新地</th><th class="p-2 border border-rose-100 text-left">松島新地</th><th class="p-2 border border-rose-100 text-left">一般夜職・風俗</th></tr></thead><tbody>${areaRows
        .map((r) => `<tr><th class="p-2 border border-rose-100 text-left font-bold bg-rose-50/30">${escapeHtml(r.criteria)}</th><td class="p-2 border border-rose-100">${escapeHtml(r.shinodayama?.text || '')}</td><td class="p-2 border border-rose-100">${escapeHtml(r.tobita?.text || '')}</td><td class="p-2 border border-rose-100">${escapeHtml(r.matsushima?.text || '')}</td><td class="p-2 border border-rose-100">${escapeHtml(r.generalNight?.text || '')}</td></tr>`)
        .join('')}</tbody></table></div></section>`
    );
  }
  compareSsrParts.push(
    `<section><h2 class="text-lg font-bold text-zinc-900 mb-3">他業種との比較に関するよくある質問</h2><div class="space-y-3">${COMPARISON_FAQS.map(
      (f) => `<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100"><p class="font-bold text-sm text-zinc-900 mb-1">Q. ${escapeHtml(f.q)}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${escapeHtml(f.a)}</p></div>`
    ).join('')}</div></section>`
  );

  routes.push({
    route: 'compare',
    mdPath: '/compare.md',
    title: '信太山新地・他業種 徹底比較｜飛田新地・メンエス・キャバクラとの違い',
    description:
      '信太山新地と飛田新地・メンズエステ・キャバクラ・ソープランド、スカウト経由との違いを全11項目で比較。仕事内容、待機環境、給料の仕組み、勤務時間、身バレ対策、仲介なし直営店の応募条件や未経験での働きやすさまで詳しく解説します。LINE相談歓迎。',
    canonicalUrl: `${BASE_DOMAIN}/compare`,
    imagePath: '/images/env_02_guest_room.webp',
    heading: '信太山新地 徹底比較ガイド（6種類の違いを11項目で比較）',
    ssrBodyHtml: compareSsrParts.join(''),
    noscriptBodyHtml:
      '<p>信太山新地・飛田新地・メンズエステ・キャバクラ・ソープランドの5業種と、スカウト・紹介経由（応募方法）の違いを11項目で比較解説しています。</p>',
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${BASE_DOMAIN}/compare#webpage`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          name: '信太山新地・他業種 徹底比較ガイド',
          description: '信太山新地と飛田新地・メンズエステ・キャバクラ・ソープランド・スカウト経由との違いを11項目で比較解説。',
          url: `${BASE_DOMAIN}/compare`,
          dateModified: `${compareLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2']
          },
          mainEntity: {
            '@type': 'ItemList',
            name: '信太山新地・他業種・応募形態 6比較対象',
            itemListElement: mainTargets.map((target, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: `${target.name}（${target.subName}）`
            }))
          }
        },
        {
          '@type': 'ItemList',
          '@id': `${BASE_DOMAIN}/compare#criteria`,
          name: '信太山新地と他業種の11比較項目',
          numberOfItems: mainItems.length,
          itemListElement: mainItems.map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.name,
            description: item.values?.shinodayama?.text || ''
          }))
        },
        {
          '@type': 'ItemList',
          '@id': `${BASE_DOMAIN}/compare#rewards`,
          name: '15分単位コース別手取り報酬・時給換算一覧',
          numberOfItems: courseSchedule.length,
          itemListElement: courseSchedule.map((row, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${row.courseTime}：手取り${Number(row.reward).toLocaleString()}円（時給換算約${Number(row.hourlyEquivalent).toLocaleString()}円）`,
            description: row.note
          }))
        },
        {
          '@type': 'FAQPage',
          '@id': `${BASE_DOMAIN}/compare#faq`,
          mainEntity: COMPARISON_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a
            }
          }))
        }
      ]
    }
  });

  // 2. 8 Workstyle Types (/types and /types/:slug) + Legacy Aliases (noindex, follow)
  const workstyleTitleSuffix = '｜信太山新地 働き方ガイド';
  const getWorkstyleSeoTitle =
    typeof workstyleModule.getWorkstyleSeoTitle === 'function'
      ? workstyleModule.getWorkstyleSeoTitle
      : (item) => `${item.title}${workstyleTitleSuffix}`;
  const getWorkstyleSeoDescription =
    typeof workstyleModule.getWorkstyleSeoDescription === 'function'
      ? workstyleModule.getWorkstyleSeoDescription
      : (item) =>
          `${item.cardDescription} 信太山新地の老舗旅館直営店が、対象となる女性の働き方や待機環境・日払い・応募前の確認ポイントを分かりやすくご案内します。`;
  routes.push({
    route: 'types',
    mdPath: '/types.md',
    title: '信太山新地 タイプ別働き方・バイトガイド｜未経験・週1・短期【公式】',
    description:
      '未経験から始めたい方、週1日や短期バイト・副業Wワークで働きたい方、身バレ対策や出稼ぎ寮を重視したい方まで。大阪・信太山新地で働く女性の希望に合わせて、求人・アルバイト条件を8つのタイプ別に詳しくご案内します。LINE相談歓迎。',
    canonicalUrl: `${BASE_DOMAIN}/types`,
    imagePath: '/images/workstyle_guide_hero_1794546577303.webp',
    preloadImage: '/images/workstyle_guide_hero_1794546577303.webp',
    heading: '信太山新地 タイプ別働き方ガイド',
    ssrBodyHtml: `<section class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">8つの働き方ガイド</h2><ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${workstyleTypes
      .map(
        (w) =>
          `<li class="p-3 bg-rose-50/50 rounded-xl border border-rose-100"><a href="${BASE_DOMAIN}/types/${escapeHtml(w.slug)}" class="font-bold text-rose-700 underline block mb-1">${escapeHtml(w.number)}. ${escapeHtml(w.title)}</a><p class="text-xs text-zinc-600">${escapeHtml(w.cardDescription || w.lead || '')}</p></li>`
      )
      .join('')}</ul></section>${
      workstyleOverviewFaqs.length
        ? `<section><h2 class="text-lg font-bold text-zinc-900 mb-3">働き方に関するよくある質問</h2><div class="space-y-3">${workstyleOverviewFaqs
            .map((f) => `<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100"><p class="font-bold text-sm text-zinc-900 mb-1">Q. ${escapeHtml(f.q)}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${escapeHtml(f.a)}</p></div>`)
            .join('')}</div></section>`
        : ''
    }`,
    noscriptBodyHtml:
      '<p>未経験から始めたい、高収入を目指したい、週1日から働きたい、顔出しなし・身バレ対策、短時間・短期で働きたい、女性スタッフに相談したい、出稼ぎ・寮付き希望、まずは話を聞きたいの8タイプ別に条件や確認ポイントをご案内します。</p>',
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${BASE_DOMAIN}/types#webpage`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          name: '信太山新地 タイプ別働き方・バイトガイド',
          description:
            '未経験から始めたい方、週1日や短期バイト・副業Wワークで働きたい方、身バレ対策や出稼ぎ寮を重視したい方まで。大阪・信太山新地で働く女性の希望に合わせて、求人・アルバイト条件を8つのタイプ別に詳しくご案内します。LINE相談歓迎。',
          url: `${BASE_DOMAIN}/types`,
          dateModified: `${workstyleLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2']
          },
          mainEntity: {
            '@type': 'ItemList',
            name: '信太山新地 タイプ別働き方ガイド 8選',
            itemListElement: workstyleTypes.map((w, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: `${w.number}. ${w.title}`,
              url: `${BASE_DOMAIN}/types/${w.slug}`
            }))
          }
        },
        ...(workstyleOverviewFaqs.length
          ? [
              {
                '@type': 'FAQPage',
                '@id': `${BASE_DOMAIN}/types#faq`,
                mainEntity: workstyleOverviewFaqs.map((item) => ({
                  '@type': 'Question',
                  name: item.q,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.a
                  }
                }))
              }
            ]
          : [])
      ]
    }
  });

  workstyleTypes.forEach((item) => {
    const parentBreadcrumb = { name: 'タイプ別働き方ガイド', path: '/types' };
    const fullTitle = getWorkstyleSeoTitle(item);
    const fullDescription = formatMetaDescription(getWorkstyleSeoDescription(item));
    const richBody = renderWorkstyleTypeDetailHtml(item, workstyleOverviewFaqs);
    const combinedFaqs = [...workstyleOverviewFaqs, ...(item.faqs || [])];
    const typeHeroImage = item.heroImage || '/images/workstyle_guide_hero_1794546577303.webp';
    const canonicalTypeUrl = `${BASE_DOMAIN}/types/${item.slug}`;

    const detailJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${canonicalTypeUrl}#webpage`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          name: fullTitle,
          description: fullDescription,
          url: canonicalTypeUrl,
          dateModified: `${workstyleLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          mainEntity: { '@id': `${canonicalTypeUrl}#article` },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2']
          }
        },
        {
          '@type': 'Article',
          '@id': `${canonicalTypeUrl}#article`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalTypeUrl
          },
          headline: `${item.title}｜信太山新地 働き方ガイド`,
          description: fullDescription,
          articleSection: `働き方タイプ ${item.number}`,
          keywords: `信太山新地, ${item.title}, 求人, バイト, 待機所, 日払い`,
          image: buildSchemaImageObject(typeHeroImage),
          datePublished: '2026-10-01T00:00:00+09:00',
          dateModified: `${workstyleLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          isAccessibleForFree: true,
          author: {
            '@type': 'Organization',
            name: '信太山ガールズ（信太山新地 旅館直営公式採用窓口）',
            url: `${BASE_DOMAIN}/about`
          },
          publisher: {
            '@type': 'Organization',
            '@id': `${BASE_DOMAIN}/#organization`,
            name: '信太山ガールズ（旅館直営求人・女性採用サポート）',
            url: `${BASE_DOMAIN}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${BASE_DOMAIN}/favicon.png`
            }
          },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2']
          },
          about: [
            { '@type': 'Thing', name: `信太山新地 ${item.title}` },
            { '@type': 'Thing', name: '信太山新地 求人' }
          ]
        },
        ...(combinedFaqs.length
          ? [
              {
                '@type': 'FAQPage',
                '@id': `${canonicalTypeUrl}#faq`,
                mainEntity: combinedFaqs.map((f) => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: f.a
                  }
                }))
              }
            ]
          : [])
      ]
    };

    const typeHeading = `${item.title}｜信太山新地 働き方ガイド`;
    routes.push({
      route: `types/${item.slug}`,
      mdPath: `/types/${item.slug}.md`,
      title: fullTitle,
      description: fullDescription,
      canonicalUrl: canonicalTypeUrl,
      ogType: 'article',
      publishedTime: '2026-10-01T00:00:00+09:00',
      modifiedTime: `${workstyleLastMod}T00:00:00+09:00`,
      imagePath: typeHeroImage,
      preloadImage: '/images/workstyle_guide_hero_1794546577303.webp',
      heading: typeHeading,
      breadcrumbName: item.title,
      parentBreadcrumb,
      ssrBodyHtml: richBody,
      noscriptBodyHtml: richBody,
      extraJsonLd: detailJsonLd
    });

    routes.push({
      route: `compare/${item.slug}`,
      title: fullTitle,
      description: fullDescription,
      canonicalUrl: canonicalTypeUrl,
      robots: 'noindex, follow',
      imagePath: typeHeroImage,
      heading: typeHeading,
      breadcrumbName: item.title,
      parentBreadcrumb,
      ssrBodyHtml: richBody,
      noscriptBodyHtml: richBody
    });
  });

  // Legacy type aliases -> noindex, follow pointing canonical to /types/<to>
  const legacyTypeAliases = [
    { from: 'double-work', to: 'privacy' },
    { from: 'age-20s', to: 'consultation' },
    { from: 'age-30s', to: 'consultation' }
  ];
  legacyTypeAliases.forEach(({ from, to }) => {
    const target = workstyleTypes.find((m) => m.slug === to);
    if (!target) return;
    const fullTitle = `${target.title}${workstyleTitleSuffix}`;
    const fullDescription = formatMetaDescription(
      `${target.cardDescription} 信太山新地の老舗旅館直営店が、対象となる女性の働き方や待機環境・日払い・応募前の確認ポイントを分かりやすくご案内します。`
    );
    const richBody = renderWorkstyleTypeDetailHtml(target, workstyleOverviewFaqs);
    const typeHeading = `${target.title}｜信太山新地 働き方ガイド`;
    [`types/${from}`, `compare/${from}`].forEach((route) => {
      routes.push({
        route,
        title: fullTitle,
        description: fullDescription,
        canonicalUrl: `${BASE_DOMAIN}/types/${to}`,
        robots: 'noindex, follow',
        imagePath: '/images/workstyle_guide_hero_1794546577303.webp',
        heading: typeHeading,
        breadcrumbName: target.title,
        parentBreadcrumb: { name: 'タイプ別働き方ガイド', path: '/types' },
        ssrBodyHtml: richBody,
        noscriptBodyHtml: richBody
      });
    });
  });

  // 3. /faq (All 66 FAQs grouped by 11 categories in SSR HTML + all 66 Question nodes in JSON-LD + WebPage Speakable)
  const faqSsrSections = faqCategories
    .map((cat) => {
      const items = faqQuestions.filter((q) => q.categoryId === cat.id);
      if (!items.length) return '';
      return `<section class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">${escapeHtml(cat.num)}. ${escapeHtml(cat.name)}（${escapeHtml(cat.desc)}）</h2><div class="space-y-3">${items
        .map(
          (item) =>
            `<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100"><p class="font-bold text-sm text-zinc-900 mb-1">Q${item.id}. ${escapeHtml(item.q)}</p><p class="text-sm text-zinc-700 leading-relaxed">A. ${escapeHtml(item.a)}</p></div>`
        )
        .join('')}</div></section>`;
    })
    .filter(Boolean)
    .join('');

  routes.push({
    route: 'faq',
    mdPath: '/faq.md',
    title: '信太山新地のよくある質問 FAQ（66問）｜未経験・給料・顔出しなし【公式】',
    description:
      '信太山新地求人のよくある質問全66問を11カテゴリーで分かりやすく整理。未経験の面接や体験入店・店先顔出しなしの待機環境・15分単位の日払い給料・個室寮・身バレ対策・週1日シフト・半年ルールまで働く前の疑問に公式がお答えします。LINE相談も歓迎。',
    canonicalUrl: `${BASE_DOMAIN}/faq`,
    imagePath: '/images/support_consultation_new.webp',
    preloadImage: '/images/safety_female_consultation_1794375281375.webp',
    heading: `信太山新地 よくある質問 FAQ（全${faqQuestions.length}問・${faqCategories.length}カテゴリー）`,
    ssrBodyHtml: faqSsrSections || '<p>全66問のQ&Aを掲載しています。</p>',
    noscriptBodyHtml:
      '<p>未経験からの始め方、仕事内容、給与・日払い、シフト・働き方、身バレ対策・プライバシー、寮・出稼ぎ、面接・体験入店、店舗選び・半年ルールなど全66問のQ&Aを掲載しています。</p>',
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${BASE_DOMAIN}/faq#webpage`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          name: `信太山新地のよくある質問 FAQ（全${faqQuestions.length}問）`,
          description:
            '信太山新地求人・信太山求人のよくある質問全66問を11カテゴリーで分かりやすく整理。仕事内容、給料、働き方、未経験の疑問に公式がお答えします。',
          url: `${BASE_DOMAIN}/faq`,
          dateModified: `${faqLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2']
          }
        },
        ...(faqQuestions.length > 0
          ? [
              {
                '@type': 'FAQPage',
                '@id': `${BASE_DOMAIN}/faq#faqpage`,
                mainEntity: faqQuestions.map((item) => ({
                  '@type': 'Question',
                  name: item.q,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.a
                  }
                }))
              }
            ]
          : [])
      ]
    }
  });

  // 4. /interview (Person authors, SpeakableSpecification, full Q&A SSR HTML + FAQPage)
  const interviewSrcPath = path.join(rootDir, 'src', 'components', 'RecruiterInterviewPage.tsx');
  const interviewSrc = fs.existsSync(interviewSrcPath) ? fs.readFileSync(interviewSrcPath, 'utf8') : '';
  const interviewQnas = [...interviewSrc.matchAll(/question:\s*'([^']+)',\s*answer:\s*'([^']+)'/g)].map((m) => ({
    q: m[1].replace(/\\n/g, ' '),
    a: m[2].replace(/\\n/g, '\n')
  }));

  const interviewSsrHtml = `<div class="space-y-4 text-sm text-zinc-700 leading-relaxed"><p>面接・給与担当の松本マネージャー（採用・面接担当12年）と女性相談窓口のあおいスタッフ（相談員歴8年）が、未経験スタートが多数活躍する安心の理由、待機所（スタンドまたは旅館）での過ごし方、15分単位のコース給料や最低保証制度、週1日・短時間シフト、コンドーム着用厳守や泥酔客お断りなどの安全ルールについて詳しく回答しています。</p>${
    interviewQnas.length
      ? `<section class="mt-6 space-y-3"><h2 class="text-lg font-bold text-zinc-900">採用担当者Q&amp;A一覧</h2>${interviewQnas
          .map(
            (qna) =>
              `<div class="bg-rose-50/40 rounded-xl p-4 border border-rose-100"><h3 class="font-bold text-sm text-zinc-900 mb-1">${escapeHtml(qna.q)}</h3><p class="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">${escapeHtml(qna.a)}</p></div>`
          )
          .join('')}</section>`
      : ''
  }</div>`;

  routes.push({
    route: 'interview',
    mdPath: '/interview.md',
    title: '信太山新地 求人・採用担当者インタビュー｜未経験・給料・待機環境の本音',
    description:
      '信太山新地の老舗旅館直営採用。面接・給与担当の松本マネージャーと、女性相談窓口のあおいスタッフが信太山新地のリアルな現場実態に本音で回答。店先顔見せなし・未経験スタート多数の安心理由・15分単位の給与や日払い・面接内容まで詳しく解説します。事前LINE相談歓迎。',
    canonicalUrl: `${BASE_DOMAIN}/interview`,
    ogType: 'article',
    imagePath: '/images/shinodayama_advisor_sakura_1792225964799.webp',
    heading: '旅館の求人・採用担当者インタビュー',
    ssrBodyHtml: interviewSsrHtml,
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${BASE_DOMAIN}/interview#article`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          headline: '旅館の求人・採用担当者へのインタビュー',
          description: '面接・給与担当の松本マネージャーと女性相談窓口のあおいスタッフが信太山新地の現場実態に本音で回答。',
          image: buildSchemaImageObject('/images/shinodayama_advisor_sakura_1792225964799.webp'),
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${BASE_DOMAIN}/interview`
          },
          datePublished: '2026-10-01T00:00:00+09:00',
          dateModified: `${interviewLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2', 'h3']
          },
          author: [
            {
              '@type': 'Person',
              name: 'あおい',
              jobTitle: '女性相談・就労サポート責任者（相談員歴8年）',
              worksFor: {
                '@type': 'Organization',
                name: '信太山ガールズ（信太山新地 老舗旅館直営公式採用窓口）'
              }
            },
            {
              '@type': 'Person',
              name: '松本 健二',
              jobTitle: '採用・労務マネージャー（採用・面接担当12年）',
              worksFor: {
                '@type': 'Organization',
                name: '信太山ガールズ（信太山新地 老舗旅館直営公式採用窓口）'
              }
            }
          ],
          publisher: {
            '@type': 'Organization',
            name: '信太山ガールズ',
            url: `${BASE_DOMAIN}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${BASE_DOMAIN}/favicon.png`
            }
          }
        },
        ...(interviewQnas.length
          ? [
              {
                '@type': 'FAQPage',
                '@id': `${BASE_DOMAIN}/interview#faq`,
                mainEntity: interviewQnas.map((item) => ({
                  '@type': 'Question',
                  name: item.q,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.a
                  }
                }))
              }
            ]
          : [])
      ]
    }
  });

  // 5. /about & /policy & /admin
  const aboutSsrHtml = `
    <div class="space-y-6 text-sm text-zinc-700 leading-relaxed">
      <p>当サイト「信太山ガールズ」は、大阪府和泉市幸二丁目（信太山新地 旅館街／JR阪和線「信太山駅」徒歩約5分）にて昭和期より旅館を営む直営グループが、女性の安心・安全とプライバシー保護を最優先に運営する公式採用窓口です。外部スカウト業者や仲介所を一切介さない直営採用のため、紹介料や雑費の天引きは0円です。</p>
      <section>
        <h2 class="text-lg font-bold text-zinc-900 mb-3">公式運営者概要（基本データ）</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-xs sm:text-sm border-collapse border border-rose-100">
            <tbody>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left w-1/3">屋号 / 窓口名称</th><td class="p-2.5 border border-rose-100">信太山ガールズ 公式採用窓口（信太山新地 旅館直営グループ）</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">運営事業形態</th><td class="p-2.5 border border-rose-100">信太山新地旅館組合 正規加盟店（旅館営業・コンパニオン及び仲居スタッフ直営採用・労務管理）</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">運営所在地</th><td class="p-2.5 border border-rose-100">大阪府和泉市幸二丁目（JR阪和線「信太山駅」徒歩約5分／天王寺駅より快速約20分）</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">採用・運営統括責任者</th><td class="p-2.5 border border-rose-100">採用・労務マネージャー：松本 健二 ／ 女性相談・就労サポート責任者：あおい（元キャスト歴8年）</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">待機スタイル</th><td class="p-2.5 border border-rose-100">店先での顔見せ（顔出し・通り座り）一切なし／待機所（スタンドまたは旅館）待機</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">給与規定・日払い</th><td class="p-2.5 border border-rose-100">15分3,800円〜 / 30分7,600円〜 / 45分11,400円〜 / 60分15,200円〜（即日全額現金手渡し・天引き0円／時給保証・待機日給保証の有無は応募前要確認）</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">受付時間・定休日</th><td class="p-2.5 border border-rose-100">LINE相談24時間・365日受付中（店舗営業は毎月20日の信太山新地エリア一斉定休日に休業）</td></tr>
              <tr><th class="p-2.5 border border-rose-100 bg-rose-50/50 text-left">応募資格・本人確認</th><td class="p-2.5 border border-rose-100">満20歳以上の女性（法令・組合規約に基づく年齢確認および公的顔写真付き身分証・就労資格確認あり）</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2 class="text-lg font-bold text-zinc-900 mb-3">運営責任者からのご挨拶</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-4 rounded-xl bg-rose-50/40 border border-rose-100">
            <h3 class="font-bold text-zinc-900 mb-1">女性相談・就労サポート責任者：あおい（元キャスト歴8年）</h3>
            <p class="text-xs sm:text-sm text-zinc-700">当グループは街頭スカウトや紹介会社ではなく現場旅館の公式窓口です。店先での顔見せがなく待機所（スタンドまたは旅館）で過ごせるため、プライバシーを守りながら働けます。見学から初日まで同じ女性スタッフが付き添います。</p>
          </div>
          <div class="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
            <h3 class="font-bold text-zinc-900 mb-1">採用・労務マネージャー：松本 健二</h3>
            <p class="text-xs sm:text-sm text-zinc-700">信太山新地旅館組合の健全就労規約のもと、不当な天引きや出勤強要・ノルマ・罰金は一切ありません。仲居さんが受付でお客様を事前確認するため、泥酔者やマナー不良者はお断りしています。</p>
          </div>
        </div>
      </section>
      <section>
        <h2 class="text-lg font-bold text-zinc-900 mb-3">アクセス・通勤・出稼ぎサポート</h2>
        <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
          <li><strong>電車アクセス：</strong>JR阪和線「信太山駅」徒歩約5分（天王寺駅から快速約20分・なんば約35分・無料送迎随時対応）</li>
          <li><strong>車・バイク通勤：</strong>グループ専用無料駐車場完備・交通費規定支給</li>
          <li><strong>個室マンション寮：</strong>家具家電付き・敷金礼金0円・出稼ぎ日額0〜2,000円目安</li>
          <li><strong>往復交通費支給：</strong>領収書ご持参で規定支給（関空・新大阪等への送迎相談可）</li>
        </ul>
      </section>
      <nav aria-label="関連ページ" class="pt-4 border-t border-rose-100 flex flex-wrap gap-2 text-xs font-bold">
        <a href="${BASE_DOMAIN}/" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">信太山新地 求人</a>
        <a href="${BASE_DOMAIN}/policy" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">掲載ポリシー・安全規約</a>
        <a href="${BASE_DOMAIN}/interview" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">採用担当者インタビュー</a>
        <a href="${BASE_DOMAIN}/faq" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">よくある質問 FAQ</a>
        <a href="https://lin.ee/Z70RRKH" class="px-3 py-1.5 rounded-lg bg-[#06C755] text-white">公式LINEで無料相談</a>
      </nav>
    </div>`;

  const policySsrHtml = `
    <div class="space-y-6 text-sm text-zinc-700 leading-relaxed">
      <p>信太山ガールズ（信太山新地 老舗旅館直営公式採用窓口）は、ご応募・ご相談いただく女性の安全、報酬の透明性、身バレ防止・個人情報保護を徹底するため、コンプライアンス＆就労安全憲章と個人情報保護方針を公開しています。</p>
      <section>
        <h2 class="text-lg font-bold text-zinc-900 mb-3">コンプライアンス＆就労安全憲章（5つの約束）</h2>
        <ol class="list-decimal pl-5 space-y-2.5 text-xs sm:text-sm">
          <li><strong>店先での顔見せ（顔出し・通り座り）一切なし：</strong>通りに面した玄関先に座ることはなく、待機所（スタンドまたは旅館）で待機します。Web・SNSへの顔写真掲載も一切行わず、完全源氏名で勤務します。</li>
          <li><strong>即日全額現金日払い手渡し＆天引き0円の徹底：</strong>15分3,800円〜の報酬を退勤時に全額現金で手渡しします。外部スカウトへの紹介料や雑費・衣装代・罰金などの天引きはありません。</li>
          <li><strong>客層スクリーニングと女性最優先の防犯警備体制：</strong>受付でベテラン仲居さんがお客様を確認し、泥酔者やマナー不良者はお断りしています。客室には非常用ブザーを備えスタッフが常駐しています。</li>
          <li><strong>出勤強要・催促連絡の完全禁止＆毎月20日一斉定休日：</strong>週1日や短時間など完全自由出勤制で、休日への出勤催促はありません。毎月20日はエリア一斉休業日です。</li>
          <li><strong>20歳未満の就労完全禁止と厳格な身元確認：</strong>法令および信太山新地旅館組合規約に基づき、20歳未満（18歳・19歳含む）の就労を禁止し、公的身分証明書原本による本人・年齢確認を厳守しています。</li>
        </ol>
      </section>
      <section>
        <h2 class="text-lg font-bold text-zinc-900 mb-3">個人情報保護方針（プライバシーポリシー）</h2>
        <div class="space-y-2 text-xs sm:text-sm bg-rose-50/40 p-4 rounded-xl border border-rose-100">
          <p><strong>1. 個人情報の利用目的：</strong>応募者および在籍者の個人情報は、求人選考・労務管理・安全確認・緊急時の連絡以外の目的で使用しません。</p>
          <p><strong>2. 第三者提供の完全禁止：</strong>法令に基づく開示要請がある場合を除き、ご本人の同意なく外部の第三者（スカウト業者・外部紹介所等）へ情報を提供・開示・売却することは一切ありません。</p>
          <p><strong>3. 身バレ防止と情報抹消：</strong>業務上は源氏名で管理し本名をお客様へ開示しません。退職・不採用時は規程に基づき速やかに情報を抹消します。</p>
          <p><strong>4. 誇大広告・虚偽条件の排除：</strong>実際のコース単価・最低保証適用条件・寮条件・費用を面接前に正確にお伝えします。</p>
        </div>
      </section>
      <nav aria-label="関連ページ" class="pt-4 border-t border-rose-100 flex flex-wrap gap-2 text-xs font-bold">
        <a href="${BASE_DOMAIN}/" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">信太山新地 求人</a>
        <a href="${BASE_DOMAIN}/about" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">運営者情報・店舗概要</a>
        <a href="${BASE_DOMAIN}/safety" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">身バレ・安全対策ガイド</a>
        <a href="${BASE_DOMAIN}/faq" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 underline">よくある質問 FAQ</a>
        <a href="https://lin.ee/Z70RRKH" class="px-3 py-1.5 rounded-lg bg-[#06C755] text-white">公式LINEで事前確認する</a>
      </nav>
    </div>`;

  routes.push({
    route: 'about',
    mdPath: '/about.md',
    title: '運営者情報・店舗概要｜信太山ガールズ（信太山新地 旅館直営公式採用窓口）',
    description:
      '信太山新地の老舗旅館直営公式求人「信太山ガールズ」の運営者情報・店舗概要ページ。大阪府和泉市の勤務地アクセス、女性専任サポート体制、信太山新地旅館組合への加盟状況、コンプライアンス就労憲章、個人情報保護規程を詳しく明示しています。事前相談はお気軽にLINEへ。',
    canonicalUrl: `${BASE_DOMAIN}/about`,
    imagePath: '/images/env_01_exterior_street.webp',
    heading: '運営者情報・店舗概要（信太山ガールズ）',
    ssrBodyHtml: aboutSsrHtml,
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      '@id': `${BASE_DOMAIN}/about#aboutpage`,
      isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
      name: '運営者情報・店舗概要',
      description: '信太山新地の旅館直営公式求人「信太山ガールズ」の運営者情報・店舗概要',
      url: `${BASE_DOMAIN}/about`,
      dateModified: `${aboutLastMod}T00:00:00+09:00`,
      inLanguage: 'ja-JP',
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', 'h2']
      },
      mainEntity: {
        '@type': 'Organization',
        '@id': `${BASE_DOMAIN}/#organization`,
        name: '信太山ガールズ 公式採用窓口（信太山新地 旅館直営・女性直接募集）',
        url: `${BASE_DOMAIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_DOMAIN}/favicon.png`
        },
        description:
          '信太山新地の老舗旅館直営「信太山ガールズ」女性向け公式直接求人・採用サポート窓口。未経験バイトの仕事内容・日払い給与・待遇・寮条件を正直に公開しています。',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '幸二丁目（信太山新地 旅館街）',
          addressLocality: '和泉市',
          addressRegion: '大阪府',
          postalCode: '594-0003',
          addressCountry: 'JP'
        },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'recruitment support',
          url: 'https://lin.ee/Z70RRKH',
          availableLanguage: ['Japanese']
        },
        knowsAbout: [
          '信太山新地 女性求人・バイト直接募集',
          '待機所（スタンドまたは旅館）での待機',
          '15分単位のコース別報酬制度',
          '即日全額現金日払い',
          '毎月20日エリア一斉定休日'
        ],
        employee: [
          {
            '@type': 'Person',
            name: '松本 健二',
            jobTitle: '採用・労務マネージャー',
            url: `${BASE_DOMAIN}/interview`
          },
          {
            '@type': 'Person',
            name: 'あおい',
            jobTitle: '女性相談・就労サポート責任者',
            url: `${BASE_DOMAIN}/interview`
          }
        ]
      }
    }
  });

  routes.push({
    route: 'policy',
    mdPath: '/policy.md',
    title: '求人情報掲載ポリシー・安全規約・個人情報保護｜信太山ガールズ公式',
    description:
      '信太山新地の老舗旅館直営「信太山ガールズ」の求人情報掲載ポリシー、コンプライアンス＆就労安全憲章、身バレ防止・個人情報保護方針（プライバシーポリシー）をご案内。満20歳以上の厳格な本人確認や個人情報の秘密厳守、天引き0円規程を徹底しています。疑問はLINEへ。',
    canonicalUrl: `${BASE_DOMAIN}/policy`,
    imagePath: '/images/job_flow_welcome_new.webp',
    heading: '求人情報掲載ポリシー・安全規約・個人情報保護方針',
    ssrBodyHtml: policySsrHtml,
    noscriptBodyHtml:
      '<p>満20歳以上の厳格な本人確認、虚偽・誇大表現の排除、ノルマ・天引き0円規程、身バレ防止・第三者提供禁止の個人情報保護方針を公開しています。</p>',
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${BASE_DOMAIN}/policy#webpage`,
      isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
      name: '求人情報掲載ポリシー・安全規約・個人情報保護方針',
      description: '信太山ガールズの求人掲載基準、コンプライアンス就労憲章、個人情報保護方針',
      url: `${BASE_DOMAIN}/policy`,
      dateModified: `${policyLastMod}T00:00:00+09:00`,
      inLanguage: 'ja-JP',
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', 'h2']
      }
    }
  });

  // Dedicated Quick Guide Route (/quick-guide)
  const quickGuideSsrHtml = `<section id="ai-query-summary" class="mb-8"><p class="text-sm text-zinc-700 leading-relaxed mb-6">「バイト」「未経験」「給料・日払い」「仕事内容」「顔出しなし・身バレ」「年齢・30代」「怖い・安全性」「お店選び・半年ルール」「寮・出稼ぎ」など、応募前によく調べられるポイントを結論からお伝えします。</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">${quickGuideCards
    .map(
      (card) =>
        `<article class="p-4 rounded-2xl bg-rose-50/40 border border-rose-100 flex flex-col justify-between"><div><p class="font-bold text-rose-700 mb-1">${escapeHtml(card.queryLabel)}</p><h2 class="font-bold text-base text-zinc-900 mb-2">${escapeHtml(card.questionHeading)}</h2><p class="ai-direct-answer text-zinc-700 leading-relaxed mb-3">${escapeHtml(card.directAnswer)}</p></div><a href="${BASE_DOMAIN}${escapeHtml(card.targetPath)}" class="text-rose-700 font-bold underline">${escapeHtml(card.targetLabel)}</a></article>`
    )
    .join('')}</div></section><div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-200"><p class="font-bold text-sm text-zinc-900 mb-2">さらに詳しく確認したい・個別に質問したい方へ</p><p class="text-xs sm:text-sm text-zinc-700 mb-3">詳しい全66問のQ&amp;Aページをご覧いただくか、当店公式LINEで女性スタッフへ直接ご質問いただけます。</p><p><a href="https://lin.ee/Z70RRKH" class="inline-block px-4 py-2 rounded-xl bg-[#06C755] text-white font-bold text-xs">LINEで直接質問してみる</a>｜<a href="${BASE_DOMAIN}/faq" class="text-rose-700 font-bold underline text-xs">よくある質問（66問）を見る</a>｜<a href="${BASE_DOMAIN}/" class="text-rose-700 font-bold underline text-xs">トップページへ戻る</a></p></div>`;

  routes.push({
    route: 'quick-guide',
    mdPath: '/quick-guide.md',
    title: '信太山新地 お仕事キーワード別要点まとめ｜バイト・未経験・給料【公式】',
    description:
      '信太山新地の求人・バイト・未経験・給料・日払い・仕事内容・顔出しなし身バレ対策・週1日・年齢（30代・40代）・怖いや危険の安全性・お店選び（半年ルール）・寮や出稼ぎまで、女性が検索しやすいキーワード別に公式結論をまとめました。LINE相談歓迎。',
    canonicalUrl: `${BASE_DOMAIN}/quick-guide`,
    imagePath: '/images/hero_woman_search_pc.webp',
    heading: '信太山新地 お仕事キーワード別｜公式要点まとめ',
    hideLeadInSsr: true,
    ssrBodyHtml: quickGuideSsrHtml,
    noscriptBodyHtml: `<ul>${quickGuideCards
      .map(
        (card) =>
          `<li><strong>${escapeHtml(card.queryLabel)}</strong>：${escapeHtml(card.directAnswer)}（<a href="${BASE_DOMAIN}${escapeHtml(card.targetPath)}">${escapeHtml(card.targetLabel)}</a>）</li>`
      )
      .join('')}</ul>`,
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${BASE_DOMAIN}/quick-guide#webpage`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          name: '信太山新地 お仕事キーワード別｜公式要点まとめ',
          description:
            '信太山新地の求人・給料・未経験・仕事内容・待機方法・働き方・寮出稼ぎ・他業種比較について公式結論をまとめたページ',
          url: `${BASE_DOMAIN}/quick-guide`,
          dateModified: `${quickGuideLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2', '.ai-direct-answer']
          },
          mainEntity: {
            '@type': 'ItemList',
            name: '信太山新地 キーワード別要点リスト',
            numberOfItems: quickGuideCards.length,
            itemListElement: quickGuideCards.map((card, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: card.questionHeading,
              url: `${BASE_DOMAIN}${card.targetPath}`
            }))
          }
        },
        {
          '@type': 'FAQPage',
          '@id': `${BASE_DOMAIN}/quick-guide#faq`,
          mainEntity: quickGuideCards.map((card) => ({
            '@type': 'Question',
            name: card.questionHeading,
            acceptedAnswer: {
              '@type': 'Answer',
              text: card.directAnswer
            }
          }))
        }
      ]
    }
  });

  // Dedicated Women's Concern & Question Guide Route (/onayami-guide/)
  const onayamiMidCtaHtml = `<aside class="my-8 p-5 rounded-2xl bg-rose-50/70 border border-rose-200"><h3 class="text-lg font-bold text-zinc-900 mb-2">まだ分からないことがある方へ</h3><p class="text-sm text-zinc-700 leading-relaxed mb-3">仕事内容やお給料、働き方など、気になることはありませんか？応募するか決めていなくても大丈夫です。まずは疑問や不安をLINEでご相談ください。</p><p><a href="https://lin.ee/Z70RRKH" class="inline-block px-5 py-2.5 rounded-xl bg-[#06C755] text-white font-bold text-sm">LINEで気軽に相談する</a></p></aside>`;
  const renderOnayamiQuestionSsr = (q) => `
    <article id="${escapeHtml(q.id)}" class="mb-6 p-5 rounded-2xl bg-white border border-rose-100">
      <p class="text-xs font-bold text-rose-700 mb-1">${escapeHtml(q.categoryLabel)}</p>
      <h2 class="text-lg sm:text-xl font-bold text-zinc-900 mb-2">${escapeHtml(q.questionHeading)}</h2>
      <p class="ai-direct-answer text-sm font-bold text-zinc-900 bg-rose-50/60 p-3 rounded-xl border border-rose-100 mb-3">${escapeHtml(q.directAnswer)}</p>
      ${(Array.isArray(q.bodyParagraphs) ? q.bodyParagraphs : []).map((p) => `<p class="text-sm text-zinc-700 leading-relaxed mb-2.5">${escapeHtml(p)}</p>`).join('')}
      ${Array.isArray(q.points) && q.points.length ? `<div class="mt-3 p-3.5 rounded-xl bg-[#FDF9F5] border border-amber-100"><p class="text-xs font-bold text-zinc-900 mb-2">${escapeHtml(q.pointsTitle || '知っておきたいポイント')}</p><ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm text-zinc-700">${q.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul></div>` : ''}
      ${Array.isArray(q.staffCheckItems) && q.staffCheckItems.length ? `<div class="mt-3 p-3.5 rounded-xl bg-rose-50/40 border border-rose-100"><p class="text-xs font-bold text-zinc-900 mb-1.5">${escapeHtml(q.staffCheckNoteTitle || '事前に確認しておきたい事項')}</p><ul class="list-disc pl-5 space-y-1 text-xs text-zinc-700">${q.staffCheckItems.map((st) => `<li>${escapeHtml(st)}</li>`).join('')}</ul></div>` : ''}
      ${Array.isArray(q.relatedLinks) && q.relatedLinks.length ? `<p class="mt-3 text-xs font-bold text-rose-700 flex flex-wrap gap-3">${q.relatedLinks.map((lnk) => `<a href="${BASE_DOMAIN}${escapeHtml(lnk.href)}" class="underline">${escapeHtml(lnk.label)}</a>`).join('')}</p>` : ''}
    </article>`;

  const onayamiSsrHtml = `
    <section class="mb-8 p-5 rounded-2xl bg-rose-50/60 border border-rose-100">
      <p class="text-xs font-bold text-rose-700 mb-1">${escapeHtml(onayamiMeta.heroSubheading || '信太山新地でお仕事を探している女性へ')}</p>
      <p class="text-base sm:text-lg font-bold text-zinc-900 mb-2">${escapeHtml(onayamiMeta.heroCatchLine1 || '信太山新地で働いてみたい。')}${escapeHtml(onayamiMeta.heroCatchLine2 || 'でも、分からないことや不安もある。')}${escapeHtml(onayamiMeta.heroCatchFollow || 'そんな女性の疑問に、一つひとつ分かりやすくお答えします。')}</p>
      <p class="text-sm text-zinc-700 leading-relaxed mb-2">${escapeHtml(onayamiMeta.heroSubcopy || '')}</p>
      <p class="text-sm text-zinc-700 leading-relaxed mb-3">${escapeHtml(onayamiMeta.heroDescription1 || '')}${escapeHtml(onayamiMeta.heroDescription2 || '')}</p>
      <p class="text-xs text-zinc-500">${escapeHtml(onayamiMeta.heroImageCaption || '※掲載写真はイメージ素材です。')}</p>
    </section>
    <section class="mb-8">
      <h2 class="text-lg font-bold text-zinc-900 mb-3">疑問から探せる8つのカテゴリー</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs sm:text-sm">${onayamiCategories.map((c) => `<a href="#${escapeHtml(c.targetQuestionId)}" class="p-3 rounded-xl bg-rose-50/40 border border-rose-100 font-bold text-zinc-800 block">${escapeHtml(c.label)}<span class="block text-[11px] font-normal text-rose-700 mt-0.5">${escapeHtml(c.subLabel)}</span></a>`).join('')}</div>
    </section>
    <section class="mb-8">
      ${onayamiQuestions.slice(0, 5).map(renderOnayamiQuestionSsr).join('')}
      ${onayamiMidCtaHtml}
      ${onayamiQuestions.slice(5).map(renderOnayamiQuestionSsr).join('')}
    </section>
    ${onayamiChecklist.length ? `<section id="pre-application-checklist" class="mb-8 p-5 rounded-2xl bg-[#FDF9F5] border border-amber-100"><h2 class="text-lg font-bold text-zinc-900 mb-3">応募前チェックリスト</h2><ul class="space-y-2 text-xs sm:text-sm text-zinc-700">${onayamiChecklist.map((chk) => `<li><strong>${escapeHtml(chk.category)}</strong>：${escapeHtml(chk.text)}</li>`).join('')}</ul></section>` : ''}
    ${onayamiMidCtaHtml}
  `;

  routes.push({
    route: 'onayami-guide',
    mdPath: '/onayami-guide.md',
    title: onayamiMeta.seoTitle || '信太山新地で働く前の疑問・不安を解決｜未経験・仕事内容・給料・働き方',
    description:
      onayamiMeta.metaDescription ||
      '信太山新地で働きたい女性へ。未経験でも働ける？仕事内容は？週1日でも大丈夫？顔出しは必要？お給料や面接、お店選びなど、応募前に気になる疑問や不安を分かりやすく解説します。',
    canonicalUrl: `${BASE_DOMAIN}/onayami-guide`,
    imagePath: '/images/onayami_guide_hero_1794905324227.webp',
    preloadImage: '/images/onayami_guide_hero_1794905324227.webp',
    heading: onayamiMeta.heroHeading || '働く前の不安・疑問を解決！',
    breadcrumbName: onayamiMeta.pageTitle || '働く前の不安・疑問を解決｜信太山新地お仕事ガイド',
    hideLeadInSsr: true,
    ssrBodyHtml: onayamiSsrHtml,
    noscriptBodyHtml: `<ul>${onayamiQuestions
      .map(
        (q) =>
          `<li><strong>${escapeHtml(q.questionHeading)}</strong>：${escapeHtml(q.directAnswer)}</li>`
      )
      .join('')}</ul>`,
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${BASE_DOMAIN}/onayami-guide#webpage`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          name: onayamiMeta.seoTitle || '信太山新地で働く前の疑問・不安を解決｜未経験・仕事内容・給料・働き方',
          description: onayamiMeta.metaDescription || '',
          url: `${BASE_DOMAIN}/onayami-guide`,
          dateModified: `${onayamiLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2', '.ai-direct-answer']
          },
          mainEntity: {
            '@type': 'ItemList',
            name: '信太山新地で働く前の疑問・不安リスト',
            numberOfItems: onayamiQuestions.length,
            itemListElement: onayamiQuestions.map((q, idx) => ({
              '@type': 'ListItem',
              'position': idx + 1,
              name: q.questionHeading.replace(/^\d+｜/, ''),
              url: `${BASE_DOMAIN}/onayami-guide#${q.id}`
            }))
          }
        },
        {
          '@type': 'FAQPage',
          '@id': `${BASE_DOMAIN}/onayami-guide#faq`,
          mainEntity: onayamiQuestions.map((q) => ({
            '@type': 'Question',
            name: q.questionHeading.replace(/^\d+｜/, ''),
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${q.directAnswer} ${(Array.isArray(q.bodyParagraphs) ? q.bodyParagraphs : []).join(' ')}`
            }
          }))
        }
      ]
    }
  });

  // Dedicated Basics Guide Pillar Route (/basics)
  const basicsSsrHtml = `
    <section class="mb-6 p-5 rounded-2xl bg-rose-50/70 border border-rose-200">
      <p class="text-xs font-bold text-rose-700 mb-1">お店直接募集 公式総合ガイド｜最終確認日: ${escapeHtml(storeFactDb.lastReviewedAt || basicsLastMod)}</p>
      <p class="ai-direct-answer text-sm font-bold text-zinc-900 leading-relaxed">${escapeHtml(basicsDirectAnswer)}</p>
    </section>
    <nav aria-label="基礎知識8章目次" class="mb-8 p-4 rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5]">
      <h2 class="text-sm font-bold text-zinc-900 mb-2">このページでわかる8つの基礎知識</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
        ${basicsChapters.map((ch) => `<a href="#${escapeHtml(ch.id)}" class="p-2 rounded-lg bg-white border border-rose-100 text-rose-700 underline">${escapeHtml(ch.number)} ${escapeHtml(ch.label)}</a>`).join('')}
      </div>
    </nav>
    ${basicsChapters
      .map(
        (ch) => `<section id="${escapeHtml(ch.id)}" class="mb-6 p-5 rounded-2xl bg-white border border-rose-100">
      <p class="text-xs font-bold text-rose-700 mb-1">CHAPTER ${escapeHtml(ch.number)}｜${escapeHtml(ch.label)}</p>
      <h2 class="text-lg sm:text-xl font-bold text-zinc-900 mb-2">${escapeHtml(ch.heading)}</h2>
      <p class="ai-direct-answer text-sm font-bold text-zinc-900 bg-rose-50/60 p-3 rounded-xl border border-rose-100 mb-3">${escapeHtml(ch.directAnswer)}</p>
      ${(Array.isArray(ch.bodyParagraphs) ? ch.bodyParagraphs : []).map((p) => `<p class="text-sm text-zinc-700 leading-relaxed mb-2.5">${escapeHtml(p)}</p>`).join('')}
      ${Array.isArray(ch.checkpoints) && ch.checkpoints.length ? `<ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm text-zinc-700 mb-3">${ch.checkpoints.map((cp) => `<li>${escapeHtml(cp)}</li>`).join('')}</ul>` : ''}
      ${Array.isArray(ch.links) && ch.links.length ? `<p class="text-xs font-bold text-rose-700 flex flex-wrap gap-3">${ch.links.map((lnk) => `<a href="${BASE_DOMAIN}${escapeHtml(lnk.path)}" class="underline">${escapeHtml(lnk.label)}</a>`).join('')}</p>` : ''}
    </section>`
      )
      .join('')}
    ${basicsConfirmTable.length ? `<section class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">確定している募集条件と面接前の確認事項</h2><div class="overflow-x-auto"><table class="w-full text-xs sm:text-sm border-collapse border border-rose-100"><thead><tr class="bg-rose-50"><th class="p-2 border border-rose-100 text-left">項目</th><th class="p-2 border border-rose-100 text-left">統一・確定している事実</th><th class="p-2 border border-rose-100 text-left">応募前に確認する事項</th></tr></thead><tbody>${basicsConfirmTable.map((row) => `<tr><th class="p-2 border border-rose-100 text-left font-bold bg-rose-50/30">${escapeHtml(row.topic)}</th><td class="p-2 border border-rose-100">${escapeHtml(row.confirmedFact)}</td><td class="p-2 border border-rose-100">${escapeHtml(row.preInterviewCheck)}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
  `;

  routes.push({
    route: 'basics',
    mdPath: '/basics.md',
    modifiedTime: `${basicsLastMod}T00:00:00+09:00`,
    title: basicsMeta.seoTitle || '信太山新地で働く前に知っておきたい基礎知識｜仕事・給料・未経験・お店選び【公式】',
    description: basicsMeta.metaDescription || '',
    canonicalUrl: `${BASE_DOMAIN}/basics`,
    ogType: 'article',
    publishedTime: '2026-12-08T00:00:00+09:00',
    imagePath: basicsMeta.heroImage || '/images/basics_guide_hero.webp',
    imageAlt: basicsMeta.heroImageAlt,
    preloadImage: '/images/basics_guide_hero.webp',
    heading: basicsMeta.pageTitle || '信太山新地で働く前に知っておきたい基礎知識',
    breadcrumbName: '信太山新地の基礎知識総合ガイド',
    hideLeadInSsr: true,
    ssrBodyHtml: basicsSsrHtml,
    noscriptBodyHtml: `<p>${escapeHtml(basicsDirectAnswer)}</p>`,
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${BASE_DOMAIN}/basics#article`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_DOMAIN}/basics` },
          headline: basicsMeta.pageTitle,
          description: basicsMeta.metaDescription,
          image: buildSchemaImageObject(basicsMeta.heroImage || '/images/basics_guide_hero.webp'),
          datePublished: '2026-12-08T00:00:00+09:00',
          dateModified: `${basicsLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          author: {
            '@type': 'Organization',
            name: '信太山ガールズ（信太山新地 旅館直営公式採用窓口）',
            url: `${BASE_DOMAIN}/about`
          },
          publisher: { '@id': `${BASE_DOMAIN}/#organization` },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2', '.ai-direct-answer']
          }
        },
        {
          '@type': 'FAQPage',
          '@id': `${BASE_DOMAIN}/basics#faq`,
          mainEntity: basicsChapters.map((ch) => ({
            '@type': 'Question',
            name: ch.heading,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${ch.directAnswer} ${(Array.isArray(ch.bodyParagraphs) ? ch.bodyParagraphs : []).join(' ')}`
            }
          }))
        }
      ]
    }
  });

  routes.push({
    route: 'admin',
    title: '管理者画面｜信太山ガールズ',
    description: '信太山ガールズ管理用ページ',
    canonicalUrl: `${BASE_DOMAIN}/admin`,
    robots: 'noindex, nofollow',
    skipBreadcrumb: true,
    heading: '管理者画面'
  });

  // 6. Topic Clusters from data/topicClusters.json (+ Article dateModified/Speakable + HowTo for /job and /flow)
  const articlesPath = path.join(rootDir, 'data', 'blogArticles.json');
  const rawArticles = fs.existsSync(articlesPath)
    ? JSON.parse(fs.readFileSync(articlesPath, 'utf8'))
    : [];
  const sortedArticles = [...rawArticles]
    .map((article, idx) => ({ article, idx }))
    .sort((a, b) => {
      const dateA = String(a.article.publishedAt || '');
      const dateB = String(b.article.publishedAt || '');
      if (dateB !== dateA) return dateB.localeCompare(dateA);
      const numA = /^\d+$/.test(String(a.article.id || '')) ? Number(a.article.id) : -1;
      const numB = /^\d+$/.test(String(b.article.id || '')) ? Number(b.article.id) : -1;
      if (numB !== numA) return numB - numA;
      return b.idx - a.idx;
    })
    .map((entry) => entry.article);

  const topicClustersPath = path.join(rootDir, 'data', 'topicClusters.json');
  const clusters = fs.existsSync(topicClustersPath)
    ? JSON.parse(fs.readFileSync(topicClustersPath, 'utf8'))
    : {};
  if (Object.keys(clusters).length > 0) {
    Object.entries(clusters).forEach(([key, data]) => {
      const canonicalPath = data.path || `/${key}`;
      const howToNode = buildHowToNode(key);

      const graphNodes = [
        {
          '@type': 'Article',
          '@id': `${BASE_DOMAIN}${canonicalPath}#article`,
          isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
          headline: data.title,
          description: data.metaDescription || data.overview || data.tagline || '',
          image: buildSchemaImageObject(data.heroImage),
          datePublished: '2026-10-01T00:00:00+09:00',
          dateModified: `${topicLastMod}T00:00:00+09:00`,
          inLanguage: 'ja-JP',
          author: {
            '@type': 'Organization',
            name: '信太山ガールズ（信太山新地 旅館直営公式採用窓口）'
          },
          publisher: {
            '@type': 'Organization',
            name: '信太山ガールズ',
            logo: {
              '@type': 'ImageObject',
              url: `${BASE_DOMAIN}/favicon.png`
            }
          },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2', '#llm-direct-answer-text']
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${BASE_DOMAIN}${canonicalPath}`
          },
          about: [
            {
              '@type': 'Thing',
              name: `信太山新地 ${data.title}`
            },
            {
              '@type': 'Thing',
              name: '信太山新地求人・旅館直営・即日全額日払い'
            }
          ]
        }
      ];

      if (howToNode) {
        graphNodes.push(howToNode);
      }
      if (key === 'requirements') {
        graphNodes.push(buildRequirementsJobPostingNode(computeValidThroughDate(topicLastMod)));
      }

      if (Array.isArray(data.faqs) && data.faqs.length > 0) {
        graphNodes.push({
          '@type': 'FAQPage',
          '@id': `${BASE_DOMAIN}${canonicalPath}#faq`,
          mainEntity: data.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a
            }
          }))
        });
      }

      routes.push({
        route: key,
        mdPath: `/${key}.md`,
        modifiedTime: `${topicLastMod}T00:00:00+09:00`,
        title: data.seoTitle || `${data.title}｜信太山新地 公式ガイド`,
        description: data.metaDescription || data.overview || data.tagline || '',
        canonicalUrl: `${BASE_DOMAIN}${canonicalPath}`,
        ogType: 'article',
        imagePath: data.heroImage,
        preloadImage: data.heroImage || '/images/shinodayama_hero_banner_1792225964954.webp',
        heading: data.h1Title || data.title,
        breadcrumbName: data.title,
        ssrBodyHtml: renderTopicClusterSsrHtml(data, clusters, sortedArticles),
        noscriptBodyHtml: `<p>${escapeHtml(data.overview || data.metaDescription || '')}</p>`,
        extraJsonLd: {
          '@context': 'https://schema.org',
          '@graph': graphNodes
        }
      });
    });
  }

  // 7. Blog Listing, Category Archives (/blog/category/:cat), & All Articles
  const indexableSortedArticles = sortedArticles.filter((a) => !a.noindex);
  const latestArticleDate = indexableSortedArticles.reduce((max, a) => {
    const raw = a.updatedAt || a.publishedAt || '';
    const d = /^\d{4}-\d{2}-\d{2}/.test(raw) ? raw.slice(0, 10) : '';
    return d > max ? d : max;
  }, getFileLastMod(['data/blogArticles.json']));

  const articlesByCat = new Map();
  for (const a of indexableSortedArticles) {
    if (!a.category) continue;
    if (!articlesByCat.has(a.category)) articlesByCat.set(a.category, []);
    articlesByCat.get(a.category).push(a);
  }

  const blogCategories = canonicalBlogCategories.map((def) => ({
    id: def.id,
    label: def.label,
    description: def.description,
    articles: articlesByCat.get(def.id) || []
  }));
  const activeBlogCategories = blogCategories.filter((c) => c.articles.length > 0);
  const recommendedSsrArticles = recommendedArticleSlugs
    .map((slug) => indexableSortedArticles.find((a) => a.slug === slug))
    .filter(Boolean);

  const blogCategoryNavHtml = blogCategories.length > 0
    ? `<nav aria-label="コラムカテゴリー" class="mb-6 flex flex-wrap gap-2 text-xs font-bold"><a href="${BASE_DOMAIN}/blog" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white">すべての記事（${indexableSortedArticles.length}）</a>${blogCategories
        .map((c) =>
          c.articles.length > 0
            ? `<a href="${BASE_DOMAIN}/blog/category/${escapeHtml(c.id)}" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-100 underline">${escapeHtml(c.label)}（${c.articles.length}）</a>`
            : `<span class="px-3 py-1.5 rounded-lg bg-zinc-50 text-zinc-500 border border-zinc-200">${escapeHtml(c.label)}（準備中）</span>`
        )
        .join('')}</nav>`
    : '';

  const recommendedSsrHtml = recommendedSsrArticles.length > 0
    ? `<section aria-label="おすすめ記事" class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">おすすめ記事</h2><ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${recommendedSsrArticles
        .map(
          (a) =>
            `<li class="p-3 bg-rose-50/40 rounded-xl border border-rose-100"><p class="text-xs font-bold text-rose-700 mb-1">${escapeHtml(a.categoryLabel || '')}</p><a href="${BASE_DOMAIN}/blog/${escapeHtml(a.slug)}" class="font-bold text-zinc-900 underline block mb-1">${escapeHtml(a.title)}</a><p class="text-xs text-zinc-600 line-clamp-2">${escapeHtml(a.summary || '')}</p></li>`
        )
        .join('')}</ul></section>`
    : '';

  const blogCtaSsrHtml = `<section aria-label="募集要項・応募案内" class="mt-8 p-5 rounded-2xl bg-rose-50/70 border border-rose-200"><h2 class="text-lg font-bold text-zinc-900 mb-2">信太山新地でのお仕事を検討している方へ</h2><p class="text-sm text-zinc-700 leading-relaxed mb-3">募集要項・給与・待遇の詳細は以下の公式ページからもご確認いただけます。応募前のご相談だけでも受け付けています。</p><div class="flex flex-wrap gap-3 text-sm font-bold"><a href="${BASE_DOMAIN}/requirements" class="px-4 py-2 rounded-lg bg-rose-600 text-white">信太山新地 求人の募集要項を見る</a><a href="${BASE_DOMAIN}/#consultation" class="px-4 py-2 rounded-lg bg-white text-rose-700 border border-rose-200">未経験バイトの応募・LINE相談</a></div></section>`;

  const catAffinityMap = Object.fromEntries(
    canonicalBlogCategories.map((c) => [c.id, Array.isArray(c.relatedCategories) ? c.relatedCategories : []])
  );

  const pillarBlogEntries = Object.entries(categoryPillarSlugs)
    .map(([catId, slug]) => {
      const art = indexableSortedArticles.find((a) => a.slug === slug);
      const catDef = canonicalBlogCategories.find((c) => c.id === catId);
      return art && catDef ? { catDef, art } : null;
    })
    .filter(Boolean);

  const pillarBlogSsrHtml = pillarBlogEntries.length > 0
    ? `<section aria-label="カテゴリー別 代表ガイド記事" class="mb-8"><h2 class="text-lg font-bold text-zinc-900 mb-3">カテゴリー別 代表ガイド記事（全テーマ一覧）</h2><ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs sm:text-sm">${pillarBlogEntries
        .map(
          ({ catDef, art }) =>
            `<li class="p-3 bg-rose-50/30 rounded-xl border border-rose-100"><span class="text-[11px] font-bold text-rose-700 block mb-0.5">${escapeHtml(catDef.label)}</span><a href="${BASE_DOMAIN}/blog/${escapeHtml(art.slug)}" class="font-bold text-zinc-900 underline">${escapeHtml(art.title)}</a></li>`
        )
        .join('')}</ul></section>`
    : '';

  const latestBlogSsrArticles = indexableSortedArticles.filter((a) => a.slug).slice(0, 48);
  const blogListingSsrHtml = indexableSortedArticles.length > 0
    ? `<p class="text-sm text-zinc-700 leading-relaxed mb-6">信太山新地でのお仕事を考えている女性に向けて、仕事内容・お給料・働き方・お店選び・接客・身だしなみなど、気になる情報を分かりやすくまとめています。初めての方も、経験のある方も、自分に合った記事を見つけて参考にしてください。</p>${blogCategoryNavHtml}${recommendedSsrHtml}${pillarBlogSsrHtml}<section aria-label="コラム記事一覧"><h2 class="text-lg font-bold text-zinc-900 mb-2">新着コラム記事（最新${latestBlogSsrArticles.length}件 / 全${indexableSortedArticles.length}件）</h2><p class="text-xs text-zinc-600 mb-3">全${indexableSortedArticles.length}記事は上記のカテゴリー別アーカイブからすべてご覧いただけます。</p><ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${latestBlogSsrArticles.map((a) => `<li class="p-3 bg-rose-50/40 rounded-xl border border-rose-100"><p class="text-xs text-zinc-500 mb-1">${escapeHtml(a.categoryLabel || '')} · ${escapeHtml(a.publishedAt || '')}</p><a href="${BASE_DOMAIN}/blog/${escapeHtml(a.slug)}" class="font-bold text-rose-700 underline block mb-1">${escapeHtml(a.title)}</a><p class="text-xs text-zinc-600 line-clamp-2">${escapeHtml(a.summary || '')}</p></li>`).join('')}</ul></section>${blogCtaSsrHtml}`
    : '<p>信太山新地の公式解説コラム一覧です。</p>';

  routes.push({
    route: 'blog',
    mdPath: '/blog.md',
    title: blogIndexSeo.title,
    description: blogIndexSeo.description,
    canonicalUrl: `${BASE_DOMAIN}/blog`,
    nextUrl: indexableSortedArticles.length > 18 ? `${BASE_DOMAIN}/blog?page=2` : undefined,
    imagePath: blogIndexSeo.heroImage,
    preloadImage: blogIndexSeo.heroImage,
    heading: '信太山新地のお仕事コラム',
    leadText: '働く前に知っておきたいことから、実際に働き始めてから役立つ情報まで。',
    ssrBodyHtml: blogListingSsrHtml,
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${BASE_DOMAIN}/blog#collection`,
      isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
      name: '信太山新地のお仕事コラム',
      description: blogIndexSeo.description,
      url: `${BASE_DOMAIN}/blog`,
      dateModified: `${latestArticleDate}T00:00:00+09:00`,
      inLanguage: 'ja-JP',
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', 'h2']
      },
      mainEntity: {
        '@type': 'ItemList',
        name: '信太山新地のお仕事コラム',
        numberOfItems: indexableSortedArticles.length,
        itemListElement: indexableSortedArticles.slice(0, 100).map((art, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: art.title,
          url: `${BASE_DOMAIN}/blog/${art.slug}`
        }))
      }
    }
  });

  // Pre-rendered Blog Category Archives (/blog/category/:cat)
  blogCategories.forEach((cat) => {
    const pillarInfo = CATEGORY_PILLAR_MAP[cat.id] || { topic: 'job', workstyle: 'inexperienced', label: cat.label };
    const catUrl = `${BASE_DOMAIN}/blog/category/${cat.id}`;
    const isEmpty = cat.articles.length === 0;
    const catDesc = formatMetaDescription(
      isEmpty
        ? `信太山新地のお仕事コラム「${cat.label}」カテゴリの案内ページです。現在、公開準備中のため他のカテゴリ記事をあわせてご覧ください。`
        : `信太山新地求人「${cat.label}」カテゴリの公式解説コラム一覧（全${cat.articles.length}件）。${cat.description || ''}`
    );
    const catArticlesHtml = isEmpty
      ? `<section class="mb-6 p-5 rounded-2xl bg-rose-50/50 border border-rose-200"><h2 class="text-lg font-bold text-zinc-900 mb-2">「${escapeHtml(cat.label)}」は現在公開準備中です</h2><p class="text-sm text-zinc-700 leading-relaxed mb-4">実際に働いた女性の声は、ご本人の同意を得た内容のみを丁寧にご紹介するため準備を進めております。その他の気になる疑問や条件については、公開中のコラムからご覧いただけます。</p><a href="${BASE_DOMAIN}/blog" class="inline-block px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-bold">すべての記事を見る（${indexableSortedArticles.length}件）</a></section>`
      : `<ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${cat.articles
          .filter((a) => a.slug)
          .map(
            (a) =>
              `<li class="p-3 bg-rose-50/40 rounded-xl border border-rose-100"><p class="text-xs text-zinc-500 mb-1">${escapeHtml(cat.label)} · ${escapeHtml(a.publishedAt || '')}</p><a href="${BASE_DOMAIN}/blog/${escapeHtml(a.slug)}" class="font-bold text-rose-700 underline block mb-1">${escapeHtml(a.title)}</a><p class="text-xs text-zinc-600 line-clamp-2">${escapeHtml(a.summary || '')}</p></li>`
          )
          .join('')}</ul>`;

    const catSsrHtml = `
      <div class="mb-6 p-4 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs sm:text-sm">
        <p class="font-bold text-zinc-900 mb-2">関連する公式詳細ガイド</p>
        <div class="flex flex-wrap gap-2 font-bold">
          <a href="${BASE_DOMAIN}/${escapeHtml(pillarInfo.topic)}" class="px-3 py-1.5 rounded-lg bg-white text-rose-700 border border-rose-100 underline">${escapeHtml(clusters[pillarInfo.topic]?.title || pillarInfo.label)}</a>
          <a href="${BASE_DOMAIN}/types/${escapeHtml(pillarInfo.workstyle)}" class="px-3 py-1.5 rounded-lg bg-white text-rose-700 border border-rose-100 underline">タイプ別働き方ガイド</a>
          <a href="${BASE_DOMAIN}/blog" class="px-3 py-1.5 rounded-lg bg-white text-zinc-700 border border-rose-100 underline">すべての記事（${indexableSortedArticles.length}件）へ戻る</a>
        </div>
      </div>
      <nav aria-label="コラムカテゴリー" class="mb-6 flex flex-wrap gap-2 text-xs font-bold">${activeBlogCategories
        .map(
          (other) =>
            `<a href="${BASE_DOMAIN}/blog/category/${escapeHtml(other.id)}" class="px-3 py-1.5 rounded-lg ${other.id === cat.id ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 border border-rose-100 underline'}">${escapeHtml(other.label)}（${other.articles.length}）</a>`
        )
        .join('')}</nav>
      ${catArticlesHtml}
      ${blogCtaSsrHtml}`;

    routes.push({
      route: `blog/category/${cat.id}`,
      mdPath: isEmpty ? undefined : `/blog/category/${cat.id}.md`,
      title: isEmpty
        ? `${cat.label}（準備中）｜信太山新地のお仕事コラム`
        : `信太山新地 求人「${cat.label}」コラム｜バイト・未経験・仕事内容`,
      description: catDesc,
      canonicalUrl: catUrl,
      nextUrl: !isEmpty && cat.articles.length > 18 ? `${catUrl}?page=2` : undefined,
      robots: isEmpty ? 'noindex, follow' : undefined,
      imagePath: blogIndexSeo.heroImage,
      preloadImage: isEmpty ? undefined : blogIndexSeo.heroImage,
      heading: `${cat.label}｜信太山新地のお仕事コラム`,
      leadText: cat.description || '働く前に知っておきたいことから、実際に働き始めてから役立つ情報まで。',
      breadcrumbName: cat.label,
      parentBreadcrumb: { name: '信太山新地のお仕事コラム', path: '/blog' },
      ssrBodyHtml: catSsrHtml,
      extraJsonLd: isEmpty
        ? undefined
        : {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': `${catUrl}#collection`,
            isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
            name: `${cat.label}｜信太山新地のお仕事コラム`,
            description: catDesc,
            url: catUrl,
            dateModified: `${latestArticleDate}T00:00:00+09:00`,
            inLanguage: 'ja-JP',
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['h1', 'h2']
            },
            mainEntity: {
              '@type': 'ItemList',
              name: `信太山新地「${cat.label}」コラム一覧`,
              numberOfItems: cat.articles.length,
              itemListElement: cat.articles.map((art, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: art.title,
                url: `${BASE_DOMAIN}/blog/${art.slug}`
              }))
            }
          }
    });
  });

  const toJstIso = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) ? `${d}T00:00:00+09:00` : d);
  const blogCatLabelMap = new Map(blogCategories.map((c) => [c.id, c.label]));

  sortedArticles.forEach((article) => {
    if (!article.slug) return;
    const articleUrl = `${BASE_DOMAIN}/blog/${article.slug}`;
    const canonicalArticleUrl = `${BASE_DOMAIN}/blog/${article.canonicalSlug || article.slug}`;
    const seoTitle = formatBlogSeoTitle(article.title);
    const seoDescription = formatMetaDescription(
      article.summary,
      `${article.title}についての信太山新地公式解説記事です。未経験女性が知りたい仕事内容・給料・待機環境・安全ルールまで詳しくお届けします。`
    );
    const fullArticleHtml = renderBlogArticleContentHtml(article, sortedArticles, clusters, categoryPillarSlugs, catAffinityMap);
    const wordCount = computeArticleWordCount(article);
    const rawModifiedDate = article.updatedAt || article.publishedAt || latestArticleDate;
    const modifiedDate = toJstIso(rawModifiedDate);
    const publishedDate = article.publishedAt ? toJstIso(article.publishedAt) : undefined;
    const qnaItems = [];
    if (Array.isArray(article.content)) {
      for (const b of article.content) {
        if (b && b.type === 'qna') {
          const q = String(b.question || '').trim();
          const a = String(b.answer || b.text || '').trim();
          if (q && a) qnaItems.push({ question: q, answer: a });
        }
      }
    } else if (article.content && typeof article.content === 'object' && Array.isArray(article.content.faqs)) {
      for (const f of article.content.faqs) {
        const q = String(f.question || '').trim();
        const a = String(f.answer || '').trim();
        if (q && a) qnaItems.push({ question: q, answer: a });
      }
    }
    const resolvedCatLabel = article.category ? blogCatLabelMap.get(article.category) || article.categoryLabel : '';
    const articlePillarMapping = CATEGORY_PILLAR_MAP[article.category] || { topic: 'job', workstyle: 'inexperienced', label: '仕事内容・条件解説' };
    const articleParentBreadcrumbs = [
      { name: 'お仕事コラム一覧', path: '/blog' },
      ...(article.category && resolvedCatLabel
        ? [{ name: resolvedCatLabel, path: `/blog/category/${article.category}` }]
        : [])
    ];
    routes.push({
      route: `blog/${article.slug}`,
      mdPath: `/blog/${article.slug}.md`,
      modifiedTime: modifiedDate,
      title: seoTitle,
      description: seoDescription,
      canonicalUrl: canonicalArticleUrl,
      robots: article.noindex ? 'noindex, follow' : undefined,
      ogType: 'article',
      publishedTime: publishedDate,
      imagePath: article.eyeCatch,
      imageAlt: article.eyeCatchAlt || article.title,
      preloadImage: article.noindex ? undefined : article.eyeCatch,
      heading: article.title,
      hideLeadInSsr: true,
      parentBreadcrumbs: articleParentBreadcrumbs,
      ssrBodyHtml: fullArticleHtml,
      noscriptBodyHtml: `<p>${escapeHtml(article.summary || '')}</p>`,
      extraJsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BlogPosting',
            isPartOf: { '@id': `${BASE_DOMAIN}/#website` },
            headline: article.title,
            description: article.summary || `${article.title}についての信太山新地公式解説記事です。`,
            articleSection: resolvedCatLabel || article.category || '解説コラム',
            about: [
              { '@type': 'Thing', name: '信太山新地 求人', url: `${BASE_DOMAIN}/` },
              { '@type': 'Thing', name: '信太山新地', url: `${BASE_DOMAIN}/job` },
              ...(article.category && resolvedCatLabel
                ? [{ '@type': 'Thing', name: resolvedCatLabel, url: `${BASE_DOMAIN}/blog/category/${article.category}` }]
                : [])
            ],
            mentions: [
              { '@type': 'WebPage', name: '信太山新地 専門テーマガイド', url: `${BASE_DOMAIN}/${articlePillarMapping.topic}` },
              { '@type': 'WebPage', name: 'タイプ別働き方ガイド', url: `${BASE_DOMAIN}/types/${articlePillarMapping.workstyle}` },
              { '@type': 'WebPage', name: '募集要項・応募資格', url: `${BASE_DOMAIN}/requirements` },
              { '@type': 'WebPage', name: 'よくある質問 FAQ', url: `${BASE_DOMAIN}/faq` }
            ],
            wordCount,
            datePublished: publishedDate,
            dateModified: modifiedDate,
            inLanguage: 'ja-JP',
            isAccessibleForFree: true,
            keywords: Array.isArray(article.tags) ? article.tags.join(', ') : '信太山新地, 信太山求人, 未経験, 待機所',
            image: buildSchemaImageObject(article.eyeCatch),
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['h1', '#llm-article-summary-text']
            },
            author: {
              '@type': 'Organization',
              name: article.author?.name || '信太山ガールズ 編集部（女性採用サポート窓口）',
              url: `${BASE_DOMAIN}/about`
            },
            reviewedBy: {
              '@type': 'Organization',
              name: '信太山ガールズ編集部・旅館組合情報確認窓口',
              url: `${BASE_DOMAIN}/policy`
            },
            publisher: {
              '@type': 'Organization',
              '@id': `${BASE_DOMAIN}/#organization`,
              name: '信太山ガールズ（旅館直営求人・女性採用サポート）',
              url: `${BASE_DOMAIN}/`,
              logo: {
                '@type': 'ImageObject',
                url: `${BASE_DOMAIN}/favicon.png`
              }
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalArticleUrl
            }
          },
          ...(qnaItems.length > 0
            ? [
                {
                  '@type': 'FAQPage',
                  '@id': `${canonicalArticleUrl}#faq`,
                  mainEntity: qnaItems.map((q) => ({
                    '@type': 'Question',
                    name: q.question,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: q.answer
                    }
                  }))
                }
              ]
            : [])
        ]
      }
    });
  });

  // Also inject comprehensive semantic SSR HTML into root dist/index.html for JS-less AI bots & instant first paint
  const siteContentPath = path.join(rootDir, 'data', 'siteContent.json');
  const siteContent = fs.existsSync(siteContentPath)
    ? JSON.parse(fs.readFileSync(siteContentPath, 'utf8'))
    : {};
  const reasonsHtml = Array.isArray(siteContent?.reasons?.items)
    ? `<section id="reasons" class="mb-8"><h2 class="text-xl font-bold text-[#3D3431] mb-3">${escapeHtml(siteContent.reasons.title || '信太山ガールズが選ばれる6つの理由')}</h2><div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${siteContent.reasons.items.map((r) => `<div class="p-4 rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5]"><p class="text-xs font-bold text-[#9E5465]">${escapeHtml(r.number)}</p><h3 class="font-bold text-base text-[#3D3431] mb-1">${escapeHtml(r.title)}</h3><p class="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">${escapeHtml(r.description)}</p></div>`).join('')}</div></section>`
    : '';
  const faqsHtml = Array.isArray(siteContent?.faq?.items)
    ? `<section id="top-faq" class="mb-8"><h2 class="text-xl font-bold text-[#3D3431] mb-3">応募前によくある質問</h2><div class="space-y-3">${siteContent.faq.items.slice(0, 10).map((f) => `<div class="p-4 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><p class="font-bold text-sm text-[#3D3431] mb-1">${escapeHtml(f.question)}</p><p class="text-sm text-[#5A4F4B] leading-relaxed">${escapeHtml(f.answer)}</p></div>`).join('')}</div></section>`
    : '';
  const topPageBodyHtml = `
    <section id="hero" class="mb-8 p-4 rounded-2xl bg-[#F5EFE8] border border-[#EAE0D5]">
      <p id="hero-tagline" class="text-xs font-bold text-[#9E5465] mb-2">${escapeHtml(siteContent?.hero?.tagline || '信太山ガールズ｜公式直接求人')}（${escapeHtml(rootLastMod.replace(/^(\d{4})-0?(\d+)-0?(\d+)$/, '$1年$2月$3日'))} 更新）</p>
      <div id="hero-description" class="space-y-2 text-sm text-[#5A4F4B] leading-relaxed">
        <p>${escapeHtml(siteContent?.hero?.descriptionLine1 || 'お店が直接募集・ご案内。')}</p>
        <p>${escapeHtml(siteContent?.hero?.descriptionLine2 || '仕事内容・お給料・待遇・働き方まで、応募前に分かりやすくご紹介します。')}</p>
      </div>
      <div id="ai-direct-summary" class="mt-4 p-4 rounded-2xl bg-white border border-[#EAE0D5] text-left">
        <p class="text-xs font-bold text-[#884353] mb-1">信太山ガールズ 求人概要（大阪府和泉市・信太山新地）</p>
        <p class="ai-direct-answer text-sm font-bold text-[#3D3431] leading-relaxed mb-2">信太山ガールズは大阪府和泉市の信太山新地（JR信太山駅徒歩約5分）にある老舗旅館直営・お店直接募集の公式求人サイトです。未経験からの週1日バイトや短期・副業も相談可能で、店先での顔出しなし・待機所待機で、15分3,800円〜／30分7,600円〜／60分15,200円〜を即日全額現金日払い（天引き0円）。※実際の収入は出勤時間・日数・ご来店状況により変動します。満20歳未満および高校生の方は応募できません。</p>
      </div>
      <p class="mt-3"><a href="https://lin.ee/Z70RRKH" class="inline-block px-5 py-2.5 rounded-xl bg-[#06C755] text-white font-bold text-sm">LINEで相談する</a></p>
      <p class="mt-2 text-xs text-[#786B66]">${escapeHtml(siteContent?.hero?.badgeText || '応募を決める前の質問やご相談だけでも大丈夫です')}</p>
    </section>
    <section id="campaign" class="mb-8 p-5 rounded-2xl bg-[#FFF8FA] border border-[#E7CFD7]">
      <h2 class="text-xl font-bold text-[#3D3431] mb-2">年末年始 入店お祝い金 一律10万円キャンペーン</h2>
      <p class="text-sm text-[#5A4F4B] leading-relaxed mb-2">対象期間：2026年12月1日〜2027年1月5日まで（※定員に達し次第終了）。通常のお給料（15分3,800円〜・即日全額現金日払い）とは別に、一律10万円のお祝い金を支給します。</p>
      <p class="text-xs sm:text-sm text-[#5A4F4B]">支給条件：規定出勤日数あり（具体的な規定日数や支給時期は、応募前のLINE相談・面談時に書面と口頭で事前にご案内します）。満20歳以上の女性対象。</p>
    </section>
    <section id="about-store" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-2">信太山ガールズとは？</h2>
      <p class="font-bold text-sm text-[#884353] mb-2">女性一人ひとりと向き合い、正直で誠実な対応を大切にしています。</p>
      <p class="text-sm text-[#5A4F4B] leading-relaxed mb-2">お仕事を探すとき、気になることや不安に感じることは人それぞれです。仕事内容やお給料、勤務条件、職場の雰囲気など、応募する前に知っておきたいことはたくさんあると思います。信太山ガールズでは、女性が疑問や不安を残したまま仕事を始めることがないよう、募集内容を分かりやすく伝え、一人ひとりの希望や状況に合わせて丁寧に対応することを大切にしています。</p>
      <ul class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#5A4F4B]">
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>01｜働きやすい環境づくり</strong><br />職場の雰囲気や人間関係にも配慮しています。</li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>02｜一人ひとりに合わせたサポート</strong><br />状況や希望を確認しながら丁寧に対応します。</li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>03｜嘘偽りのない情報公開</strong><br />条件や注意点も隠さず正直にお伝えします。</li>
      </ul>
    </section>
    ${reasonsHtml}
    <section id="job-intro" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-3">仕事内容とお仕事の流れ</h2>
      <ol class="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-4 text-xs sm:text-sm">
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>STEP 01 出勤・準備</strong><br />当日の流れや注意事項を確認し、無料貸出の衣装に着替えます。</li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>STEP 02 待機場所での過ごし方・休憩</strong><br />冷暖房・Wi-Fi完備の待機所で過ごします（店先での顔出しなし）。</li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>STEP 03 仲居スタッフの案内</strong><br />仲居スタッフがお部屋の準備・ご案内・時間管理を担当します。</li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>STEP 04 個室での接客</strong><br />15分〜60分の短時間コース（安全ルール・避妊具厳守）。</li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>STEP 05 報酬受取・退勤</strong><br />退勤時に当日分の報酬を現金で全額受け取ります。</li>
      </ol>
    </section>
    <section id="salary-overview" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-3">お給料・報酬システム</h2>
      <table class="w-full text-xs sm:text-sm border-collapse border border-[#EAE0D5] mb-4">
        <thead><tr class="bg-[#F5EFE8]"><th class="p-2 border border-[#EAE0D5] text-left">コース時間</th><th class="p-2 border border-[#EAE0D5] text-left">女性の報酬基準</th><th class="p-2 border border-[#EAE0D5] text-left">補足</th></tr></thead>
        <tbody>
          <tr><td class="p-2 border border-[#EAE0D5]">15分コース</td><td class="p-2 border border-[#EAE0D5]">3,800円〜</td><td class="p-2 border border-[#EAE0D5]">基本の短時間コース</td></tr>
          <tr><td class="p-2 border border-[#EAE0D5]">30分コース</td><td class="p-2 border border-[#EAE0D5]">7,600円〜</td><td class="p-2 border border-[#EAE0D5]">15分基準×2</td></tr>
          <tr><td class="p-2 border border-[#EAE0D5]">45分コース</td><td class="p-2 border border-[#EAE0D5]">11,400円〜</td><td class="p-2 border border-[#EAE0D5]">15分基準×3</td></tr>
          <tr><td class="p-2 border border-[#EAE0D5]">60分コース</td><td class="p-2 border border-[#EAE0D5]">15,200円〜</td><td class="p-2 border border-[#EAE0D5]">15分基準×4（以降15分毎加算）</td></tr>
        </tbody>
      </table>
      <p class="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-3">退勤時に当日分を全額現金でお渡しする即日全額現金日払いです。紹介料・衣装代・雑費の天引きは0円です。時給保証・待機日給保証の有無や対象条件は確認待ちのため、応募前・面談時に最新規定をご確認ください。</p>
    </section>
    <section id="benefits" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-3">待遇・福利厚生</h2>
      <p class="text-sm text-[#5A4F4B] leading-relaxed">JR信太山駅周辺の個室寮（日額0〜2,000円目安）、JR信太山駅からの送迎・専用駐車場・規定往復交通費、衣装無料貸出、タオル・衛生用品・基本アメニティ、仲居スタッフによるサポート、提携託児費用サポート相談に対応しています。</p>
    </section>
    <section id="workstyle-finder" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-2">あなたに合った働き方を見つけよう</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs sm:text-sm font-bold mb-3">
        <a href="${BASE_DOMAIN}/types/inexperienced" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">未経験から始めたい</a>
        <a href="${BASE_DOMAIN}/types/high-income" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">高収入を目指したい</a>
        <a href="${BASE_DOMAIN}/types/weekly-1" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">週1日から働きたい</a>
        <a href="${BASE_DOMAIN}/types/privacy" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">顔出しなし・身バレ対策</a>
        <a href="${BASE_DOMAIN}/types/short-term" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">短時間・短期で働きたい</a>
        <a href="${BASE_DOMAIN}/types/female-staff" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">女性スタッフに相談したい</a>
        <a href="${BASE_DOMAIN}/types/dormitory" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">出稼ぎ・寮付き希望</a>
        <a href="${BASE_DOMAIN}/types/consultation" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">まずは話を聞きたい</a>
      </div>
    </section>
    <section id="environment" class="mb-8">
      <h2 class="text-xl font-bold text-[#333333] mb-3">実際に働く環境をご紹介</h2>
      <p class="text-sm text-[#555555] leading-relaxed">店舗外観・客室室内・待機場所（空調・Wi-Fi完備）・設備（シャワー室・タオル・無料貸出衣装・アメニティ）・JR信太山駅周辺の家具家電付き個室寮・アクセス（JR阪和線「信太山駅」徒歩約5分）を掲載。実物の館内は事前見学でも直接ご確認いただけます。</p>
    </section>
    <section id="voice" class="mb-8">
      <h2 class="text-xl font-bold text-[#333333] mb-3">信太山新地で働く女性の体験談・働き方例</h2>
      <ul class="space-y-2 text-xs sm:text-sm text-[#555555]">
        <li><strong>まいさん（仮名・24歳・未経験スタート）</strong>：11:00〜17:00（約5〜6時間）・週4日勤務（1日の平均目安：約30,000円〜38,000円／月収目安：約48万〜60万円）。顔出しのない個室待機と15分からの接客で未経験でも安心してスタート。</li>
        <li><strong>ゆりさん（仮名・33歳・30代・家庭と両立）</strong>：平日昼11:00〜16:00・週2日勤務（1日の平均目安：約19,000円〜26,600円／月収目安：約15万〜21万円）。お酒なしの接客と柔軟なシフト調整で家事・家庭と両立。</li>
        <li><strong>あやかさん（仮名・28歳・遠方・寮利用）</strong>：11:00〜23:00（休憩あり）・短期滞在2週間（1日の平均目安：約45,000円〜60,000円／月収目安：約60万〜80万円※2週間集中で約30万〜40万円）。ワンルーム個室寮と往復交通費の条件を事前にLINEで確認して計画的に勤務。</li>
      </ul>
    </section>
    <section id="support" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-3">女性が安心して働けるようにサポートします</h2>
      <p class="text-sm text-[#5A4F4B] leading-relaxed">応募前の疑問への対応（女性サポートスタッフ）、仕事内容の説明（採用担当・仲居スタッフ）、勤務条件の確認（事前開示）、働き方についての相談、勤務開始後の相談窓口まで一貫して対応します。</p>
    </section>
    <section id="flow" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-3">応募からお仕事開始までの流れ</h2>
      <ol class="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs sm:text-sm">
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>01｜お問い合わせ・LINE相談</strong></li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>02｜ヒアリング・事前説明</strong></li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>03｜見学・面談</strong></li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>04｜条件確認・納得のうえ応募</strong></li>
        <li class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]"><strong>05｜勤務開始</strong></li>
      </ol>
    </section>
    <section id="jobs" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-3">募集要項</h2>
      <ul class="space-y-1.5 text-xs sm:text-sm text-[#5A4F4B] mb-4">
        <li><strong>01 応募資格：</strong>20歳以上の女性（未経験・経験者、20代〜40代相談可 ※20歳未満不可・公的顔写真付き身分証1点必須）</li>
        <li><strong>02 給与・報酬：</strong>15分 3,800円〜 / 30分 7,600円〜 / 45分 11,400円〜 / 60分 15,200円〜（即日全額現金日払い・天引き0円）</li>
        <li><strong>03 勤務時間：</strong>10:00〜24:00（週1日〜・短時間相談可／毎月20日はエリア一斉定休日）</li>
        <li><strong>04 待遇：</strong>お店直接募集・店先顔出しなし・衣装無料貸出・JR信太山駅周辺個室寮・送迎/駐車場/往復交通費規定/託児サポート相談可</li>
        <li><strong>05 詳細条件：</strong>大阪府和泉市幸二丁目（信太山新地／JR信太山駅徒歩約5分）。飲酒・営業LINE・清掃・ノルマ罰金なし、避妊具着用100%厳守。</li>
        <li><strong>06 応募方法：</strong>公式LINE（https://lin.ee/Z70RRKH）にて受付。履歴書不要・私服見学OK。</li>
      </ul>
      <p class="font-bold text-xs"><a href="${BASE_DOMAIN}/about" class="text-[#9E5465] underline mr-3">運営者情報・店舗概要</a><a href="${BASE_DOMAIN}/policy" class="text-[#9E5465] underline mr-3">プライバシーポリシー</a><a href="${BASE_DOMAIN}/requirements" class="text-[#9E5465] underline">募集要項詳細を見る</a></p>
    </section>
    ${faqsHtml}
    <section id="consultation" class="mb-8 p-5 rounded-2xl bg-[#F5EFE8] border border-[#EAE0D5]">
      <h2 class="text-lg font-bold text-[#3D3431] mb-2">${escapeHtml(siteContent?.consultation?.title || 'まずは気になることを相談してみませんか？')}</h2>
      <p class="text-sm text-[#5A4F4B] leading-relaxed mb-3">応募を決めていなくても大丈夫です。無理に応募を勧めることはありませんので、納得できるまでご相談ください。</p>
      <p><a href="https://lin.ee/Z70RRKH" class="inline-block px-5 py-2.5 rounded-xl bg-[#06C755] text-white font-bold text-sm">LINEで相談する（https://lin.ee/Z70RRKH）</a></p>
    </section>
    <section id="recruit-hub" class="mb-8">
      <h2 class="text-xl font-bold text-[#3D3431] mb-2">信太山新地求人｜知りたい情報から探せる詳細ガイド</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm font-bold mb-3">
        <a href="${BASE_DOMAIN}/job" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">仕事内容・1日の流れ</a>
        <a href="${BASE_DOMAIN}/salary" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">お給料・日払い条件</a>
        <a href="${BASE_DOMAIN}/benefits" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">待遇・福利厚生</a>
        <a href="${BASE_DOMAIN}/beginner" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">未経験ガイド</a>
        <a href="${BASE_DOMAIN}/experienced" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">経験者優遇・移籍</a>
        <a href="${BASE_DOMAIN}/requirements" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">募集要項・応募条件</a>
        <a href="${BASE_DOMAIN}/flow" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">面接・体験入店の流れ</a>
        <a href="${BASE_DOMAIN}/workstyle" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">自由出勤・働き方</a>
        <a href="${BASE_DOMAIN}/shops" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">お店選び・半年ルール</a>
        <a href="${BASE_DOMAIN}/dorm" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">個室寮・出稼ぎ</a>
        <a href="${BASE_DOMAIN}/safety" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">身バレ・安全対策</a>
        <a href="${BASE_DOMAIN}/faq" class="p-3 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">よくある質問一覧</a>
      </div>
      <div class="flex flex-wrap gap-2.5 text-xs font-bold mb-4">
        <a href="${BASE_DOMAIN}/basics" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">働く前の基礎知識総合ガイド</a>
        <a href="${BASE_DOMAIN}/types" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">タイプ別・働き方ガイド</a>
        <a href="${BASE_DOMAIN}/compare" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">他エリア・他業種との比較を見る</a>
        <a href="${BASE_DOMAIN}/interview" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">採用担当者・スタッフインタビュー</a>
        <a href="${BASE_DOMAIN}/quick-guide" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">キーワード別要点まとめ</a>
        <a href="${BASE_DOMAIN}/onayami-guide" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">働く前の不安・疑問ガイド</a>
        <a href="${BASE_DOMAIN}/blog" class="px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#EAE0D5] text-[#884353] underline">お仕事コラム一覧</a>
      </div>
      <div class="p-4 rounded-xl bg-[#FCFBF8] border border-[#EAE0D5]">
        <h3 class="font-bold text-sm text-[#3D3431] mb-2">最新・おすすめお仕事コラム</h3>
        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          ${['beginner', 'job', 'salary', 'workstyle', 'privacy', 'interview']
            .map((cat) => indexableSortedArticles.find((a) => a.category === cat))
            .filter(Boolean)
            .map((a) => `<li><a href="${BASE_DOMAIN}/blog/${encodeURIComponent(a.slug)}" class="text-[#884353] underline font-bold">${escapeHtml(a.title)}</a></li>`)
            .join('\n          ')}
        </ul>
      </div>
    </section>
  `;

  const rootSsrShell = buildSsrRootShell({
    heading: '信太山新地求人なら 信太山ガールズ♡',
    hideLeadInSsr: true,
    ssrBodyHtml: topPageBodyHtml
  });
  let updatedRootHtml = baseHtml.replace(/<div\s+id="root"><\/div>/i, rootSsrShell);
  const rootValidThrough = computeValidThroughDate(rootLastMod);
  updatedRootHtml = updatedRootHtml
    .replace(/"dateModified":\s*"[^"]+"/g, `"dateModified": "${rootLastMod}T00:00:00+09:00"`)
    .replace(/"validThrough":\s*"[^"]+"/g, `"validThrough": "${rootValidThrough}"`)
    .replace(/2026年11月22日（信太山ガールズ・公式直接募集）/g, `${rootLastMod.replace(/^(\d{4})-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}（信太山ガールズ・公式直接募集）`)
    .replace(/全76記事/g, `全${indexableSortedArticles.length}記事`)
    .replace(
      /<!--\s*BODY_NOSCRIPT_START\s*-->[\s\S]*?<!--\s*BODY_NOSCRIPT_END\s*-->/i,
      `<!-- BODY_NOSCRIPT_START -->\n    <noscript>\n      <p><a href="${BASE_DOMAIN}/">信太山新地 求人・バイト公式「信太山ガールズ」</a>｜ページ一覧は<a href="${BASE_DOMAIN}/sitemap.xml">サイトマップ</a>をご覧ください。</p>\n    </noscript>\n    <!-- BODY_NOSCRIPT_END -->`
    );
  if (BING_VERIFICATION_CODE) {
    updatedRootHtml = upsertMeta(updatedRootHtml, 'name', 'msvalidate.01', BING_VERIFICATION_CODE);
  }
  if (OFFICIAL_X_URL) {
    updatedRootHtml = updatedRootHtml.replace(
      /"sameAs":\s*\[\s*"https:\/\/lin\.ee\/Z70RRKH"\s*\]/g,
      `"sameAs": ${JSON.stringify(ORGANIZATION_SAME_AS)}`
    );
  }
  fs.writeFileSync(indexPath, updatedRootHtml, 'utf8');

  // Render all routes
  routes.forEach((meta) => {
    const html = buildRouteHtml(baseHtml, meta);
    writeRouteFiles(meta.route, html);
  });

  console.log(`[prerender] Successfully generated static HTML for ${routes.length} routes + 404.html + root SSR shell in dist/`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[prerender] Failed:', err);
    process.exit(1);
  });
