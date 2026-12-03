/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import LucideIcon from './LucideIcon';
import defaultSiteContent from '../../data/siteContent.json';
import { trackFaqOpen } from '../analytics';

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
  const faqItems =
    items && items.length > 0 ? items.slice(0, 10) : defaultSiteContent.faq.items.slice(0, 10);

  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'faq-1': true,
    'faq-3': true,
  });

  const toggleItem = (id: string, question: string) => {
    setOpenIds((prev) => {
      const willOpen = !prev[id];
      if (willOpen) trackFaqOpen(question, 'top');
      return {
        ...prev,
        [id]: willOpen,
      };
    });
  };

  return (
    <section id="top-faq" className="py-16 sm:py-20 bg-white">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            FAQ
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            応募前によくある質問
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            応募前や働き方を検討中の女性から特によくいただくご質問と回答をまとめました。
          </p>
        </div>

        {/* 10 Accordions */}
        <div className="space-y-3 mb-10">
          {faqItems.map((item, idx) => {
            const isOpen = !!openIds[item.id];
            return (
              <div
                key={item.id}
                className="bg-[#FCFBF8] rounded-2xl border border-[#EAE0D5] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id, item.question)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 hover:bg-[#F5EFE8]/60 transition-colors cursor-pointer min-h-[54px]"
                >
                  <div className="flex items-start gap-3">
                    <span className="font-display font-bold text-sm sm:text-base text-[#9E5465] shrink-0 tabular-nums">
                      Q{idx + 1}.
                    </span>
                    <span className="font-bold text-sm sm:text-base text-[#3D3431] leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <LucideIcon
                    name={isOpen ? 'ChevronUp' : 'ChevronDown'}
                    size={18}
                    className="text-[#9E5465] shrink-0"
                  />
                </button>
                <div
                  hidden={!isOpen}
                  className={
                    isOpen
                      ? 'px-4 sm:px-5 pb-4 sm:pb-5 pt-2.5 bg-white border-t border-[#EAE0D5] flex items-start gap-3'
                      : 'hidden'
                  }
                >
                  <span className="font-display font-bold text-sm text-[#884353] shrink-0 mt-0.5">
                    A.
                  </span>
                  <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
                    {item.answer}
                  </p>
                </div>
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
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-[#F5EFE8] text-[#3D3431] font-bold text-sm border border-[#DFD2C5] transition-colors flex items-center justify-center gap-2"
          >
            <span>よくある質問一覧を見る</span>
            <LucideIcon name="ArrowRight" size={15} className="text-[#9E5465]" />
          </a>
          <button
            type="button"
            onClick={onCtaclick}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={17} className="fill-white" />
            <span>分からないことをLINEで相談する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
