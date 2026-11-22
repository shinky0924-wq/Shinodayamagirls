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
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            {reasons.subtitle || '6 REASONS'}
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            {reasons.title || '当店が選ばれる6つの理由'}
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            {reasons.description || '初めての方も無理なく働き方を検討できるよう、信太山ガールズが大切にしている店舗運営の特徴をご紹介します。'}
          </p>
        </div>

        {/* 6 Cards: PC 3 cols x 2 rows, Mobile 1 col */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {reasons.items.map((reason) => (
            <article
              key={reason.number}
              id={`charm-card-${reason.number}`}
              className="rounded-2xl bg-[#FFF6F8]/60 border border-[#EFE2E7] overflow-hidden shadow-[0_2px_12px_rgba(166,93,121,0.05)] flex flex-col justify-between"
            >
              <div>
                {/* Distinct 3:2 Photo for each card */}
                {reason.image && (
                  <div className="relative aspect-[3/2] bg-[#F7F2EC] overflow-hidden">
                    <img
                      src={reason.image}
                      alt={`${reason.title}のイメージ`}
                      width={720}
                      height={480}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 bg-black/55 text-white text-[10px] font-medium px-2 py-0.5 rounded">
                      ※イメージ
                    </span>
                  </div>
                )}

                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#EFE2E7] text-[#A65D79] flex items-center justify-center shrink-0">
                        <LucideIcon name={reason.iconName} size={19} />
                      </div>
                      <span className="font-display font-bold text-lg text-[#E85B91] tabular-nums">
                        {reason.number}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-base sm:text-lg text-[#333333] leading-snug mb-2">
                    {reason.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                    {reason.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
