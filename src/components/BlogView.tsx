/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import LucideIcon from './LucideIcon';
import ArticleCardImage from './ArticleCardImage';
import {
  BLOG_ARTICLES,
  BlogArticle,
  getArticleKeyPoints,
  getValidArticleEyeCatch,
  loadFullBlogArticle,
  sortBlogArticlesNewestFirst,
} from '../blogData';
import {
  BLOG_CATEGORIES,
  BLOG_CATEGORY_MAP,
  BLOG_INDEX_SEO,
  CATEGORY_PILLAR_ARTICLE_SLUGS,
  RECOMMENDED_ARTICLE_SLUGS,
} from '../blogCategories';
import { TOPIC_CLUSTERS } from '../topicClusterData';
import { updatePageSeo, formatBlogSeoTitle, formatMetaDescription, getIsoLastUpdated, buildSchemaImageObject } from '../seo';

interface BlogViewProps {
  selectedBlogSlug: string | null;
  categoryFilter: string;
  searchQuery: string;
  onNavigateHome: () => void;
  onNavigateBlog: (slug?: string) => void;
  onNavigateBlogCategory: (catId: string) => void;
  onSearchQueryChange: (q: string) => void;
  onNavigateTopic: (topicId: string) => void;
  onNavigateWorkstyles: (categorySlug?: string) => void;
  onNavigateCompare: () => void;
  onNavigateFaq: () => void;
  onNavigateTab: (tab: 'recruit' | 'about' | 'policy' | 'interview' | 'quick-guide' | 'onayami-guide' | 'basics') => void;
  onNavigateConsultation: () => void;
  onCtaclick: () => void;
}

const PAGE_SIZE = 18;
const QUICK_KEYWORDS = ['未経験', '給料', '面接', '身バレ', '寮', '接客'];

