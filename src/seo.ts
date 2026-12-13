/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { IMAGE_DIMENSIONS } from './imageDimensions';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalUrl?: string;
  prevUrl?: string;
  nextUrl?: string;
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  markdownUrl?: string;
  robots?: string;
  jsonLd?: object | object[];
}

export const BASE_SITE_URL = 'https://osaka-shinodayamashinchi-recruit.com';
export const DEFAULT_OG_IMAGE = `${BASE_SITE_URL}/images/hero_woman_search_pc.jpg`;
const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

declare const __BUILD_DATE_ISO__: string | undefined;

const OFFICIAL_X_URL = ((import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_OFFICIAL_X_URL || '').trim();
const ORGANIZATION_SAME_AS = OFFICIAL_X_URL
  ? ['https://lin.ee/Z70RRKH', OFFICIAL_X_URL]
  : ['https://lin.ee/Z70RRKH'];

export function getIsoLastUpdated(fallback: string = '2026-12-08'): string {
  if (typeof __BUILD_DATE_ISO__ !== 'undefined' && __BUILD_DATE_ISO__) {
    return __BUILD_DATE_ISO__;
  }
  return fallback;
}

export function buildSchemaImageObject(imagePath?: string) {
  const clean = (imagePath || '').trim();
  const absUrl = clean
    ? (clean.startsWith('http://') || clean.startsWith('https://') ? clean : `${BASE_SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`)
    : DEFAULT_OG_IMAGE;
  const relPath = absUrl.startsWith(BASE_SITE_URL) ? absUrl.slice(BASE_SITE_URL.length) : absUrl;
  const dims = IMAGE_DIMENSIONS[relPath] || (absUrl === DEFAULT_OG_IMAGE ? { width: 1200, height: 675 } : undefined);
  return dims
    ? { '@type': 'ImageObject', url: absUrl, width: dims.width, height: dims.height }
    : { '@type': 'ImageObject', url: absUrl };
}

/**
 * Formats blog article titles to stay concise for Google SERP rendering while ensuring target area & female recruitment keywords exist in every title.
 */
export function formatBlogSeoTitle(articleTitle: string): string {
  const cleanTitle = (articleTitle || '').trim();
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

/**
 * Normalizes and trims meta description cleanly at sentence/phrase boundaries for optimal SERP snippet display.
 */
export function formatMetaDescription(rawDescription?: string, fallback: string = ''): string {
  const base = (rawDescription || fallback).replace(/\s+/g, ' ').trim();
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

/**
 * Dynamically updates document metadata for SEO and Generative AI (LLMO) crawlers
 */
export function updatePageSeo(config: SeoConfig) {
  if (typeof document === 'undefined') return;

  // 1. Document Title
  document.title = config.title;
  window.dispatchEvent(new CustomEvent('shino:seo-updated', { detail: { title: config.title } }));

  const setMeta = (attrName: string, attrVal: string, content: string) => {
    let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrVal);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  // 2. Standard Meta
  const robots = config.robots || DEFAULT_ROBOTS;
  setMeta('name', 'description', config.description);
  setMeta('name', 'robots', robots);

  // 3. OpenGraph Meta
  setMeta('property', 'og:title', config.title);
  setMeta('property', 'og:description', config.description);
  setMeta('property', 'og:type', config.ogType || 'website');
  setMeta('property', 'og:locale', 'ja_JP');
  setMeta('property', 'og:site_name', '信太山ガールズ｜信太山新地求人公式');

  const canonical = config.canonicalUrl || (window.location.origin + window.location.pathname);
  setMeta('property', 'og:url', canonical);

  const ogImage = config.ogImage
    ? (config.ogImage.startsWith('http') ? config.ogImage : `${BASE_SITE_URL}${config.ogImage}`)
    : DEFAULT_OG_IMAGE;
  const relOgImage = ogImage.startsWith(BASE_SITE_URL)
    ? ogImage.slice(BASE_SITE_URL.length)
    : ogImage;
  const ogImageType = ogImage.endsWith('.webp')
    ? 'image/webp'
    : ogImage.endsWith('.png')
      ? 'image/png'
      : 'image/jpeg';
  setMeta('property', 'og:image', ogImage);
  setMeta('property', 'og:image:secure_url', ogImage);
  setMeta('property', 'og:image:type', ogImageType);
  const resolvedDims = (config.ogImageWidth && config.ogImageHeight)
    ? { width: config.ogImageWidth, height: config.ogImageHeight }
    : IMAGE_DIMENSIONS[relOgImage] || (ogImage === DEFAULT_OG_IMAGE ? { width: 1200, height: 675 } : null);
  if (resolvedDims) {
    setMeta('property', 'og:image:width', String(resolvedDims.width));
    setMeta('property', 'og:image:height', String(resolvedDims.height));
  } else {
    document.querySelector('meta[property="og:image:width"]')?.remove();
    document.querySelector('meta[property="og:image:height"]')?.remove();
  }
  setMeta('property', 'og:image:alt', config.title);
  if (config.modifiedTime) {
    setMeta('property', 'og:updated_time', config.modifiedTime);
    if (config.ogType === 'article') {
      setMeta('property', 'article:modified_time', config.modifiedTime);
    }
  }
  if (config.publishedTime && config.ogType === 'article') {
    setMeta('property', 'article:published_time', config.publishedTime);
  }

  // 4. Twitter Cards
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:url', canonical);
  setMeta('name', 'twitter:title', config.title);
  setMeta('name', 'twitter:description', config.description);
  setMeta('name', 'twitter:image', ogImage);
  setMeta('name', 'twitter:image:alt', config.title);

  // 5. Canonical & Hreflang Links
  const isNoIndex = robots.includes('noindex');
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (isNoIndex && canonical === `${BASE_SITE_URL}${window.location.pathname}` && window.location.pathname !== '/admin') {
    if (canonicalLink) canonicalLink.remove();
  } else {
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);
  }

  const syncHreflang = (lang: string, href: string | null) => {
    let link = document.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
    if (!href) {
      if (link) link.remove();
      return;
    }
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', lang);
      document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  };

  if (isNoIndex) {
    syncHreflang('ja', null);
    syncHreflang('x-default', null);
  } else {
    syncHreflang('ja', canonical);
    syncHreflang('x-default', canonical);
  }

  // Sync rel="prev" and rel="next" pagination links
  const syncRelLink = (rel: 'prev' | 'next', href?: string) => {
    let el = document.querySelector(`link[rel="${rel}"]`);
    if (href) {
      const absHref = href.startsWith('http')
        ? href
        : `${BASE_SITE_URL}${href.startsWith('/') ? href : `/${href}`}`;
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', absHref);
    } else if (el) {
      el.remove();
    }
  };
  syncRelLink('prev', config.prevUrl);
  syncRelLink('next', config.nextUrl);

  // Sync rel="alternate" type="text/markdown" for AI retrieval agents
  let mdLink = document.querySelector('link[rel="alternate"][type="text/markdown"]');
  if (config.markdownUrl && !isNoIndex) {
    const absMd = config.markdownUrl.startsWith('http')
      ? config.markdownUrl
      : `${BASE_SITE_URL}${config.markdownUrl.startsWith('/') ? config.markdownUrl : `/${config.markdownUrl}`}`;
    if (!mdLink) {
      mdLink = document.createElement('link');
      mdLink.setAttribute('rel', 'alternate');
      mdLink.setAttribute('type', 'text/markdown');
      mdLink.setAttribute('title', 'Markdown Version');
      document.head.appendChild(mdLink);
    }
    mdLink.setAttribute('href', absMd);
  } else if (mdLink) {
    mdLink.remove();
  }

  // 6. Clean up stale route schemas during SPA navigation & inject updated JSON-LD
  const isHomeRoute = canonical === `${BASE_SITE_URL}/` || canonical === BASE_SITE_URL;
  const STALE_IDS = ['dynamic-page-seo-schema', 'prerender-breadcrumb-schema', 'prerender-entity-schema', 'subpage-base-schema'];
  if (!isHomeRoute || config.jsonLd) {
    STALE_IDS.push('root-structured-data');
  }
  for (const id of STALE_IDS) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  if (!isHomeRoute && !isNoIndex) {
    try {
      const baseScript = document.createElement('script');
      baseScript.id = 'subpage-base-schema';
      baseScript.type = 'application/ld+json';
      baseScript.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${BASE_SITE_URL}/#website`,
            url: `${BASE_SITE_URL}/`,
            name: '信太山ガールズ（信太山新地求人公式サイト）',
            inLanguage: 'ja-JP',
            publisher: { '@id': `${BASE_SITE_URL}/#organization` },
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${BASE_SITE_URL}/blog?q={search_term_string}`
              },
              'query-input': 'required name=search_term_string'
            }
          },
          {
            '@type': 'Organization',
            '@id': `${BASE_SITE_URL}/#organization`,
            name: '信太山ガールズ（信太山新地 旅館直営・女性直接採用窓口）',
            url: `${BASE_SITE_URL}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${BASE_SITE_URL}/favicon.png`
            },
            publishingPrinciples: `${BASE_SITE_URL}/policy`,
            correctionsPolicy: `${BASE_SITE_URL}/policy`,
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
      });
      document.head.appendChild(baseScript);
    } catch {
      // ignore base schema injection error
    }
  }

  if (config.jsonLd) {
    try {
      const script = document.createElement('script');
      script.id = 'dynamic-page-seo-schema';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(config.jsonLd);
      document.head.appendChild(script);
    } catch (e) {
      console.warn('Failed to inject JSON-LD', e);
    }
  }
}
