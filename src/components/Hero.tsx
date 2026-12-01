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

  const summaryItems = [
    {
      icon: 'Sparkles',
      label: '報酬システム',
      value: '15分 3,800円〜',
    },
    {
      icon: 'Wallet',
      label: 'お支払い',
      value: '即日全額現金日払い',
    },
    {
      icon: 'Clock',
      label: '勤務時間',
      value: '10:00〜24:00',
    },
    {
      icon: 'Calendar',
      label: 'シフト頻度',
      value: '週1日から相談可能',
    },
    {
      icon: 'ShieldCheck',
      label: '応募資格',
      value: '満20歳以上',
    },
    {
      icon: 'HeartHandshake',
      label: '応募経験',
      value: '未経験者歓迎',
    },
  ];

  const handleScrollRequirements = () => {
    if (onScrollToRequirements) {
      onScrollToRequirements();
    } else {
      const el = document.getElementById('jobs');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      className="relative pt-8 sm:pt-12 lg:pt-14 pb-10 sm:pb-14 bg-gradient-to-b from-[#FFF8FA] via-[#FDF4F6] to-[#FCFBF8] overflow-hidden border-b border-[#F3E5EA]"
      id="hero"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Quiet Top Meta */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-4 text-xs text-[#786B66]">
          <span id="hero-tagline" className="font-bold text-[#9E5465]">
            {content.tagline || '信太山ガールズ｜公式直接求人'}
          </span>
          <span aria-hidden="true">·</span>
          <span>大阪府和泉市 信太山新地（JR信太山駅 徒歩約5分）</span>
          <span aria-hidden="true">·</span>
          <span>{effectiveUpdated} 更新</span>
        </div>

        {/* Main 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-11 items-center mb-8 sm:mb-10">
          {/* Left Column: Clean Typography + Paragraph Rhythm + Dual CTAs */}
          <div className="lg:col-span-6 text-left">
            <p className="font-sans font-bold text-sm sm:text-base text-[#9E5465] mb-2">
              {content.titleLine1 || '信太山新地でお仕事を探している女性へ。'}
            </p>

            <h1 className="mb-5 text-balance" id="hero-title">
              <span className="block font-rounded font-bold text-[20px] sm:text-[26px] lg:text-[28px] text-[#5A4F4B] leading-[1.35] tracking-wide">
                <span className="relative inline-block z-0 pb-0.5">
                  信太山新地求人なら
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0.5 h-[7px] rounded-full bg-[#F4D5DF]/90 -z-10"
                  />
                </span>
              </span>
              <span className="block font-brand-title font-normal text-[31px] sm:text-[42px] lg:text-[46px] text-[#9E5465] leading-[1.22] mt-1.5 tracking-[0.02em] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)]">
                <span className="inline-flex items-center gap-0.5">
                  <span>信太山ガールズ</span>
                  <span className="inline-block text-[#D86A87] text-[28px] sm:text-[38px] lg:text-[42px] ml-0.5 rotate-[10deg] -translate-y-0.5 drop-shadow-[0_2px_6px_rgba(216,106,135,0.28)]">
                    ♡
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#E6A3B5] -translate-y-3 -ml-0.5 shrink-0"
                    fill="currentColor"
                  >
                    <path d="M12 2L14.2 8.8L21 11L14.2 13.2L12 20L9.8 13.2L3 11L9.8 8.8L12 2Z" />
                  </svg>
                </span>
              </span>
            </h1>

            <div
              className="font-sans text-[14.5px] sm:text-[15.5px] text-[#4E4440] leading-[1.85] mb-6 space-y-3 text-pretty"
              id="hero-description"
            >
              <p>
                初めてでも安心できるよう、お仕事の内容やお給料の仕組み、働き方まで事前にわかりやすくご案内しています。
              </p>
              <p>
                お店が直接募集する公式求人窓口だからこそ、仲介手数料や無理な勧誘、あいまいな説明はありません。
              </p>
              <p>
                「まずは話だけ聞いてみたい」「お店の雰囲気を見てみたい」という方も、気軽にLINEからご相談ください。
              </p>
            </div>

            {/* Dual CTAs: LINE Green Primary Left + White Outlined Secondary Right */}
            <div
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              id="hero-primary-ctas"
            >
              <button
                type="button"
                onClick={onCtaclick}
                id="hero-line-cta-btn"
                className="min-h-[52px] sm:px-7 bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-display font-bold text-sm sm:text-[15px] py-3.5 px-6 rounded-xl shadow-[0_4px_14px_rgba(6,199,85,0.25)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LucideIcon name="MessageCircle" size={19} className="shrink-0 fill-white" />
                <span>{content.ctaButtonText || 'LINEで相談する'}</span>
              </button>

              <button
                type="button"
                onClick={handleScrollRequirements}
                id="hero-requirements-btn"
                className="min-h-[52px] sm:px-6 bg-white hover:bg-[#FDF5F7] text-[#884353] font-display font-bold text-sm sm:text-[15px] py-3.5 px-6 rounded-xl border border-[#DFC8CE] hover:border-[#9E5465] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-[0_2px_8px_rgba(158,84,101,0.06)]"
              >
                <span>募集要項を見る</span>
                <LucideIcon name="ArrowDown" size={16} className="text-[#9E5465] shrink-0" />
              </button>
            </div>

            <p className="text-xs text-[#6E605B] mt-3.5 flex items-center gap-1.5">
              <LucideIcon name="CheckCircle2" size={15} className="text-[#D86A87] shrink-0" />
              <span>{content.badgeText || 'お店直接募集だから未経験の方も安心のサポート体制・事前質問だけでもOK'}</span>
            </p>
          </div>

          {/* Right Column: Clean White Framed Visual Card */}
          <div className="lg:col-span-6" id="hero-visual">
            <figure className="bg-white p-2.5 sm:p-3.5 rounded-3xl border border-[#EFE2E7] shadow-[0_12px_32px_rgba(158,84,101,0.08)] overflow-hidden">
              <div className="relative rounded-2xl overflow-hidden bg-[#F5EFE8]">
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
                    alt="信太山新地求人サイトを見て落ち着いた空間で相談を検討している女性のイメージ"
                    className="w-full h-auto object-cover aspect-[3/4] sm:aspect-[16/10] object-center"
                    decoding="async"
                    loading="eager"
                    fetchPriority="high"
                    width={960}
                    height={600}
                    referrerPolicy="no-referrer"
                    id="hero-img-element"
                  />
                </picture>
              </div>
              <figcaption className="px-2 pt-2.5 pb-0.5 text-[11px] sm:text-xs text-[#786B66] text-right">
                ※落ち着いた空間で求人を確認するイメージ画像です
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Bottom 6-Column Summary Strip (Matching Reference Layout with Honest Store Facts) */}
        <div
          id="ai-direct-summary"
          className="bg-white rounded-2xl border border-[#EFE2E7] shadow-[0_4px_20px_rgba(158,84,101,0.05)] overflow-hidden"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-[1px] bg-[#F3E5EA]">
            {summaryItems.map((item) => (
              <div key={item.label} className="bg-white px-4 py-3.5 sm:py-4 text-left">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#786B66] mb-1">
                  <LucideIcon name={item.icon} size={13} className="text-[#D86A87] shrink-0" />
                  <span>{item.label}</span>
                </div>
                <p className="font-display font-bold text-[13.5px] sm:text-sm text-[#3D3431] leading-snug">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-[#F4EAEF] bg-[#FFFDFE] px-4 sm:px-5 py-2.5">
            <p className="ai-direct-answer text-[11px] sm:text-xs text-[#6E605B] leading-relaxed">
              信太山ガールズは大阪府和泉市の信太山新地（JR信太山駅徒歩約5分）にある老舗旅館直営・お店直接募集の公式求人サイトです。未経験からの週1日バイトや短期・副業も相談可能で、店先での顔出しなし・待機所待機で、15分3,800円〜／30分7,600円〜／60分15,200円〜を即日全額現金日払い（天引き0円）。※実際の収入は出勤時間・日数・ご来店状況により変動します。満20歳未満および高校生の方は応募できません。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
