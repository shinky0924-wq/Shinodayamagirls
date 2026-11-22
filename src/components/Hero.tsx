/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';
import { SiteContent, getEffectiveLastUpdated } from '../siteContent';
import type { BlogArticle } from '../blogData';

interface HeroProps {
  content: SiteContent['hero'];
  lastUpdated?: string;
  onCtaclick: () => void;
  onScrollToRequirements?: () => void;
  onBlogClick?: () => void;
  articles?: BlogArticle[];
  onArticleClick?: (slug: string) => void;
}

export default function Hero({
  content,
  lastUpdated,
  onCtaclick,
  onScrollToRequirements,
}: HeroProps) {
  const effectiveUpdated = getEffectiveLastUpdated(lastUpdated);

  const keyMetricCards = [
    { label: '報酬基準', value: '15分3,800円〜', icon: 'Coins' },
    { label: 'シフト相談', value: '週1日〜相談OK', icon: 'CalendarDays' },
    { label: '待機スタイル', value: '店先での顔出しなし', icon: 'EyeOff' },
    { label: 'お支払い', value: '即日全額現金日払い', icon: 'Banknote' },
  ];

  const handleScrollJobs = () => {
    if (onScrollToRequirements) {
      onScrollToRequirements();
    } else {
      const el = document.getElementById('jobs');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      className="relative pt-6 sm:pt-10 lg:pt-12 pb-12 sm:pb-16 bg-gradient-to-b from-[#FFF6F8] via-[#FAF6F8] to-white overflow-hidden"
      id="hero"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Clean Eyebrow Line (Zero Pill Clutter) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-3 sm:mb-4 text-xs font-bold text-[#A65D79]">
          <span id="hero-tagline">{content.tagline}</span>
          <span aria-hidden="true" className="text-[#D9B8C5]">/</span>
          <span className="text-[#7A5463] font-medium">
            大阪府和泉市・JR信太山駅 徒歩約5分（{effectiveUpdated} 更新）
          </span>
        </div>

        {/* Desktop 2-Column Split / Mobile Focused Vertical Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center mb-8 sm:mb-10">
          {/* Left Column: Primary Typography, Key Points & CTAs */}
          <div className="lg:col-span-7 text-left">
            <h1
              className="font-display font-bold text-[24px] sm:text-3xl lg:text-[36px] text-[#333333] leading-[1.35] mb-4 tracking-tight text-balance"
              id="hero-title"
            >
              <span className="block text-[#A65D79] text-lg sm:text-2xl lg:text-[26px] mb-1.5">
                {content.titleLine1}
              </span>
              <span className="block">
                {content.titleLine2}
              </span>
            </h1>

            <div
              className="font-sans text-sm sm:text-base text-[#4A4A4A] leading-relaxed mb-5 space-y-1.5 text-pretty"
              id="hero-description"
            >
              <p className="font-medium text-[#333333]">
                {content.descriptionLine1 || '店先での顔出しなし。15分3,800円〜の報酬システム。即日全額現金日払い。'}
              </p>
              <p>
                {content.descriptionLine2 || '未経験の方も仕事内容や勤務条件を事前に確認していただけます。'}
              </p>
            </div>

            {/* 4 Key Metric Cards (Clear Bold Figures) */}
            <div
              className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-6"
              aria-label="信太山ガールズの募集ポイント"
              id="hero-reassurance-points"
            >
              {keyMetricCards.map((card) => (
                <div
                  key={card.value}
                  className="bg-white border border-[#EFE2E7] rounded-2xl px-3.5 py-3 shadow-[0_2px_10px_rgba(166,93,121,0.05)] flex items-start gap-2.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#FFF6F8] text-[#A65D79] flex items-center justify-center shrink-0 mt-0.5">
                    <LucideIcon name={card.icon} size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#7A5463] leading-none mb-1">
                      {card.label}
                    </p>
                    <p className="font-display font-bold text-sm sm:text-base text-[#333333] tabular-nums leading-snug">
                      {card.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Primary CTA Buttons */}
            <div
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              id="hero-primary-ctas"
            >
              <button
                type="button"
                onClick={onCtaclick}
                id="hero-line-cta-btn"
                className="flex-1 min-h-[52px] bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-display font-bold text-sm sm:text-base py-3.5 px-5 rounded-2xl shadow-[0_4px_16px_rgba(6,199,85,0.28)] hover:shadow-[0_6px_20px_rgba(6,199,85,0.36)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LucideIcon name="MessageCircle" size={20} className="fill-white text-white shrink-0" />
                <span>{content.ctaButtonText || 'LINEで仕事内容・勤務条件を相談する'}</span>
              </button>

              <button
                type="button"
                onClick={handleScrollJobs}
                id="hero-requirements-btn"
                className="sm:w-auto min-h-[52px] bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-display font-bold text-sm py-3.5 px-5 rounded-2xl border border-[#E2CED6] hover:border-[#A65D79] transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <LucideIcon name="ClipboardList" size={17} className="text-[#A65D79] shrink-0" />
                <span>募集要項を見る</span>
              </button>
            </div>

            <p className="text-xs text-[#666666] mt-2.5 flex items-center gap-1.5">
              <LucideIcon name="Check" size={14} className="text-[#06C755] shrink-0" />
              <span>{content.badgeText || '応募を決める前の質問だけでも大丈夫です'}</span>
            </p>
          </div>

          {/* Right Column: Brand-New Ryokan Exterior Visual */}
          <div className="lg:col-span-5" id="hero-visual">
            <figure className="bg-white p-2 sm:p-2.5 rounded-3xl border border-[#EFE2E7] shadow-[0_8px_28px_rgba(166,93,121,0.08)] overflow-hidden">
              <div className="relative rounded-2xl overflow-hidden bg-[#F7F2EC]">
                <img
                  src="/images/hero_ryokan_exterior_new_960w.webp"
                  srcSet="/images/hero_ryokan_exterior_new_640w.webp 640w, /images/hero_ryokan_exterior_new_960w.webp 960w, /images/hero_ryokan_exterior_new.webp 1200w"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 80vw, 440px"
                  alt="信太山新地 信太山ガールズの落ち着いた旅館外観イメージ"
                  className="w-full h-auto object-cover aspect-[16/10] sm:aspect-[16/9] object-center"
                  decoding="async"
                  loading="eager"
                  fetchPriority="high"
                  width={960}
                  height={540}
                  referrerPolicy="no-referrer"
                  id="hero-img-element"
                />
                <span className="absolute bottom-2.5 right-2.5 bg-black/65 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-md">
                  ※外観イメージ画像
                </span>
              </div>
              <figcaption className="px-2.5 pt-2.5 pb-1 text-[11px] sm:text-xs text-[#555555] leading-relaxed">
                落ち着いた住宅・旅館エリアにあり、店先での顔出しや呼び込みはありません。実際の建物・待機場所は事前見学でご確認いただけます。
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Concise Overview Summary Strip for Quick Scanning & AI Search */}
        <div
          id="ai-direct-summary"
          className="rounded-2xl bg-[#F7F2EC]/80 border border-[#E9DFD4] px-4 py-4 sm:px-6 sm:py-4 text-left"
        >
          <p className="text-xs font-bold text-[#85465F] mb-1">
            信太山ガールズ 求人概要（大阪府和泉市・信太山新地）
          </p>
          <p className="ai-direct-answer text-xs sm:text-sm text-[#333333] leading-relaxed">
            信太山ガールズは、大阪府和泉市の信太山新地にある旅館スタイルの店舗が女性を直接募集している公式求人サイトです。店先に立って顔を見せる待機はなく待機所で過ごし、仲居スタッフのご案内で個室接客（15分3,800円〜・即日全額現金日払い・週1日〜勤務相談可）を行います。
          </p>
        </div>
      </div>
    </section>
  );
}
