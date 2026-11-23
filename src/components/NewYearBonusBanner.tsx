/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import LucideIcon from './LucideIcon';

interface NewYearBonusBannerProps {
  onCtaclick: () => void;
}

export default function NewYearBonusBanner({ onCtaclick }: NewYearBonusBannerProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section
      id="campaign"
      aria-label="年末年始 入店お祝い金キャンペーン"
      className="py-10 sm:py-12 bg-gradient-to-b from-[#FFF9FB] to-[#FCFBF8] border-b border-[#F3E2E8]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[28px] border-2 border-[#F1D5DF] bg-gradient-to-br from-[#FFF5F8] via-white to-[#FDF6EE] shadow-[0_12px_34px_rgba(209,108,139,0.10)] overflow-hidden">
          {/* Subtle Festive Top Ribbon Bar */}
          <div className="bg-gradient-to-r from-[#FBE9EF] via-[#FFF4F7] to-[#FAF0E6] border-b border-[#F1D5DF] px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-display font-bold text-[#A54B68]">
            <div className="flex items-center gap-1.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#D96B88] shrink-0"
                fill="currentColor"
              >
                <path d="M12 2L14.2 8.8L21 11L14.2 13.2L12 20L9.8 13.2L3 11L9.8 8.8L12 2Z" />
              </svg>
              <span>年末年始・期間限定 入店応援イベント</span>
            </div>
            <span className="text-[11px] sm:text-xs text-[#8D455C]">
              対象期間：2026年12月1日〜2027年1月5日（※定員に達し次第終了）
            </span>
          </div>

          {/* Main 2-Column Festive Layout: Left Framed Event Visual / Right Copy & Terms */}
          <div className="p-6 sm:p-8 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
            {/* Event Visual Card */}
            <div className="lg:col-span-5">
              <figure className="bg-white p-2.5 sm:p-3 rounded-3xl border border-[#F2DCE4] shadow-[0_10px_28px_rgba(209,108,139,0.12)] overflow-hidden">
                <div className="relative rounded-2xl overflow-hidden bg-[#FDF4F6]">
                  <img
                    src="/images/newyear_campaign_event.webp"
                    alt="年末年始入店お祝い金キャンペーンの華やかな和風ギフトイメージ"
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto aspect-[4/3] object-cover"
                  />
                </div>
                <figcaption className="px-2 pt-2 pb-0.5 text-[11px] text-[#8A757C] text-center font-medium">
                  年末年始の新しいスタートを応援します♡（画像はイメージです）
                </figcaption>
              </figure>
            </div>

            {/* Right Event Copy & Summary Cards */}
            <div className="lg:col-span-7 text-left">
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-[#C25978] mb-2">
                <LucideIcon name="Gift" size={16} className="text-[#D86A87] shrink-0" />
                <span>2026年12月〜年始にかけての特別企画</span>
              </p>

              <h2 className="font-display font-bold text-[24px] sm:text-[30px] lg:text-[34px] text-[#3D3431] leading-[1.35] mb-3 text-balance">
                <span>年末年始 入店お祝い金 </span>
                <span className="inline-flex items-center gap-1 font-brand-title font-normal text-[#B84A6A] relative z-0">
                  <span className="relative inline-block">
                    一律10万円
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0.5 h-[8px] rounded-full bg-[#FAD9E3] -z-10"
                    />
                  </span>
                  <span className="text-[#D86A87] rotate-[10deg] inline-block">♡</span>
                </span>
              </h2>

              <p className="text-sm sm:text-[15px] text-[#5A4F4B] leading-[1.8] mb-5 text-pretty">
                年末年始に向けて一緒に働いてくださる女性へ感謝を込めて、通常の報酬（15分3,800円〜・即日全額現金日払い）とは別に、
                <strong className="font-bold text-[#3D3431]">一律10万円のお祝い金</strong>
                をご用意しています。
              </p>

              {/* 3 Cute Pastel Term Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                <div className="rounded-2xl bg-white border border-[#F1D8E1] p-3.5 shadow-[0_2px_10px_rgba(209,108,139,0.05)]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#9E5465] mb-1">
                    <LucideIcon name="Gift" size={13} className="shrink-0" />
                    <span>お祝い金額</span>
                  </div>
                  <p className="font-display font-bold text-base sm:text-lg text-[#B84A6A]">
                    一律 10万円
                  </p>
                  <p className="text-[11px] text-[#786B66] mt-0.5">日払い報酬とは別枠</p>
                </div>

                <div className="rounded-2xl bg-white border border-[#F1D8E1] p-3.5 shadow-[0_2px_10px_rgba(209,108,139,0.05)]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#9E5465] mb-1">
                    <LucideIcon name="Calendar" size={13} className="shrink-0" />
                    <span>対象期間</span>
                  </div>
                  <p className="font-display font-bold text-sm sm:text-[15px] text-[#3D3431]">
                    12/1 〜 1/5まで
                  </p>
                  <p className="text-[11px] text-[#786B66] mt-0.5">※定員に達し次第終了</p>
                </div>

                <div className="rounded-2xl bg-white border border-[#F1D8E1] p-3.5 shadow-[0_2px_10px_rgba(209,108,139,0.05)]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#9E5465] mb-1">
                    <LucideIcon name="ClipboardCheck" size={13} className="shrink-0" />
                    <span>支給条件</span>
                  </div>
                  <p className="font-display font-bold text-sm sm:text-[15px] text-[#3D3431]">
                    規定出勤日数あり
                  </p>
                  <p className="text-[11px] text-[#786B66] mt-0.5">LINEで事前に詳細案内</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onCtaclick}
                  id="campaign-line-cta"
                  className="sm:flex-1 px-6 py-3.5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-display font-bold text-xs sm:text-sm shadow-[0_4px_14px_rgba(6,199,85,0.24)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LucideIcon name="MessageCircle" size={17} className="fill-white shrink-0" />
                  <span>祝い金（一律10万円）の条件をLINEで確認する</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDetails(!showDetails)}
                  aria-expanded={showDetails}
                  aria-controls="campaign-details-panel"
                  id="campaign-details-toggle-btn"
                  className="px-5 py-3.5 rounded-2xl bg-white hover:bg-[#FDF2F6] text-[#9E5465] font-display font-bold text-xs sm:text-sm border border-[#EBCAD5] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LucideIcon name={showDetails ? 'ChevronUp' : 'ChevronDown'} size={15} />
                  <span>{showDetails ? '条件詳細を閉じる' : '詳しい支給条件を見る'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Full Details & Reassurance Footer */}
          <div className="border-t border-[#F1D5DF] bg-white/85 px-6 sm:px-8 lg:px-9 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#5A4F4B]">
              <div className="flex items-start gap-1.5">
                <LucideIcon name="CheckCircle2" size={14} className="text-[#D86A87] shrink-0 mt-0.5" />
                <span>満20歳以上の女性対象（未経験・経験者どちらもOK）</span>
              </div>
              <div className="flex items-start gap-1.5">
                <LucideIcon name="CheckCircle2" size={14} className="text-[#D86A87] shrink-0 mt-0.5" />
                <span>通常の日払いお給料からの天引き・減額は一切なし</span>
              </div>
              <div className="flex items-start gap-1.5">
                <LucideIcon name="CheckCircle2" size={14} className="text-[#D86A87] shrink-0 mt-0.5" />
                <span>応募前に規定日数・支給日を分かりやすく事前説明</span>
              </div>
            </div>

            {showDetails && (
              <div
                id="campaign-details-panel"
                className="mt-4 rounded-2xl bg-[#FFF9FB] border border-[#F0D5DF] p-4 sm:p-5 text-xs sm:text-sm text-[#5A4F4B] space-y-2 leading-relaxed"
              >
                <p className="font-display font-bold text-[#884353]">
                  年末年始 一律10万円お祝い金キャンペーンの適用条件・詳細
                </p>
                <ul className="space-y-1.5 list-disc pl-5">
                  <li>
                    <strong className="text-[#3D3431]">対象期間：</strong>
                    2026年12月1日〜2027年1月5日の間にお問い合わせ・ご応募いただき、入店された方が対象です（※応募多数の場合、定員に達し次第終了となります）。
                  </li>
                  <li>
                    <strong className="text-[#3D3431]">支給条件：</strong>
                    所定の勤務期間・規定出勤日数を達成された際に、一律10万円を支給いたします。ご希望の働き方（週1日〜／短期／しっかり勤務など）に合わせた規定日数・支給時期の詳細は、応募前のLINE相談および面談時に書面と口頭で明確にお伝えします。
                  </li>
                  <li>
                    <strong className="text-[#3D3431]">対象外・ご注意：</strong>
                    満20歳未満および高校生の方は法令上ご応募いただけません。また、お店へ直接ご応募いただいた方が対象となります。
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
