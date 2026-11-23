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

  const supportPoints = [
    {
      label: 'お店による直接募集',
      detail: '仲介・紹介業者を介さず採用担当店が直接ご案内',
      icon: 'Store',
    },
    {
      label: '募集条件を事前に確認',
      detail: '仕事内容・報酬・待遇・注意点を応募前に開示',
      icon: 'FileCheck2',
    },
    {
      label: '希望や不安を相談できる',
      detail: '応募を決める前の質問や見学のみのご相談も歓迎',
      icon: 'MessageSquareHeart',
    },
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
      className="relative pt-7 sm:pt-11 lg:pt-14 pb-12 sm:pb-16 bg-gradient-to-b from-[#FCFBF8] via-[#FAF5F1] to-white overflow-hidden"
      id="hero"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Quiet Inline Location / Date Eyebrow */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-4 text-xs text-[#786B66]">
          <span id="hero-tagline" className="font-bold text-[#9E5465]">
            {content.tagline || '信太山ガールズ｜公式直接求人'}
          </span>
          <span aria-hidden="true">·</span>
          <span>大阪府和泉市 信太山新地（JR信太山駅 徒歩約5分）</span>
          <span aria-hidden="true">·</span>
          <span>{effectiveUpdated} 更新</span>
        </div>

        {/* Desktop Split: Left Typography + Right Original Landscape Visual / Mobile Vertical Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-8 sm:mb-10">
          {/* Left Column: Main Copy, H1, Subcopy, 3 Points & Dual CTAs */}
          <div className="lg:col-span-6 text-left">
            <p className="font-sans font-bold text-sm sm:text-base text-[#9E5465] mb-2">
              {content.titleLine1 || '信太山新地でお仕事を探している女性へ。'}
            </p>

            <h1
              className="font-display font-bold text-[26px] sm:text-4xl lg:text-[40px] text-[#3D3431] leading-[1.3] mb-4 tracking-tight text-balance"
              id="hero-title"
            >
              <span className="block">信太山新地の女性向け求人</span>
              <span className="block text-[#884353] mt-1">信太山ガールズ</span>
            </h1>

            <div
              className="font-sans text-sm sm:text-base text-[#5A4F4B] leading-relaxed mb-6 space-y-1 text-pretty"
              id="hero-description"
            >
              <p className="font-bold text-[#3D3431]">
                {content.descriptionLine1 || 'お店が直接募集・ご案内。'}
              </p>
              <p>
                {content.descriptionLine2 ||
                  '仕事内容・お給料・待遇・働き方まで、応募前に分かりやすくご紹介します。'}
              </p>
            </div>

            {/* 3 Honest Reassurance Points */}
            <ul
              className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 mb-7"
              aria-label="募集の特徴"
              id="hero-reassurance-points"
            >
              {supportPoints.map((pt) => (
                <li
                  key={pt.label}
                  className="bg-white border border-[#EAE0D5] rounded-xl px-4 py-3 flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center shrink-0 mt-0.5">
                    <LucideIcon name={pt.icon} size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#3D3431] leading-snug">
                      {pt.label}
                    </p>
                    <p className="text-xs text-[#786B66] leading-snug mt-0.5">
                      {pt.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Dual CTA Buttons */}
            <div
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              id="hero-primary-ctas"
            >
              <button
                type="button"
                onClick={handleScrollJobs}
                id="hero-requirements-btn"
                className="sm:flex-1 min-h-[52px] bg-white hover:bg-[#F5EFE8] text-[#3D3431] font-display font-bold text-sm sm:text-base py-3.5 px-5 rounded-xl border border-[#DFD2C5] hover:border-[#9E5465] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LucideIcon name="ClipboardList" size={18} className="text-[#9E5465] shrink-0" />
                <span>募集要項を見る</span>
              </button>

              <button
                type="button"
                onClick={onCtaclick}
                id="hero-line-cta-btn"
                className="sm:flex-1 min-h-[52px] bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-display font-bold text-sm sm:text-base py-3.5 px-5 rounded-xl shadow-[0_4px_14px_rgba(6,199,85,0.24)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LucideIcon name="MessageCircle" size={19} className="shrink-0 fill-white" />
                <span>{content.ctaButtonText || 'LINEで相談する'}</span>
              </button>
            </div>

            <p className="text-xs text-[#786B66] mt-3 flex items-center gap-1.5">
              <LucideIcon name="Check" size={14} className="text-[#9E5465] shrink-0" />
              <span>{content.badgeText || '応募を決める前の質問やご相談だけでも大丈夫です'}</span>
            </p>
          </div>

          {/* Right Column: Clean Responsive Visual (PC: Landscape 16:9 / Mobile: Portrait 3:4, Zero Text Baked on Image) */}
          <div className="lg:col-span-6" id="hero-visual">
            <figure className="bg-white p-2 sm:p-2.5 rounded-2xl border border-[#EAE0D5] shadow-[0_8px_28px_rgba(61,52,49,0.06)] overflow-hidden">
              <div className="relative rounded-xl overflow-hidden bg-[#F5EFE8]">
                <picture>
                  <source
                    media="(max-width: 639px)"
                    srcSet="/images/hero_woman_search_sp_480w.webp 480w, /images/hero_woman_search_sp.webp 720w"
                    sizes="92vw"
                  />
                  <source
                    media="(min-width: 640px)"
                    srcSet="/images/hero_woman_search_pc_640w.webp 640w, /images/hero_woman_search_pc_960w.webp 960w, /images/hero_woman_search_pc.webp 1200w"
                    sizes="(max-width: 1024px) 90vw, 540px"
                  />
                  <img
                    src="/images/hero_woman_search_pc_960w.webp"
                    alt="落ち着いた空間で求人情報を確認しながら相談を検討している女性のイメージ"
                    className="w-full h-auto object-cover aspect-[3/4] sm:aspect-[16/9] object-center"
                    decoding="async"
                    loading="eager"
                    fetchPriority="high"
                    width={960}
                    height={540}
                    referrerPolicy="no-referrer"
                    id="hero-img-element"
                  />
                </picture>
              </div>
              <figcaption className="px-2.5 pt-2.5 pb-1 text-[11px] sm:text-xs text-[#786B66] leading-relaxed">
                ※画像はイメージです。応募前に仕事内容・お給料・待遇・働き方をひとつずつご確認いただけます。
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Concise Overview Strip */}
        <div
          id="ai-direct-summary"
          className="rounded-2xl bg-[#F5EFE8]/75 border border-[#EAE0D5] px-4 py-4 sm:px-6 sm:py-4 text-left"
        >
          <p className="text-xs font-bold text-[#884353] mb-1">
            信太山ガールズ 求人概要（大阪府和泉市・信太山新地）
          </p>
          <p className="ai-direct-answer text-xs sm:text-sm text-[#3D3431] leading-relaxed">
            信太山ガールズは、大阪府和泉市の信太山新地にある旅館スタイルのお店が女性を直接募集している公式求人サイトです。店先で顔を見せて立つことはなく、待機所で待機し仲居スタッフのご案内で個室接客（15分3,800円〜・即日全額現金日払い・週1日〜相談可）を行います。
          </p>
        </div>
      </div>
    </section>
  );
}
