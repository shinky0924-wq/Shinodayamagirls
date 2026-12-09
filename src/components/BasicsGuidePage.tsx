/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import LucideIcon from './LucideIcon';
import { LINE_OFFICIAL_URL } from '../data';
import {
  BASICS_CHAPTERS,
  BASICS_CONFIRM_TABLE,
  BASICS_DIRECT_ANSWER,
  BASICS_PAGE_META,
} from '../basicsGuideData';
import { STORE_FACT_DB } from '../storeFacts';
import { updatePageSeo, getIsoLastUpdated, buildSchemaImageObject } from '../seo';
import { trackGuideNavigation } from '../analytics';

interface BasicsGuidePageProps {
  onNavigateHome: () => void;
  onNavigatePath: (path: string) => void;
  onCtaclick: () => void;
}

export default function BasicsGuidePage({
  onNavigateHome,
  onNavigatePath,
  onCtaclick,
}: BasicsGuidePageProps) {
  useEffect(() => {
    const isoUpdated = getIsoLastUpdated(STORE_FACT_DB.lastReviewedAt);
    updatePageSeo({
      title: BASICS_PAGE_META.seoTitle,
      description: BASICS_PAGE_META.metaDescription,
      canonicalUrl: BASICS_PAGE_META.canonicalUrl,
      ogImage: BASICS_PAGE_META.heroImage,
      ogType: 'article',
      modifiedTime: `${isoUpdated}T00:00:00+09:00`,
      markdownUrl: '/basics.md',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            '@id': `${BASICS_PAGE_META.canonicalUrl}#article`,
            headline: BASICS_PAGE_META.pageTitle,
            description: BASICS_PAGE_META.metaDescription,
            url: BASICS_PAGE_META.canonicalUrl,
            dateModified: `${isoUpdated}T00:00:00+09:00`,
            inLanguage: 'ja-JP',
            image: buildSchemaImageObject(BASICS_PAGE_META.heroImage),
            author: {
              '@type': 'Organization',
              name: '信太山ガールズ（信太山新地 お店直接公式採用窓口）',
              url: 'https://osaka-shinodayamashinchi-recruit.com/',
            },
            publisher: {
              '@id': 'https://osaka-shinodayamashinchi-recruit.com/#organization',
            },
            isPartOf: {
              '@id': 'https://osaka-shinodayamashinchi-recruit.com/#website',
            },
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['h1', '#llm-direct-answer-text', 'h2'],
            },
          },
          {
            '@type': 'FAQPage',
            '@id': `${BASICS_PAGE_META.canonicalUrl}#faq`,
            mainEntity: BASICS_CHAPTERS.map((ch) => ({
              '@type': 'Question',
              name: ch.heading,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `${ch.directAnswer} ${ch.bodyParagraphs.join(' ')}`,
              },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: '信太山新地 求人',
                item: 'https://osaka-shinodayamashinchi-recruit.com/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: '働く前に知っておきたい基礎知識',
                item: BASICS_PAGE_META.canonicalUrl,
              },
            ],
          },
        ],
      },
    });
  }, []);

  const handleLinkClick = (path: string) => {
    trackGuideNavigation(path, 'basics_guide');
    onNavigatePath(path);
  };

  return (
    <div className="bg-[#FCFBF8] min-h-screen py-8 sm:py-12">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 space-y-8 sm:space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-[#786B66]">
          <ol className="flex items-center gap-1.5 flex-wrap">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                className="hover:text-[#884353] inline-flex items-center gap-1 transition-colors"
              >
                <LucideIcon name="Home" size={12} className="text-[#9E5465]" />
                <span>信太山新地 求人</span>
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#3D3431] font-bold">信太山新地で働く前に知っておきたい基礎知識</li>
          </ol>
        </nav>

        {/* Hero Overview Card */}
        <section className="bg-white rounded-3xl border border-[#EAE0D5] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#786B66] mb-3">
                <span className="font-bold text-[#884353] tracking-[0.14em] uppercase">
                  BASICS PILLAR GUIDE
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">情報確認日：{STORE_FACT_DB.lastReviewedAt}</span>
                <span aria-hidden="true">·</span>
                <span>お店直接募集</span>
              </div>

              <h1 className="font-display font-bold text-[22px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
                信太山新地で働く前に知っておきたい基礎知識
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#884353] mb-4 leading-relaxed">
                仕事内容・お給料・働き方・身バレ対策・お店選びまで、応募前に確認しておきたい全体像を1ページに整理しました。
              </p>

              <p
                id="llm-direct-answer-text"
                className="ai-direct-answer text-xs sm:text-sm text-[#5A4F4B] leading-[1.85] bg-[#FDF8FA] border border-[#E7CFD7] rounded-2xl p-4 sm:p-5 mb-5"
              >
                {BASICS_DIRECT_ANSWER}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={LINE_OFFICIAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta-position="basics_hero"
                  id="basics-hero-line-cta"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs sm:text-sm shadow-[0_4px_14px_rgba(6,199,85,0.22)] transition-colors"
                >
                  <LucideIcon name="MessageCircle" size={16} className="fill-white" />
                  <span>応募前の疑問をLINEで確認する</span>
                </a>
                <a
                  href="/requirements"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('/requirements');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FCFBF8] hover:bg-[#F5EFE8] text-[#3D3431] border border-[#DFD2C5] font-bold text-xs sm:text-sm transition-colors"
                >
                  <LucideIcon name="ClipboardList" size={15} className="text-[#9E5465]" />
                  <span>募集要項一覧を見る</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FDF1F5] min-h-[220px]">
              <picture>
                <source
                  media="(max-width: 640px)"
                  srcSet="/images/basics_guide_hero_640w.webp"
                />
                <source
                  media="(max-width: 1024px)"
                  srcSet="/images/basics_guide_hero_960w.webp"
                />
                <img
                  src="/images/basics_guide_hero.webp"
                  alt={BASICS_PAGE_META.heroImageAlt}
                  width={1200}
                  height={675}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="w-full h-full object-cover aspect-[16/9] lg:aspect-auto"
                />
              </picture>
            </div>
          </div>
        </section>

        {/* Jump Table of Contents */}
        <section aria-label="基礎知識の目次" className="bg-white rounded-3xl border border-[#EAE0D5] p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#3D3431]">
              このページでわかる8つの基礎知識
            </h2>
            <span className="text-xs text-[#786B66]">
              気になる章をクリックして移動できます
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {BASICS_CHAPTERS.map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="p-3.5 rounded-xl bg-[#FCFBF8] hover:bg-[#F8EFF1] border border-[#EAE0D5] hover:border-[#9E5465]/40 transition-colors text-left"
              >
                <span className="text-[11px] font-bold text-[#9E5465] tabular-nums block mb-0.5">
                  {ch.number}｜{ch.label}
                </span>
                <span className="text-xs font-bold text-[#3D3431] line-clamp-2 leading-snug">
                  {ch.heading}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* 8 Comprehensive Chapters */}
        <div className="space-y-6">
          {BASICS_CHAPTERS.map((ch) => (
            <section
              key={ch.id}
              id={ch.id}
              className="scroll-mt-24 bg-white rounded-3xl border border-[#EAE0D5] p-6 sm:p-8"
            >
              <div className="mb-4">
                <p className="text-xs font-bold text-[#9E5465] tabular-nums mb-1">
                  CHAPTER {ch.number}｜{ch.label}
                </p>
                <h2 className="font-display font-bold text-lg sm:text-2xl text-[#3D3431] leading-snug text-balance">
                  {ch.heading}
                </h2>
              </div>

              <p className="text-xs sm:text-sm font-bold text-[#884353] bg-[#FDF8FA] border border-[#EFE0E5] rounded-2xl p-4 mb-4 leading-relaxed">
                {ch.directAnswer}
              </p>

              <div className="space-y-3 text-xs sm:text-sm text-[#3D3431] leading-[1.85] mb-5">
                {ch.bodyParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="bg-[#FCFBF8] border border-[#EAE0D5] rounded-2xl p-4 mb-5">
                <p className="text-xs font-bold text-[#3D3431] mb-2">確認しておくべき基準</p>
                <ul className="space-y-1.5">
                  {ch.checkpoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#5A4F4B] leading-relaxed">
                      <LucideIcon name="Check" size={14} className="text-[#9E5465] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                {ch.links.map((lnk) => (
                  <a
                    key={lnk.path}
                    href={lnk.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(lnk.path);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8EFF1] hover:bg-[#EFE0E5] text-[#884353] text-xs font-bold transition-colors"
                  >
                    <span>{lnk.label}</span>
                    <LucideIcon name="ChevronRight" size={13} />
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Verified Store Facts vs Pre-Interview Check Table */}
        <section className="bg-white rounded-3xl border border-[#EAE0D5] p-6 sm:p-8">
          <div className="mb-5">
            <p className="text-xs font-bold tracking-[0.14em] text-[#9E5465] uppercase mb-1">
              TRANSPARENCY CHECK
            </p>
            <h2 className="font-display font-bold text-lg sm:text-2xl text-[#3D3431] leading-snug mb-2">
              サイトで確認できる条件と、応募前・面接時に確認する項目
            </h2>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
              信太山ガールズでは確定している条件と、時期・ご希望シフトによって個別調整が必要な事項を明確に切り分けています。
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EAE0D5]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F5EFE8] text-[#3D3431] border-b border-[#EAE0D5]">
                  <th scope="col" className="py-3 px-4 text-left font-bold w-[22%]">項目</th>
                  <th scope="col" className="py-3 px-4 text-left font-bold w-[42%]">店舗として公開している基準</th>
                  <th scope="col" className="py-3 px-4 text-left font-bold w-[36%]">面接・LINEで個別確認する事項</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE0D5] bg-white">
                {BASICS_CONFIRM_TABLE.map((row) => (
                  <tr key={row.topic} className="hover:bg-[#FCFBF8]">
                    <th scope="row" className="py-3.5 px-4 text-left font-bold text-[#3D3431] align-top">
                      {row.topic}
                    </th>
                    <td className="py-3.5 px-4 text-[#3D3431] leading-relaxed align-top">
                      {row.confirmedFact}
                    </td>
                    <td className="py-3.5 px-4 text-[#5A4F4B] leading-relaxed align-top">
                      {row.preInterviewCheck}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[#786B66] mt-4">
            情報確認日：<span className="tabular-nums font-bold text-[#3D3431]">{STORE_FACT_DB.lastReviewedAt}</span>
            {' · '}次回点検予定：<span className="tabular-nums font-bold text-[#3D3431]">{STORE_FACT_DB.nextReviewDue}</span>
            {' · '}確認担当：{STORE_FACT_DB.maintainerRole}
          </p>
        </section>

        {/* Bottom Consultation CTA */}
        <section className="bg-[#F5EFE8] rounded-3xl border border-[#EAE0D5] p-6 sm:p-9 text-center">
          <p className="text-xs font-bold tracking-[0.14em] text-[#9E5465] uppercase mb-2">
            DIRECT CONSULTATION
          </p>
          <h2 className="font-display font-bold text-lg sm:text-2xl text-[#3D3431] mb-3 text-balance">
            条件を理解したうえで、気になる点をLINEでご相談ください
          </h2>
          <p className="text-xs sm:text-sm text-[#5A4F4B] max-w-xl mx-auto leading-relaxed mb-6">
            応募を決めていなくても問題ありません。「時給保証の適用条件」「希望日時の寮の空き」「見学だけ希望」など、女性スタッフがお答えします。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={LINE_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-cta-position="basics_bottom"
              id="basics-bottom-line-cta"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-[0_4px_14px_rgba(6,199,85,0.22)]"
            >
              <LucideIcon name="MessageCircle" size={16} className="fill-white" />
              <span>LINEで質問・見学を相談する</span>
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/blog');
              }}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-[#FCFBF8] text-[#3D3431] border border-[#DFD2C5] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LucideIcon name="BookOpen" size={15} className="text-[#9E5465]" />
              <span>お仕事コラム一覧を見る</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
