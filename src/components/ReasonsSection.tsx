/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';
import { SiteContent } from '../siteContent';

interface ReasonsSectionProps {
  reasons: SiteContent['reasons'];
}

export default function ReasonsSection({ reasons }: ReasonsSectionProps) {
  return (
    <section className="py-16 sm:py-20 bg-white" id="reasons">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            {reasons.subtitle || '6 REASONS'}
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            {reasons.title || '信太山ガールズが選ばれる6つの理由'}
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            {reasons.description ||
              '初めて働く女性も、経験のある女性も、納得して安心して働き始められるよう大切にしている6つのポイントをご紹介します。'}
          </p>
        </div>

        {/* 6 Clean Cards: PC 3 cols x 2 rows, Mobile 1 col (Zero reused old images) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {reasons.items.map((reason) => (
            <article
              key={reason.number}
              id={`charm-card-${reason.number}`}
              className="rounded-3xl bg-[#FFF9FB] border border-[#F1DCE3] p-6 sm:p-7 flex flex-col h-full shadow-[0_6px_18px_rgba(180,90,118,0.04)]"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-[#FDEEF3] text-[#C45B7A] flex items-center justify-center shrink-0">
                  <LucideIcon name={reason.iconName} size={20} />
                </div>
                <span className="font-display font-bold text-base text-[#C45B7A] tabular-nums">
                  {reason.number}
                </span>
              </div>

              <h3 className="font-display font-bold text-base sm:text-lg text-[#3D3431] leading-snug mb-2.5">
                {reason.number}｜{reason.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed flex-1">
                {reason.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