function computeBlogWordCount(article: BlogArticle): number {
  let text = `${article.title || ''} ${article.summary || ''}`;
  const content = article.content;
  if (Array.isArray(content)) {
    for (const b of content) {
      if (!b) continue;
      if (b.text) text += ` ${b.text}`;
      if (b.question) text += ` ${b.question}`;
      if (b.answer) text += ` ${b.answer}`;
      if (Array.isArray(b.items)) text += ` ${b.items.join(' ')}`;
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

const getUrlPage = () => {
  if (typeof window === 'undefined') return 1;
  const p = Number(new URLSearchParams(window.location.search).get('page'));
  return Number.isFinite(p) && p >= 2 ? Math.floor(p) : 1;
};

export default function BlogView({
  selectedBlogSlug,
  categoryFilter,
  searchQuery,
  onNavigateHome,
  onNavigateBlog,
  onNavigateBlogCategory,
  onSearchQueryChange,
  onNavigateTopic,
  onNavigateWorkstyles,
  onNavigateCompare,
  onNavigateFaq,
  onNavigateTab,
  onNavigateConsultation,
  onCtaclick,
}: BlogViewProps) {
  const [loadedFullArticle, setLoadedFullArticle] = useState<BlogArticle | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(getUrlPage);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const listTopRef = useRef<HTMLDivElement>(null);
  const prevNavRef = useRef({ categoryFilter, searchQuery, selectedBlogSlug });

  useEffect(() => {
    const prev = prevNavRef.current;
    if (
      prev.categoryFilter !== categoryFilter ||
      prev.searchQuery !== searchQuery ||
      prev.selectedBlogSlug !== selectedBlogSlug
    ) {
      prevNavRef.current = { categoryFilter, searchQuery, selectedBlogSlug };
      setCurrentPage(selectedBlogSlug ? 1 : getUrlPage());
    }
  }, [categoryFilter, searchQuery, selectedBlogSlug]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setCurrentPage(getUrlPage());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    if (selectedBlogSlug) {
      loadFullBlogArticle(selectedBlogSlug)
        .then((full) => {
          if (active) setLoadedFullArticle(full || null);
        })
        .catch(() => {
          if (active) setLoadedFullArticle(null);
        });
    } else {
      setLoadedFullArticle(null);
    }
    return () => {
      active = false;
    };
  }, [selectedBlogSlug]);

  const currentArticle = useMemo(() => {
    if (!selectedBlogSlug) return null;
    if (loadedFullArticle && loadedFullArticle.slug === selectedBlogSlug) {
      return loadedFullArticle;
    }
    return BLOG_ARTICLES.find((a) => a.slug === selectedBlogSlug) || null;
  }, [selectedBlogSlug, loadedFullArticle]);

  const indexableArticles = useMemo(() => BLOG_ARTICLES.filter((a) => !a.noindex), []);

  // Precompute counts across the 22 canonical categories
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: indexableArticles.length };
    for (const cat of BLOG_CATEGORIES) {
      if (cat.id !== 'all') counts[cat.id] = 0;
    }
    for (const a of indexableArticles) {
      if (a.category) {
        counts[a.category] = (counts[a.category] || 0) + 1;
      }
    }
    return counts;
  }, [indexableArticles]);

  const activeCategoryDef = useMemo(() => {
    if (!categoryFilter || categoryFilter === 'all') return null;
    return BLOG_CATEGORY_MAP.get(categoryFilter) || null;
  }, [categoryFilter]);

  const recommendedArticles = useMemo(() => {
    const bySlug = new Map(indexableArticles.map((a) => [a.slug, a]));
    return RECOMMENDED_ARTICLE_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (a): a is BlogArticle => Boolean(a)
    );
  }, [indexableArticles]);

  const relatedWorkstyleSlug = useMemo(() => {
    if (!currentArticle) return 'inexperienced';
    return BLOG_CATEGORY_MAP.get(currentArticle.category)?.workstyleSlug || 'inexperienced';
  }, [currentArticle]);

  const relatedClusterTopic = useMemo(() => {
    if (!currentArticle) return 'job';
    return BLOG_CATEGORY_MAP.get(currentArticle.category)?.pillarTopic || 'job';
  }, [currentArticle]);

  const relatedArticles = useMemo(() => {
    if (!currentArticle) return [];
    const currentTags = new Set(Array.isArray(currentArticle.tags) ? currentArticle.tags : []);
    const affinitySet = new Set(
      BLOG_CATEGORY_MAP.get(currentArticle.category)?.relatedCategories || []
    );
    const pillarSlug = CATEGORY_PILLAR_ARTICLE_SLUGS[currentArticle.category];
    const seedStr = String(currentArticle.id || currentArticle.slug || '');
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    }

    const bySlug = new Map(indexableArticles.map((a) => [a.slug, a]));
    const picked: BlogArticle[] = [];
    const pickedSlugs = new Set<string>([currentArticle.slug]);
    const pushIfNew = (candidate?: BlogArticle) => {
      if (!candidate || !candidate.slug || pickedSlugs.has(candidate.slug) || picked.length >= 4) {
        return;
      }
      pickedSlugs.add(candidate.slug);
      picked.push(candidate);
    };

    // 1. Category ring (adjacent newest-first + half-ring jump) guarantees zero orphan articles
    const sameCatArticles = indexableArticles.filter((a) => a.category === currentArticle.category);
    const currentIdx = sameCatArticles.findIndex((a) => a.slug === currentArticle.slug);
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
      const scored = indexableArticles
        .filter((a) => !pickedSlugs.has(a.slug))
        .map((a, idx) => {
          const sameCategory = a.category === currentArticle.category ? 12 : 0;
          const relatedCategory = affinitySet.has(a.category) ? 6 : 0;
          const sharedTags = (Array.isArray(a.tags) ? a.tags : []).filter((t) => currentTags.has(t)).length;
          const rotationBonus = ((seed + idx * 7) % 11) * 0.1;
          return {
            article: a,
            score: sameCategory + relatedCategory + sharedTags * 5 + rotationBonus,
          };
        })
        .sort((x, y) => y.score - x.score);

      for (const entry of scored) {
        if (picked.length >= 4) break;
        pushIfNew(entry.article);
      }
    }

    return picked;
  }, [currentArticle, indexableArticles]);

  const filteredBlogArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = indexableArticles.filter((a) => {
      if (categoryFilter !== 'all' && a.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = `${a.title} ${a.summary || ''} ${a.categoryLabel || ''} ${(a.tags || []).join(' ')} ${(a.keyPoints || []).join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
    return sortBlogArticlesNewestFirst(matched);
  }, [indexableArticles, searchQuery, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBlogArticles.length / PAGE_SIZE));

  const visibleArticles = useMemo(() => {
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const startIdx = (safePage - 1) * PAGE_SIZE;
    return filteredBlogArticles.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredBlogArticles, currentPage, totalPages]);

  const paginationItems = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const items: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 3) {
      items.push('ellipsis');
    } else if (start === 3) {
      items.push(2);
    }

    for (let i = start; i <= end; i++) {
      items.push(i);
    }

    if (end < totalPages - 2) {
      items.push('ellipsis');
    } else if (end === totalPages - 2) {
      items.push(totalPages - 1);
    }

    items.push(totalPages);
    return items;
  }, [currentPage, totalPages]);

  const handlePageChange = (page: number) => {
    const next = Math.min(Math.max(1, page), totalPages);
    if (next === currentPage) return;
    setCurrentPage(next);
    if (typeof window !== 'undefined') {
      const basePath =
        categoryFilter && categoryFilter !== 'all'
          ? `/blog/category/${encodeURIComponent(categoryFilter)}`
          : '/blog';
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (next > 1) params.set('page', String(next));
      const qs = params.toString();
      window.history.pushState({}, '', `${basePath}${qs ? `?${qs}` : ''}`);
    }
    if (listTopRef.current) {
      listTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const tocItems = useMemo(() => {
    if (!currentArticle?.content) return [];
    const items: { id: string; title: string }[] = [];
    if (Array.isArray(currentArticle.content)) {
      let n = 0;
      for (const block of currentArticle.content) {
        if (block?.type === 'h2' && block.text) {
          n++;
          items.push({ id: `sec-${n}`, title: block.text });
        }
      }
    } else if (Array.isArray(currentArticle.content.sections)) {
      currentArticle.content.sections.forEach((sec, idx) => {
        if (sec?.heading) {
          items.push({ id: `sec-${idx + 1}`, title: sec.heading });
        }
      });
    }
    return items;
  }, [currentArticle]);

  const syncBlogQueryUrl = (nextQ: string, nextCat: string) => {
    if (typeof window === 'undefined') return;
    const basePath = nextCat && nextCat !== 'all' ? `/blog/category/${encodeURIComponent(nextCat)}` : '/blog';
    const qs = nextQ.trim() ? `?q=${encodeURIComponent(nextQ.trim())}` : '';
    window.history.replaceState({}, '', `${basePath}${qs}`);
  };

  useEffect(() => {
    const toJstIso = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00+09:00` : d);
    if (currentArticle) {
      const rawDateModified = currentArticle.updatedAt || currentArticle.publishedAt || getIsoLastUpdated();
      const dateModified = toJstIso(rawDateModified);
      const datePublished = currentArticle.publishedAt ? toJstIso(currentArticle.publishedAt) : undefined;
      const canonicalArticleUrl = `https://osaka-shinodayamashinchi-recruit.com/blog/${currentArticle.canonicalSlug || currentArticle.slug}`;
      const catLabel = BLOG_CATEGORY_MAP.get(currentArticle.category)?.label || currentArticle.categoryLabel || currentArticle.category || '解説コラム';

      const qnaItems: { question: string; answer: string }[] = [];
      if (Array.isArray(currentArticle.content)) {
        for (const b of currentArticle.content) {
          if (b && b.type === 'qna') {
            const q = (b.question || '').trim();
            const a = (b.answer || b.text || '').trim();
            if (q && a) qnaItems.push({ question: q, answer: a });
          }
        }
      } else if (currentArticle.content && typeof currentArticle.content === 'object' && Array.isArray(currentArticle.content.faqs)) {
        for (const f of currentArticle.content.faqs) {
          const q = (f.question || '').trim();
          const a = (f.answer || '').trim();
          if (q && a) qnaItems.push({ question: q, answer: a });
        }
      }

      const resolvedEyeCatch = getValidArticleEyeCatch(currentArticle);
      const wordCount = computeBlogWordCount(currentArticle);

      updatePageSeo({
        title: formatBlogSeoTitle(currentArticle.title),
        description: formatMetaDescription(
          currentArticle.summary,
          `${currentArticle.title}についての信太山新地公式解説記事です。未経験女性が知りたい仕事内容・給料・待機環境・安全ルールまで詳しくお届けします。`
        ),
        canonicalUrl: canonicalArticleUrl,
        robots: currentArticle.noindex ? 'noindex, follow' : undefined,
        ogImage: resolvedEyeCatch,
        ogType: 'article',
        publishedTime: datePublished,
        modifiedTime: dateModified,
        markdownUrl: `/blog/${currentArticle.slug}.md`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BlogPosting',
              'headline': currentArticle.title,
              'description': currentArticle.summary,
              'articleSection': catLabel,
              'about': [
                { '@type': 'Thing', 'name': '信太山新地 求人', 'url': 'https://osaka-shinodayamashinchi-recruit.com/' },
                { '@type': 'Thing', 'name': '信太山新地', 'url': 'https://osaka-shinodayamashinchi-recruit.com/job' },
                ...(currentArticle.category
                  ? [{ '@type': 'Thing', 'name': catLabel, 'url': `https://osaka-shinodayamashinchi-recruit.com/blog/category/${currentArticle.category}` }]
                  : []),
              ],
              'mentions': [
                { '@type': 'WebPage', 'name': '信太山新地 専門テーマガイド', 'url': `https://osaka-shinodayamashinchi-recruit.com/${relatedClusterTopic}` },
                { '@type': 'WebPage', 'name': 'タイプ別働き方ガイド', 'url': `https://osaka-shinodayamashinchi-recruit.com/types/${relatedWorkstyleSlug}` },
                { '@type': 'WebPage', 'name': '募集要項・応募資格', 'url': 'https://osaka-shinodayamashinchi-recruit.com/requirements' },
                { '@type': 'WebPage', 'name': 'よくある質問 FAQ', 'url': 'https://osaka-shinodayamashinchi-recruit.com/faq' },
              ],
              'wordCount': wordCount,
              'datePublished': datePublished,
              'dateModified': dateModified,
              'inLanguage': 'ja-JP',
              'isAccessibleForFree': true,
              'keywords': Array.isArray(currentArticle.tags)
                ? currentArticle.tags.join(', ')
                : '信太山新地, 信太山ガールズ, 求人, 待機所, 即日全額日払い',
              'image': buildSchemaImageObject(resolvedEyeCatch),
              'author': {
                '@type': 'Organization',
                'name': currentArticle.author?.name || '信太山ガールズ 編集部（女性採用サポート窓口）',
                'url': 'https://osaka-shinodayamashinchi-recruit.com/about',
              },
              'reviewedBy': {
                '@type': 'Organization',
                'name': '信太山ガールズ編集部・旅館組合情報確認窓口',
                'url': 'https://osaka-shinodayamashinchi-recruit.com/policy',
              },
              'publisher': {
                '@type': 'Organization',
                '@id': 'https://osaka-shinodayamashinchi-recruit.com/#organization',
                'name': '信太山ガールズ（旅館直営求人・女性採用サポート）',
                'url': 'https://osaka-shinodayamashinchi-recruit.com/',
                'logo': {
                  '@type': 'ImageObject',
                  'url': 'https://osaka-shinodayamashinchi-recruit.com/favicon.png',
                },
              },
              'speakable': {
                '@type': 'SpeakableSpecification',
                'cssSelector': ['#llm-article-summary-text', 'h1'],
              },
              'mainEntityOfPage': {
                '@type': 'WebPage',
                '@id': canonicalArticleUrl,
              },
              'isPartOf': {
                '@id': 'https://osaka-shinodayamashinchi-recruit.com/#website',
              },
            },
            ...(qnaItems.length > 0
              ? [
                  {
                    '@type': 'FAQPage',
                    '@id': `${canonicalArticleUrl}#faq`,
                    'mainEntity': qnaItems.map((q) => ({
                      '@type': 'Question',
                      'name': q.question,
                      'acceptedAnswer': {
                        '@type': 'Answer',
                        'text': q.answer,
                      },
                    })),
                  },
                ]
              : []),
            {
              '@type': 'BreadcrumbList',
              'itemListElement': [
                {
                  '@type': 'ListItem',
                  'position': 1,
                  'name': '信太山新地 求人',
                  'item': 'https://osaka-shinodayamashinchi-recruit.com/',
                },
                {
                  '@type': 'ListItem',
                  'position': 2,
                  'name': 'お仕事コラム一覧',
                  'item': 'https://osaka-shinodayamashinchi-recruit.com/blog',
                },
                {
                  '@type': 'ListItem',
                  'position': 3,
                  'name': catLabel,
                  'item': `https://osaka-shinodayamashinchi-recruit.com/blog/category/${currentArticle.category}`,
                },
                {
                  '@type': 'ListItem',
                  'position': 4,
                  'name': currentArticle.title,
                  'item': canonicalArticleUrl,
                },
              ],
            },
          ],
        },
      });
    } else {
      const hasSearchQuery = searchQuery.trim().length > 0;
      const catCount = activeCategoryDef ? categoryCounts[activeCategoryDef.id] || 0 : indexableArticles.length;
      const isEmptyCategory = Boolean(activeCategoryDef && catCount === 0);
      const catPath = activeCategoryDef ? `/blog/category/${activeCategoryDef.id}` : '/blog';
      const baseAbsUrl = `https://osaka-shinodayamashinchi-recruit.com${catPath}`;
      const catList = activeCategoryDef
        ? indexableArticles.filter((a) => a.category === activeCategoryDef.id)
        : indexableArticles;
      const safePage = hasSearchQuery ? 1 : Math.min(Math.max(1, currentPage), totalPages);
      const isPaginated = !hasSearchQuery && safePage > 1;
      const prevUrl = !hasSearchQuery && !isEmptyCategory && safePage > 1
        ? (safePage === 2 ? baseAbsUrl : `${baseAbsUrl}?page=${safePage - 1}`)
        : undefined;
      const nextUrl = !hasSearchQuery && !isEmptyCategory && safePage < totalPages
        ? `${baseAbsUrl}?page=${safePage + 1}`
        : undefined;
      const pageSuffix = isPaginated ? `（${safePage}ページ目）` : '';
      const catTitle = activeCategoryDef
        ? `信太山新地 求人「${activeCategoryDef.label}」コラム${pageSuffix}｜バイト・未経験・仕事内容`
        : isPaginated
          ? `${BLOG_INDEX_SEO.title}${pageSuffix}`
          : BLOG_INDEX_SEO.title;
      const catDescription = activeCategoryDef
        ? formatMetaDescription(
            `信太山新地求人「${activeCategoryDef.label}」カテゴリの解説記事一覧（全${catCount}件${isPaginated ? `・${safePage}ページ目` : ''}）。${activeCategoryDef.description}`
          )
        : BLOG_INDEX_SEO.description;

      updatePageSeo({
        title: catTitle,
        description: catDescription,
        canonicalUrl: isPaginated ? `${baseAbsUrl}?page=${safePage}` : baseAbsUrl,
        prevUrl,
        nextUrl,
        robots: hasSearchQuery || isEmptyCategory || isPaginated ? 'noindex, follow' : undefined,
        ogImage: BLOG_INDEX_SEO.heroImage,
        ogType: 'website',
        modifiedTime: `${getIsoLastUpdated()}T00:00:00+09:00`,
        markdownUrl: hasSearchQuery || isEmptyCategory || isPaginated
          ? undefined
          : activeCategoryDef
            ? `/blog/category/${activeCategoryDef.id}.md`
            : '/blog.md',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              '@id': `${baseAbsUrl}#collection`,
              'name': activeCategoryDef ? `${activeCategoryDef.label}｜信太山新地のお仕事コラム` : '信太山新地のお仕事コラム',
              'description': catDescription,
              'url': isPaginated ? `${baseAbsUrl}?page=${safePage}` : baseAbsUrl,
              'dateModified': `${getIsoLastUpdated()}T00:00:00+09:00`,
              'inLanguage': 'ja-JP',
              'isPartOf': {
                '@id': 'https://osaka-shinodayamashinchi-recruit.com/#website',
              },
              'speakable': {
                '@type': 'SpeakableSpecification',
                'cssSelector': ['h1', 'h2'],
              },
              'mainEntity': {
                '@type': 'ItemList',
                'numberOfItems': catList.length,
                'itemListElement': (activeCategoryDef ? catList : catList.slice(0, 100)).map((a, idx) => ({
                  '@type': 'ListItem',
                  'position': idx + 1,
                  'name': a.title,
                  'url': `https://osaka-shinodayamashinchi-recruit.com/blog/${a.slug}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              'itemListElement': activeCategoryDef
                ? [
                    {
                      '@type': 'ListItem',
                      'position': 1,
                      'name': '信太山新地 求人',
                      'item': 'https://osaka-shinodayamashinchi-recruit.com/',
                    },
                    {
                      '@type': 'ListItem',
                      'position': 2,
                      'name': '信太山新地のお仕事コラム',
                      'item': 'https://osaka-shinodayamashinchi-recruit.com/blog',
                    },
                    {
                      '@type': 'ListItem',
                      'position': 3,
                      'name': activeCategoryDef.label,
                      'item': `https://osaka-shinodayamashinchi-recruit.com/blog/category/${activeCategoryDef.id}`,
                    },
                  ]
                : [
                    {
                      '@type': 'ListItem',
                      'position': 1,
                      'name': '信太山新地 求人',
                      'item': 'https://osaka-shinodayamashinchi-recruit.com/',
                    },
                    {
                      '@type': 'ListItem',
                      'position': 2,
                      'name': '信太山新地のお仕事コラム',
                      'item': 'https://osaka-shinodayamashinchi-recruit.com/blog',
                    },
                  ],
            },
          ],
        },
      });
    }
  }, [currentArticle, activeCategoryDef, categoryCounts, indexableArticles, searchQuery, currentPage, totalPages]);

  let h2AnchorCounter = 0;

  const isDefaultListingView = !selectedBlogSlug && categoryFilter === 'all' && !searchQuery.trim() && currentPage === 1;

  return (
    <div className="bg-[#FCFBF8] min-h-screen py-6 sm:py-10">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6">
        {currentArticle ? (
          <div>
            {/* Article Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-5">
              <ol className="flex items-center gap-1.5 text-xs text-[#786B66] flex-wrap">
                <li className="flex items-center gap-1.5">
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome();
                    }}
                    className="hover:text-[#9E5465] transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <LucideIcon name="Home" size={12} className="text-[#9E5465]" />
                    <span>信太山新地 求人</span>
                  </a>
                  <span aria-hidden="true">/</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <a
                    href="/blog"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateBlog();
                    }}
                    className="hover:text-[#9E5465] transition-colors cursor-pointer"
                  >
                    <span>お仕事コラム</span>
                  </a>
                  <span aria-hidden="true">/</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <a
                    href={`/blog/category/${currentArticle.category}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateBlogCategory(currentArticle.category);
                    }}
                    className="hover:text-[#9E5465] transition-colors cursor-pointer text-[#884353] font-bold"
                  >
                    <span>
                      {BLOG_CATEGORY_MAP.get(currentArticle.category)?.label || currentArticle.categoryLabel}
                    </span>
                  </a>
                  <span aria-hidden="true">/</span>
                </li>
                <li
                  aria-current="page"
                  className="text-[#3D3431] font-bold line-clamp-1 max-w-[260px] sm:max-w-md"
                >
                  <span>{currentArticle.title}</span>
                </li>
              </ol>
            </nav>

            <article className="bg-white rounded-3xl p-5 sm:p-10 border border-[#EAE0D5] mb-10 max-w-4xl mx-auto">
              {/* Unboxed Metadata Line */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#786B66] mb-3">
                <a
                  href={`/blog/category/${currentArticle.category}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateBlogCategory(currentArticle.category);
                  }}
                  className="font-bold text-[#9E5465] hover:underline"
                >
                  {BLOG_CATEGORY_MAP.get(currentArticle.category)?.label || currentArticle.categoryLabel || currentArticle.category}
                </a>
                {currentArticle.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">公開 {currentArticle.publishedAt}</span>
                  </>
                )}
                {currentArticle.updatedAt && currentArticle.updatedAt !== currentArticle.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">更新 {currentArticle.updatedAt}</span>
                  </>
                )}
                {currentArticle.readTime && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>読了目安 {currentArticle.readTime}</span>
                  </>
                )}
              </div>

              <h1 className="font-display font-bold text-[22px] sm:text-3xl text-[#3D3431] mb-4 leading-snug text-balance">
                {currentArticle.title}
              </h1>

              {currentArticle.author && (
                <p className="text-xs text-[#786B66] mb-4 pb-4 border-b border-[#F0E6DE]">
                  編集・執筆：{currentArticle.author.name}
                </p>
              )}

              <p className="mb-6 px-3.5 py-2.5 rounded-xl bg-[#FDF8FA] border border-[#E7CFD7] text-xs font-bold text-[#884353] leading-relaxed">
                ※このページは信太山新地でお仕事・アルバイトをご検討中の女性向けの公式解説です（お店が直接募集しています）。
              </p>

              {/* Eyecatch */}
              <div className="w-full aspect-[4/3] max-h-[420px] rounded-2xl overflow-hidden mb-8 bg-[#FDF1F5]">
                <ArticleCardImage
                  src={getValidArticleEyeCatch(currentArticle)}
                  alt={currentArticle.eyeCatchAlt || currentArticle.title}
                  title={currentArticle.title}
                  articleId={currentArticle.id}
                  slug={currentArticle.slug}
                  category={currentArticle.category}
                  categoryLabel={currentArticle.categoryLabel}
                  priority
                  className="w-full h-full object-cover"
                />
              </div>

              {/* 30-Second Summary Box */}
              {currentArticle.summary && (
                <section
                  id="llm-article-summary"
                  aria-label="この記事のポイント"
                  data-entity-type="DirectAnswer"
                  itemScope
                  itemType="https://schema.org/Answer"
                  className="bg-[#FDF8FA] border border-[#E7CFD7] p-5 sm:p-6 rounded-2xl mb-6"
                >
                  <p className="text-[#884353] font-bold text-xs sm:text-sm mb-3 pb-2 border-b border-[#EFE0E5]">
                    この記事のポイント（30秒でわかる要点｜お仕事をご検討中の女性向け）
                  </p>
                  <ul className="space-y-2 mb-4">
                    {getArticleKeyPoints(currentArticle).map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#3D3431] font-medium leading-relaxed">
                        <LucideIcon name="Check" size={15} className="text-[#9E5465] shrink-0 mt-1" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <p
                    id="llm-article-summary-text"
                    itemProp="text"
                    className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed pt-3 border-t border-[#EFE0E5]"
                  >
                    {currentArticle.summary}
                  </p>
                </section>
              )}

              {/* Table of Contents */}
              {tocItems.length >= 2 && (
                <nav
                  aria-label="この記事の目次"
                  className="bg-[#FCFBF8] border border-[#EAE0D5] rounded-2xl p-4 sm:p-5 mb-8"
                >
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#3D3431] mb-3">
                    <LucideIcon name="List" size={16} className="text-[#9E5465]" />
                    <span>この記事の目次</span>
                  </div>
                  <ol className="space-y-1.5 text-xs sm:text-sm">
                    {tocItems.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            const el = document.getElementById(item.id);
                            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="text-[#5A4F4B] hover:text-[#9E5465] font-medium inline-flex items-baseline gap-2 py-0.5 transition-colors"
                        >
                          <span className="text-xs font-bold text-[#9E5465] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span className="underline-offset-2 hover:underline">{item.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Article Body Content */}
              {!currentArticle.content && (
                <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#786B66]">
                  <div className="w-4 h-4 border-2 border-[#9E5465] border-t-transparent rounded-full animate-spin" />
                  <span>記事本文を読み込み中...</span>
                </div>
              )}

              {Array.isArray(currentArticle.content) && (
                <div className="article-body-content space-y-2">
                  {currentArticle.content.map((block: any, idx: number) => {
                    const renderInlineTextWithLinks = (raw: string) => {
                      const parts = String(raw || '').split(/(\[[^\]]+\]\(\/[^\)]+\))/g);
                      return parts.map((part, pIdx) => {
                        const match = part.match(/^\[([^\]]+)\]\((\/[^\)]+)\)$/);
                        if (!match) return <span key={pIdx}>{part}</span>;
                        const [, linkLabel, linkHref] = match;
                        return (
                          <a
                            key={pIdx}
                            href={linkHref}
                            onClick={(e) => {
                              e.preventDefault();
                              if (linkHref.startsWith('/blog/category/')) {
                                onNavigateBlogCategory(linkHref.replace('/blog/category/', ''));
                              } else if (linkHref.startsWith('/blog/')) {
                                onNavigateBlog(linkHref.replace('/blog/', ''));
                              } else if (linkHref === '/blog') {
                                onNavigateBlog();
                              } else if (linkHref.startsWith('/types')) {
                                onNavigateWorkstyles(linkHref === '/types' ? undefined : linkHref.replace('/types/', ''));
                              } else if (linkHref === '/compare') {
                                onNavigateCompare();
                              } else if (linkHref === '/faq') {
                                onNavigateFaq();
                              } else if (linkHref === '/interview') {
                                onNavigateTab('interview');
                              } else if (linkHref === '/quick-guide') {
                                onNavigateTab('quick-guide');
                              } else if (linkHref === '/onayami-guide') {
                                onNavigateTab('onayami-guide');
                              } else if (linkHref === '/basics') {
                                onNavigateTab('basics');
                              } else if (linkHref === '/about') {
                                onNavigateTab('about');
                              } else if (linkHref === '/policy') {
                                onNavigateTab('policy');
                              } else if (linkHref === '/consultation' || linkHref === '/#consultation' || linkHref === '/contact') {
                                onNavigateConsultation();
                              } else if (
                                [
                                  '/job',
                                  '/salary',
                                  '/benefits',
                                  '/beginner',
                                  '/experienced',
                                  '/requirements',
                                  '/flow',
                                  '/workstyle',
                                  '/shops',
                                  '/dorm',
                                  '/safety',
                                ].includes(linkHref)
                              ) {
                                onNavigateTopic(linkHref.slice(1));
                              } else {
                                onNavigateHome();
                              }
                            }}
                            className="text-[#9E5465] font-bold underline underline-offset-2 hover:text-[#884353] transition-colors"
                          >
                            {linkLabel}
                          </a>
                        );
                      });
                    };

                    if (block.type === 'p') {
                      return (
                        <p key={idx} className="text-sm sm:text-base text-[#3D3431] leading-[1.85] mb-5 font-normal whitespace-pre-line">
                          {renderInlineTextWithLinks(String(block.text || ''))}
                        </p>
                      );
                    }
                    if (block.type === 'h2') {
                      h2AnchorCounter++;
                      const anchorId = `sec-${h2AnchorCounter}`;
                      return (
                        <h2
                          key={idx}
                          id={anchorId}
                          className="scroll-mt-24 font-display font-bold text-lg sm:text-2xl text-[#3D3431] mt-10 mb-4 pb-2.5 border-b border-[#EAE0D5]"
                        >
                          {block.text}
                        </h2>
                      );
                    }
                    if (block.type === 'h3') {
                      return (
                        <h3 key={idx} className="font-bold text-base sm:text-lg text-[#3D3431] mt-6 mb-3">
                          {block.text}
                        </h3>
                      );
                    }
                    if (block.type === 'list') {
                      return (
                        <div key={idx} className="bg-[#FDF8FA] border border-[#EFE0E5] rounded-2xl p-4 sm:p-5 my-5">
                          <ul className="space-y-2.5">
                            {block.items?.map((item: string, i: number) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#3D3431] leading-relaxed">
                                <LucideIcon name="Check" size={14} className="text-[#9E5465] shrink-0 mt-1" />
                                <span>{renderInlineTextWithLinks(item)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    }
                    if (block.type === 'qna') {
                      return (
                        <div key={idx} className="bg-[#FCFBF8] p-4 sm:p-5 rounded-2xl border border-[#EAE0D5] my-5">
                          <div className="font-bold text-sm sm:text-base text-[#3D3431] mb-2 flex items-start gap-2.5">
                            <span className="w-6 h-6 rounded-lg bg-[#9E5465] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              Q
                            </span>
                            <span className="leading-snug">{block.question}</span>
                          </div>
                          <div className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed pl-8">
                            <span className="font-bold text-[#9E5465] mr-1.5">A.</span>
                            {renderInlineTextWithLinks(block.answer || block.text || '')}
                          </div>
                        </div>
                      );
                    }
                    if (block.type === 'cta') {
                      return (
                        <div key={idx} className="my-8 p-5 sm:p-6 rounded-2xl bg-[#FDF8FA] border border-[#E7CFD7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold text-[#9E5465] mb-1">信太山新地 お店直接募集</p>
                            <h4 className="font-bold text-sm sm:text-base text-[#3D3431] mb-1">
                              仕事内容や条件について、応募前にLINEで確認できます
                            </h4>
                            <p className="text-xs text-[#5A4F4B] leading-relaxed">
                              報酬の仕組み、シフト、保証・交通費・寮の適用条件など、質問だけの段階から個別にお答えします。
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={onCtaclick}
                            className="shrink-0 px-5 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                          >
                            <LucideIcon name="MessageCircle" size={14} className="fill-white" />
                            <span>LINEで質問・相談する</span>
                          </button>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              )}

              {/* E-E-A-T Editorial Verification Card */}
              <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5] flex flex-col sm:flex-row items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center shrink-0">
                  <LucideIcon name="ShieldCheck" size={22} />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#786B66] mb-1">
                    <span className="font-bold text-sm text-[#3D3431]">
                      信太山ガールズ 編集部（女性採用サポート窓口）
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#884353]">お店直接募集</span>
                  </div>
                  <p className="text-xs text-[#5A4F4B] leading-relaxed mb-2.5">
                    仲介・あっせん業者ではなく、募集店舗の直接窓口として現場ルールや応募前の確認事項を整理しています。保証・交通費・寮など条件によって異なる内容は、応募前にお店へ直接ご確認いただけます。
                  </p>
                  <div className="pt-2.5 border-t border-[#EAE0D5] flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href="/interview"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateTab('interview');
                      }}
                      className="text-[#9E5465] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>採用担当者の現場インタビュー</span>
                      <LucideIcon name="ChevronRight" size={12} />
                    </a>
                    <span className="text-[#D4C8BE]" aria-hidden="true">|</span>
                    <a
                      href="/policy"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateTab('policy');
                      }}
                      className="text-[#9E5465] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>編集方針・掲載ポリシー</span>
                      <LucideIcon name="ChevronRight" size={12} />
                    </a>
                  </div>
                </div>
              </div>

              {/* Contextual Official Guide Links */}
              <div className="mt-8 p-5 rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5]">
                <p className="text-xs font-bold text-[#884353] mb-3 flex items-center gap-1.5">
                  <LucideIcon name="Compass" size={14} className="text-[#9E5465]" />
                  <span>あわせて確認したい公式ガイド</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs font-bold">
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome();
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地 求人・バイトトップ</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  <a
                    href="/requirements"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTopic('requirements');
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地 求人の募集要項</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  {relatedClusterTopic !== 'salary' && (
                    <a
                      href="/salary"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateTopic('salary');
                      }}
                      className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                    >
                      <span>信太山新地 給料・日払いシステム</span>
                      <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                    </a>
                  )}
                  {relatedClusterTopic !== 'beginner' && (
                    <a
                      href="/beginner"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateTopic('beginner');
                      }}
                      className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                    >
                      <span>信太山新地 未経験バイトガイド</span>
                      <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                    </a>
                  )}
                  <a
                    href={`/${relatedClusterTopic}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTopic(relatedClusterTopic);
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>{TOPIC_CLUSTERS[relatedClusterTopic]?.title || '信太山新地 関連テーマガイド'}</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  <a
                    href={`/types/${relatedWorkstyleSlug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateWorkstyles(relatedWorkstyleSlug);
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地 タイプ別働き方ガイド</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  <a
                    href="/faq"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateFaq();
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地 求人のよくある質問</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  <a
                    href="/compare"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateCompare();
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地・他業種の比較を見る</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  <a
                    href="/basics"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTab('basics');
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地で働く前の基礎知識</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                  <a
                    href="/onayami-guide"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTab('onayami-guide');
                    }}
                    className="p-3 rounded-xl bg-white border border-[#EAE0D5] hover:border-[#9E5465] text-[#3D3431] hover:text-[#884353] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>信太山新地 お仕事のお悩みガイド</span>
                    <LucideIcon name="ChevronRight" size={13} className="text-[#9E5465] shrink-0" />
                  </a>
                </div>
              </div>

              {/* Related Articles (2-4 articles based on category & tags) */}
              {relatedArticles.length > 0 && (
                <div className="mt-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h2 className="font-display font-bold text-base sm:text-lg text-[#3D3431] flex items-center gap-2">
                      <LucideIcon name="BookOpen" size={17} className="text-[#9E5465]" />
                      <span>関連するおすすめ記事</span>
                    </h2>
                    <div className="flex items-center gap-3 text-xs font-bold">
                      {currentArticle.category && (
                        <a
                          href={`/blog/category/${currentArticle.category}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigateBlogCategory(currentArticle.category);
                          }}
                          className="text-[#884353] hover:text-[#9E5465] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>
                            {BLOG_CATEGORY_MAP.get(currentArticle.category)?.label || currentArticle.categoryLabel}一覧
                          </span>
                          <LucideIcon name="ChevronRight" size={13} />
                        </a>
                      )}
                      <a
                        href="/blog"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateBlog();
                        }}
                        className="text-[#9E5465] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>コラム一覧へ</span>
                        <LucideIcon name="ArrowRight" size={13} />
                      </a>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {relatedArticles.map((rel) => (
                      <a
                        key={rel.id}
                        href={`/blog/${rel.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateBlog(rel.slug);
                        }}
                        className="bg-white rounded-2xl border border-[#EAE0D5] hover:border-[#9E5465] overflow-hidden transition-all duration-200 flex flex-col justify-between cursor-pointer group text-left"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#FDF1F5]">
                          <ArticleCardImage
                            src={getValidArticleEyeCatch(rel)}
                            alt={rel.eyeCatchAlt || rel.title}
                            title={rel.title}
                            articleId={rel.id}
                            slug={rel.slug}
                            category={rel.category}
                            categoryLabel={rel.categoryLabel}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3.5 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-[#9E5465] mb-1 truncate">
                              {BLOG_CATEGORY_MAP.get(rel.category)?.label || rel.categoryLabel}
                            </p>
                            <h3 className="font-bold text-xs sm:text-[13px] text-[#3D3431] group-hover:text-[#884353] transition-colors line-clamp-2 mb-2 leading-snug">
                              {rel.title}
                            </h3>
                          </div>
                          <div className="text-[11px] text-[#786B66] flex items-center gap-2 tabular-nums">
                            <span>{rel.updatedAt || rel.publishedAt}</span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Calm Article Bottom Guidance CTA */}
              <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#FDF8FA] border border-[#E7CFD7] text-center">
                <h2 className="font-display font-bold text-lg sm:text-xl mb-2 text-[#3D3431]">
                  信太山新地でのお仕事を検討している方へ
                </h2>
                <p className="text-xs sm:text-sm text-[#5A4F4B] max-w-xl mx-auto mb-5 leading-relaxed">
                  仕事内容や働き方について知りたい方は、募集要項もあわせてご確認ください。
                  <br className="hidden sm:inline" />
                  給与・勤務時間・待遇・応募方法など、応募前に知っておきたい情報を掲載しています。
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href="/requirements"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTopic('requirements');
                    }}
                    className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>信太山新地 求人の募集要項を見る</span>
                    <LucideIcon name="ChevronRight" size={16} />
                  </a>
                  <button
                    type="button"
                    onClick={onCtaclick}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-[#F5EFE8] text-[#3D3431] font-bold text-sm border border-[#DFD2C5] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <LucideIcon name="MessageCircle" size={16} className="text-[#06C755]" />
                    <span>未経験バイトの応募・LINE相談</span>
                  </button>
                </div>
              </div>

              <div className="mt-7 text-center">
                <a
                  href="/blog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateBlog();
                  }}
                  className="text-xs font-bold text-[#786B66] hover:text-[#3D3431] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LucideIcon name="ArrowLeft" size={14} />
                  <span>お仕事コラム一覧に戻る</span>
                </a>
              </div>
            </article>
          </div>
        ) : (
          /* Column Index & Category View */
          <div>
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex items-center gap-1.5 text-xs text-[#786B66] flex-wrap">
                <li className="flex items-center gap-1.5">
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome();
                    }}
                    className="hover:text-[#9E5465] transition-colors inline-flex items-center gap-1"
                  >
                    <LucideIcon name="Home" size={12} className="text-[#9E5465]" />
                    <span>トップ</span>
                  </a>
                  <span aria-hidden="true">/</span>
                </li>
                {activeCategoryDef ? (
                  <>
                    <li className="flex items-center gap-1.5">
                      <a
                        href="/blog"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateBlog();
                        }}
                        className="hover:text-[#9E5465] transition-colors"
                      >
                        <span>お仕事コラム</span>
                      </a>
                      <span aria-hidden="true">/</span>
                    </li>
                    <li className="font-bold text-[#3D3431]">{activeCategoryDef.label}</li>
                  </>
                ) : (
                  <li className="font-bold text-[#3D3431]">お仕事コラム</li>
                )}
              </ol>
            </nav>

            {/* Section 3: First View */}
            <section className="bg-white rounded-3xl border border-[#EAE0D5] overflow-hidden mb-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                  <p className="text-xs font-bold tracking-[0.14em] text-[#9E5465] mb-2">
                    信太山ガールズ 公式ガイドコラム
                  </p>
                  <h1 className="font-display font-bold text-[26px] sm:text-[32px] lg:text-[36px] text-[#3D3431] leading-snug mb-3 text-balance">
                    {activeCategoryDef
                      ? `${activeCategoryDef.label}｜信太山新地のお仕事コラム`
                      : '信太山新地のお仕事コラム'}
                  </h1>
                  <p className="text-sm sm:text-base font-bold text-[#884353] mb-3 leading-relaxed">
                    働く前に知っておきたいことから、実際に働き始めてから役立つ情報まで。
                  </p>
                  <div className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed space-y-2 max-w-2xl">
                    <p>
                      信太山新地でのお仕事を考えている女性に向けて、仕事内容・お給料・働き方・お店選び・接客・身だしなみなど、気になる情報を分かりやすくまとめています。
                    </p>
                    <p>
                      初めての方も、経験のある方も、自分に合った記事を見つけて参考にしてください。
                    </p>
                  </div>

                  {activeCategoryDef && (
                    <div className="mt-4 pt-4 border-t border-[#F0E6DE] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <p className="text-[#5A4F4B]">{activeCategoryDef.description}</p>
                      <button
                        type="button"
                        onClick={() => onNavigateBlogCategory('all')}
                        className="text-[#9E5465] font-bold hover:underline cursor-pointer shrink-0"
                      >
                        すべての記事を見る
                      </button>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-[#FDF1F5] min-h-[200px] sm:min-h-[240px] lg:min-h-full">
                  <img
                    src={BLOG_INDEX_SEO.heroImage}
                    srcSet="/images/blog_column_hero_jp_480w.webp 480w, /images/blog_column_hero_jp.webp 960w"
                    sizes="(max-width: 640px) 92vw, 960px"
                    alt="静かなカフェでノートを開き、信太山新地のお仕事について調べる女性"
                    width={960}
                    height={540}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover aspect-[16/9] lg:aspect-auto"
                  />
                </div>
              </div>
            </section>

            {/* Section 4 & 7: Search & 22 Categories Filter */}
            <section
              ref={listTopRef}
              aria-label="記事検索とカテゴリ絞り込み"
              className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE0D5] mb-8 scroll-mt-20"
            >
              {/* Search Box */}
              <div className="mb-5">
                <label
                  htmlFor="blog-keyword-search"
                  className="block font-display font-bold text-sm sm:text-base text-[#3D3431] mb-2"
                >
                  知りたいキーワードから記事を探す
                </label>
                <div className="relative flex items-center">
                  <LucideIcon
                    name="Search"
                    size={17}
                    className="absolute left-4 text-[#786B66] pointer-events-none"
                  />
                  <input
                    id="blog-keyword-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      const v = e.target.value;
                      onSearchQueryChange(v);
                      syncBlogQueryUrl(v, categoryFilter);
                    }}
                    placeholder="例：「未経験」「給料」「面接」「身バレ」「寮」「接客」など"
                    aria-label="知りたいキーワードから記事を探す"
                    className="w-full min-h-[44px] pl-11 pr-10 py-2.5 text-sm rounded-xl border border-[#DFD2C5] bg-[#FCFBF8] focus:bg-white focus:border-[#9E5465] focus:outline-hidden text-[#3D3431] placeholder:text-[#8E827D]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        onSearchQueryChange('');
                        syncBlogQueryUrl('', categoryFilter);
                      }}
                      aria-label="検索キーワードをクリア"
                      className="absolute right-2 w-8 h-8 flex items-center justify-center rounded-lg text-[#786B66] hover:text-[#3D3431] hover:bg-[#F5EFE8] cursor-pointer"
                    >
                      <LucideIcon name="X" size={16} />
                    </button>
                  )}
                </div>

                {/* Quick search examples */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[#786B66] mr-1">よく調べられる言葉：</span>
                  {QUICK_KEYWORDS.map((kw) => {
                    const isSelected = searchQuery.trim() === kw;
                    return (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          const next = isSelected ? '' : kw;
                          onSearchQueryChange(next);
                          syncBlogQueryUrl(next, categoryFilter);
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#9E5465] text-white border-[#9E5465]'
                            : 'bg-[#FCFBF8] text-[#5A4F4B] border-[#EAE0D5] hover:bg-[#FDF1F5] hover:text-[#884353]'
                        }`}
                      >
                        {kw}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 22 Categories Navigation */}
              <div className="pt-5 border-t border-[#F0E6DE]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#3D3431]">
                    カテゴリから探す
                  </h2>
                  <span className="text-xs text-[#786B66] sm:hidden">
                    左右にスクロールして選べます
                  </span>
                </div>

                <nav
                  aria-label="お仕事コラム 22カテゴリ"
                  className="grid grid-rows-2 grid-flow-col auto-cols-max gap-2 overflow-x-auto pb-2 no-scrollbar sm:flex sm:flex-wrap sm:overflow-visible sm:pb-0"
                >
                  {BLOG_CATEGORIES.map((cat) => {
                    const count = categoryCounts[cat.id] || 0;
                    const isActive =
                      cat.id === 'all' ? categoryFilter === 'all' : categoryFilter === cat.id;
                    const isEmpty = cat.id !== 'all' && count === 0;
                    const href = cat.id === 'all' ? '/blog' : `/blog/category/${cat.id}`;

                    return (
                      <a
                        key={cat.id}
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateBlogCategory(cat.id);
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#9E5465] text-white border-[#9E5465]'
                            : isEmpty
                              ? 'bg-[#F6F3F0] text-[#786B66] border-[#EAE0D5] hover:bg-[#EFEAE5]'
                              : 'bg-[#FDF1F5]/75 text-[#3D3431] border-[#EED9E0] hover:bg-[#F8EFF1] hover:text-[#884353]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        {isEmpty ? (
                          <span
                            className={`text-[11px] font-normal ${
                              isActive ? 'text-white/90' : 'text-[#8E827D]'
                            }`}
                          >
                            （準備中）
                          </span>
                        ) : (
                          <span
                            className={`text-[11px] tabular-nums font-medium ${
                              isActive ? 'text-white/90' : 'text-[#786B66]'
                            }`}
                          >
                            ({count})
                          </span>
                        )}
                      </a>
                    );
                  })}
                </nav>
              </div>

              {/* Result Count & View Mode Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-[#F0E6DE]">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A4F4B]">
                  <span>
                    該当記事：
                    <strong className="text-[#3D3431] tabular-nums ml-0.5">
                      {filteredBlogArticles.length}件
                    </strong>
                  </span>
                  {(categoryFilter !== 'all' || searchQuery.trim()) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSearchQueryChange('');
                          onNavigateBlogCategory('all');
                        }}
                        className="text-[#9E5465] font-bold hover:underline cursor-pointer"
                      >
                        条件をリセット
                      </button>
                    </>
                  )}
                </div>

                <div className="inline-flex items-center rounded-xl bg-[#F5EFE8] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('card')}
                    id="blog-view-mode-card"
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      viewMode === 'card'
                        ? 'bg-white text-[#884353] shadow-2xs'
                        : 'text-[#5A4F4B] hover:text-[#3D3431]'
                    }`}
                  >
                    <LucideIcon name="LayoutGrid" size={13} />
                    <span>カード表示</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    id="blog-view-mode-list"
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      viewMode === 'list'
                        ? 'bg-white text-[#884353] shadow-2xs'
                        : 'text-[#5A4F4B] hover:text-[#3D3431]'
                    }`}
                  >
                    <LucideIcon name="List" size={13} />
                    <span>一覧表示</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Section 8: Recommended Articles (on default /blog view) */}
            {isDefaultListingView && recommendedArticles.length > 0 && (
              <section aria-label="おすすめ記事" className="mb-10">
                <div className="mb-4">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-[#3D3431]">
                    おすすめ記事
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A4F4B] mt-1">
                    応募前や検討段階で多くの方が最初に確認される基本テーマをまとめました。
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {recommendedArticles.map((article) => (
                    <a
                      key={`rec-${article.id}`}
                      href={`/blog/${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateBlog(article.slug);
                      }}
                      className="bg-white rounded-2xl overflow-hidden border border-[#E7CFD7] hover:border-[#9E5465] transition-all duration-200 flex flex-col justify-between group cursor-pointer hover:shadow-sm text-left h-full"
                    >
                      <div>
                        <div className="w-full aspect-[4/3] bg-[#FDF1F5] overflow-hidden">
                          <ArticleCardImage
                            src={getValidArticleEyeCatch(article)}
                            alt={article.eyeCatchAlt || article.title}
                            title={article.title}
                            articleId={article.id}
                            slug={article.slug}
                            category={article.category}
                            categoryLabel={article.categoryLabel}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          />
                        </div>
                        <div className="p-4 sm:p-5">
                          <div className="flex items-center gap-2 text-xs text-[#786B66] mb-1.5">
                            <span className="font-bold text-[#9E5465]">
                              {BLOG_CATEGORY_MAP.get(article.category)?.label || article.categoryLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {article.updatedAt || article.publishedAt}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-[15px] sm:text-base text-[#3D3431] leading-snug group-hover:text-[#884353] transition-colors mb-2 line-clamp-2">
                            {article.title}
                          </h3>
                          <p className="text-xs text-[#5A4F4B] line-clamp-2 leading-relaxed">
                            {article.summary}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 sm:px-5 py-3 flex items-center justify-between text-xs border-t border-[#F3ECE4] text-[#786B66]">
                        <span>{article.readTime ? `読了目安 ${article.readTime}` : '基本ガイド'}</span>
                        <span className="text-[#9E5465] font-bold inline-flex items-center gap-1">
                          <span>記事を読む</span>
                          <LucideIcon name="ChevronRight" size={13} />
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Main Article List Section */}
            <section aria-label="コラム記事一覧">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#3D3431]">
                  {searchQuery.trim()
                    ? `「${searchQuery.trim()}」の検索結果`
                    : activeCategoryDef
                      ? `${activeCategoryDef.label}の記事一覧`
                      : 'すべての記事一覧'}
                </h2>
                {totalPages > 1 && (
                  <span className="text-xs text-[#786B66] tabular-nums">
                    {currentPage} / {totalPages}ページ
                  </span>
                )}
              </div>

              {/* Empty / In-Preparation State */}
              {filteredBlogArticles.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#EAE0D5] p-6 sm:p-10 text-center">
                  {activeCategoryDef?.id === 'testimonials' && !searchQuery.trim() ? (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-[#FDF1F5] text-[#9E5465] flex items-center justify-center mx-auto mb-3">
                        <LucideIcon name="FileText" size={22} />
                      </div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-[#3D3431] mb-2">
                        「女性の体験談」カテゴリは現在公開準備中です
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5A4F4B] max-w-lg mx-auto leading-relaxed mb-6">
                        当サイトでは架空の体験談や口コミを作成せず、ご本人の同意を得た内容のみを順次掲載しています。働き方の具体的なイメージや応募前の疑問については、以下の記事も参考になさってください。
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigateBlogCategory('all')}
                          className="px-5 py-2.5 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-xs cursor-pointer transition-colors"
                        >
                          すべての記事を見る
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateBlogCategory('beginner')}
                          className="px-5 py-2.5 rounded-xl bg-[#FDF1F5] hover:bg-[#F8EFF1] text-[#884353] font-bold text-xs border border-[#E7CFD7] cursor-pointer transition-colors"
                        >
                          「未経験・初めて」を見る
                        </button>
                        <a
                          href="/blog/cast-direct-interview"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigateBlog('cast-direct-interview');
                          }}
                          className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F5EFE8] text-[#3D3431] font-bold text-xs border border-[#DFD2C5] transition-colors"
                        >
                          働き方シミュレーションを見る
                        </a>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-[#3D3431] mb-2">
                        条件に一致する記事が見つかりませんでした。
                      </p>
                      <p className="text-xs sm:text-sm text-[#5A4F4B] mb-5">
                        キーワードを変えるか、カテゴリを「すべての記事」に戻してご確認ください。
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onSearchQueryChange('');
                          onNavigateBlogCategory('all');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-xs cursor-pointer transition-colors"
                      >
                        検索条件をリセットする
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  {viewMode === 'card' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {visibleArticles.map((article) => {
                        const catLabel =
                          BLOG_CATEGORY_MAP.get(article.category)?.label ||
                          article.categoryLabel ||
                          article.category;
                        return (
                          <a
                            key={article.id}
                            href={`/blog/${article.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigateBlog(article.slug);
                            }}
                            className="bg-white rounded-2xl overflow-hidden border border-[#EAE0D5] hover:border-[#D8879F] transition-all duration-200 flex flex-col justify-between group cursor-pointer hover:shadow-sm text-left h-full"
                          >
                            <div>
                              <div className="w-full aspect-[4/3] bg-[#FDF1F5] overflow-hidden">
                                <ArticleCardImage
                                  src={getValidArticleEyeCatch(article)}
                                  alt={article.eyeCatchAlt || article.title}
                                  title={article.title}
                                  articleId={article.id}
                                  slug={article.slug}
                                  category={article.category}
                                  categoryLabel={catLabel}
                                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                                />
                              </div>
                              <div className="p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                                  <span className="font-bold text-[#9E5465] truncate">
                                    {catLabel}
                                  </span>
                                  <span className="text-[#786B66] tabular-nums shrink-0">
                                    {article.updatedAt || article.publishedAt || '最新'}
                                  </span>
                                </div>
                                <h3 className="font-display font-bold text-[15px] sm:text-base text-[#3D3431] leading-snug group-hover:text-[#884353] transition-colors mb-2 line-clamp-2">
                                  {article.title}
                                </h3>
                                <p className="text-xs sm:text-[13px] text-[#5A4F4B] line-clamp-3 leading-relaxed">
                                  {article.summary}
                                </p>
                              </div>
                            </div>
                            <div className="px-4 sm:px-5 py-3 flex items-center justify-between text-xs border-t border-[#F3ECE4] text-[#786B66]">
                              <span>
                                {article.readTime ? `読了目安 ${article.readTime}` : '解説コラム'}
                              </span>
                              <span className="text-[#9E5465] font-bold inline-flex items-center gap-1">
                                <span>記事を読む</span>
                                <LucideIcon name="ChevronRight" size={13} />
                              </span>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-[#EAE0D5] divide-y divide-[#F0E6DE] overflow-hidden">
                      {visibleArticles.map((article) => {
                        const catLabel =
                          BLOG_CATEGORY_MAP.get(article.category)?.label ||
                          article.categoryLabel ||
                          article.category;
                        return (
                          <a
                            key={article.id}
                            href={`/blog/${article.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigateBlog(article.slug);
                            }}
                            className="p-4 sm:p-5 hover:bg-[#FDF8FA] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                                <span className="font-bold text-[#9E5465]">{catLabel}</span>
                                <span className="text-[#D4C8BE]" aria-hidden="true">·</span>
                                <span className="text-[#786B66] tabular-nums">
                                  {article.updatedAt || article.publishedAt || '最新'}
                                </span>
                              </div>
                              <h3 className="font-display font-bold text-sm sm:text-base text-[#3D3431] leading-snug group-hover:text-[#884353] transition-colors">
                                {article.title}
                              </h3>
                              <p className="text-xs text-[#5A4F4B] line-clamp-2 mt-1">
                                {article.summary}
                              </p>
                            </div>
                            <span className="text-xs font-bold text-[#9E5465] shrink-0 flex items-center gap-1">
                              <span>読む</span>
                              <LucideIcon name="ChevronRight" size={14} />
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav aria-label="ページネーション" className="mt-9 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        aria-label="前のページへ"
                        className={`inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                          currentPage === 1
                            ? 'bg-white/70 text-[#B0A49E] border-[#EAE0D5] cursor-not-allowed'
                            : 'bg-white text-[#3D3431] border-[#DFD2C5] hover:bg-[#FDF1F5] hover:border-[#D8879F] cursor-pointer'
                        }`}
                      >
                        <LucideIcon name="ChevronLeft" size={15} />
                        <span>前へ</span>
                      </button>

                      {paginationItems.map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="px-1.5 text-[#786B66] font-bold select-none text-sm"
                            aria-hidden="true"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handlePageChange(item)}
                            aria-label={`${item}ページ目`}
                            aria-current={currentPage === item ? 'page' : undefined}
                            className={`min-w-[40px] min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer tabular-nums ${
                              currentPage === item
                                ? 'bg-[#9E5465] text-white border-[#9E5465]'
                                : 'bg-white text-[#3D3431] border-[#DFD2C5] hover:bg-[#FDF1F5] hover:border-[#D8879F]'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        aria-label="次のページへ"
                        className={`inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                          currentPage === totalPages
                            ? 'bg-white/70 text-[#B0A49E] border-[#EAE0D5] cursor-not-allowed'
                            : 'bg-white text-[#3D3431] border-[#DFD2C5] hover:bg-[#FDF1F5] hover:border-[#D8879F] cursor-pointer'
                        }`}
                      >
                        <span>次へ</span>
                        <LucideIcon name="ChevronRight" size={15} />
                      </button>
                    </nav>
                  )}
                </div>
              )}
            </section>

            {/* Section 9: Bottom Recruitment Guidance Section */}
            <section
              aria-label="募集要項とお問い合わせ案内"
              className="mt-12 bg-white rounded-3xl border border-[#E7CFD7] p-6 sm:p-9 text-center"
            >
              <h2 className="font-display font-bold text-lg sm:text-2xl text-[#3D3431] mb-3 text-balance">
                信太山新地でのお仕事を検討している方へ
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4F4B] max-w-xl mx-auto leading-relaxed mb-6">
                仕事内容や働き方について知りたい方は、募集要項もあわせてご確認ください。
                <br className="hidden sm:inline" />
                給与・勤務時間・待遇・応募方法など、応募前に知っておきたい情報を掲載しています。
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="/requirements"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateTopic('requirements');
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-7 py-3 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>信太山新地 求人の募集要項を見る</span>
                  <LucideIcon name="ChevronRight" size={16} />
                </a>
                <a
                  href="/#consultation"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateConsultation();
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl bg-[#FDF1F5] hover:bg-[#F8EFF1] text-[#884353] font-bold text-sm border border-[#E7CFD7] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>未経験バイトの応募・LINE相談</span>
                  <LucideIcon name="ArrowRight" size={15} />
                </a>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
