/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import LucideIcon from './LucideIcon';
import defaultSiteContent from '../../data/siteContent.json';

interface TopFaqSectionProps {
  onNavigateFullFaq: () => void;
  onCtaclick: () => void;
  items?: {
    id: string;
    question: string;
    answer: string;
  }[];
}

export default function TopFaqSection({
  onNavigateFullFaq,
  onCtaclick,
  items,
}: TopFaqSectionProps) {
  const faqItems = (items && items.length >= 16) ? items : defaultSiteContent.faq.items;
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'faq-1': true,
    'faq-3': true,
  });

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section id="top-faq" className="py-16 sm:py-20 bg-[#FFF6F8] border-y border-[#F3E5EA]">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            FAQ
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            信太山新地のよくある質問（16選）
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            未経験の方や働き方を検討中の方からよくいただく疑問をまとめました。
          </p>
        </div>

        {/* 16 Accordions */}
        <div className="space-y-3 mb-10">
          {faqItems.map((item, idx) => {
            const isOpen = !!openIds[item.id];
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#EFE2E7] overflow-hidden shadow-[0_2px_8px_rgba(166,93,121,0.03)]"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 hover:bg-[#FFF9FB] transition-colors cursor-pointer min-h-[52px]"
                >
                  <div className="flex items-start gap-3">
                    <span className="font-display font-bold text-sm sm:text-base text-[#E85B91] shrink-0 tabular-nums">
                      Q{idx + 1}.
                    </span>
                    <span className="font-bold text-sm sm:text-base text-[#333333] leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <LucideIcon
                    name={isOpen ? 'ChevronUp' : 'ChevronDown'}
                    size={18}
                    className="text-[#A65D79] shrink-0"
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 border-t border-[#FAF2F5] flex items-start gap-3">
                    <span className="font-display font-bold text-sm text-[#A65D79] shrink-0 mt-0.5">
                      A.
                    </span>
                    <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Full FAQ & LINE Consultation CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <a
            href="/faq"
            onClick={(e) => {
              e.preventDefault();
              onNavigateFullFaq();
            }}
            id="top-faq-all-btn"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-[#F7F2EC] text-[#A65D79] font-bold text-sm border border-[#E2CED6] transition-colors flex items-center justify-center gap-2"
          >
            <span>よくある質問一覧（全66問）を見る</span>
            <LucideIcon name="ArrowRight" size={15} />
          </a>
          <button
            type="button"
            onClick={onCtaclick}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-[0_2px_10px_rgba(6,199,85,0.22)]"
          >
            <LucideIcon name="MessageCircle" size={17} className="fill-white" />
            <span>分からないことをLINEで質問する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
