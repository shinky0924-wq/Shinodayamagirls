/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface AboutStoreSectionProps {
  onCtaclick: () => void;
}

export default function AboutStoreSection({ onCtaclick }: AboutStoreSectionProps) {
  const coreValues = [
    {
      number: '01',
      title: '働きやすい環境づくり',
      icon: 'Sparkles',
      body: '女性が落ち着いて仕事に取り組めるよう、職場の雰囲気や人間関係にも配慮した環境づくりを大切にしています。',
    },
    {
      number: '02',
      title: '一人ひとりに合わせたサポート',
      icon: 'MessageSquareHeart',
      body: '希望する働き方や不安に感じることは人それぞれです。女性一人ひとりの状況や希望を確認しながら、丁寧に対応します。',
    },
    {
      number: '03',
      title: '嘘偽りのない情報公開',
      icon: 'FileText',
      body: '給与・待遇・仕事内容・勤務条件など、応募前に知っておきたい情報を正直にお伝えします。良いことだけでなく、条件や注意点も隠さず説明することを大切にしています。',
    },
  ];

  return (
    <section
      id="about-store"
      className="py-16 sm:py-20 bg-[#FBF4F6]/70 border-y border-[#F2DFE6]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading & Intro Copy */}
        <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#B45A76] uppercase mb-2">
            ABOUT US
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            お店が直接募集している「信太山ガールズ」とは？
          </h2>
          <p className="font-display font-bold text-base sm:text-lg text-[#94435C] leading-snug mb-5 text-balance">
            【結論】仲介を通さない直営求人として、仕事内容・給与・条件を応募前から正直に公開しています。
          </p>

          <div className="space-y-3.5 text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-left sm:text-center bg-white rounded-3xl border border-[#EFE0E6] p-6 sm:p-8 shadow-[0_6px_22px_rgba(180,90,118,0.05)]">
            <p>
              お仕事を探すとき、気になることや不安に感じることは人それぞれです。
            </p>
            <p>
              仕事内容やお給料、勤務条件、職場の雰囲気など、応募する前に知っておきたいことはたくさんあると思います。
            </p>
            <p>
              信太山ガールズでは、女性が疑問や不安を残したまま仕事を始めることがないよう、募集内容を分かりやすく伝え、一人ひとりの希望や状況に合わせて丁寧に対応することを大切にしています。
            </p>
          </div>
        </div>

        {/* Subheading: 3 Core Values (Equal-Height Cards: 3 Cols PC / 1 Col Mobile) */}
        <div className="mb-8">
          <h3 className="font-display font-bold text-lg sm:text-xl text-[#3D3431] text-center mb-6">
            信太山ガールズが大切にしている3つのこと
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {coreValues.map((val) => (
              <article
                key={val.number}
                className="bg-white rounded-3xl border border-[#EFE0E6] p-6 sm:p-7 flex flex-col h-full shadow-[0_6px_20px_rgba(180,90,118,0.05)]"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#FDF0F4] text-[#C45B7A] flex items-center justify-center shrink-0">
                    <LucideIcon name={val.icon} size={20} />
                  </div>
                  <span className="font-display font-bold text-sm text-[#C45B7A] tabular-nums">
                    {val.number}
                  </span>
                </div>

                <h4 className="font-display font-bold text-base sm:text-lg text-[#3D3431] leading-snug mb-2.5">
                  {val.number}｜{val.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed flex-1">
                  {val.body}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Soft Reassurance CTA */}
        <div className="text-center">
          <button
            type="button"
            onClick={onCtaclick}
            id="about-store-line-cta"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={16} className="fill-white" />
            <span>応募前に気になることをLINEで聞いてみる</span>
          </button>
        </div>
      </div>
    </section>
  );
}
