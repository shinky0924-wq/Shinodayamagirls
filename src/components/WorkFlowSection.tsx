/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface WorkFlowSectionProps {
  onCtaclick?: () => void;
  onNavigateDetail?: () => void;
}

interface StepItem {
  step: string;
  title: string;
  desc: string;
  icon: string;
}

export default function WorkFlowSection({
  onCtaclick,
  onNavigateDetail,
}: WorkFlowSectionProps) {
  const steps: StepItem[] = [
    {
      step: '01',
      title: 'お問い合わせ・LINE相談',
      desc: 'まずは公式LINEから、仕事内容・お給料・シフトなど気になる点をお気軽にお問い合わせください。質問だけでも構いません。',
      icon: 'MessageCircle',
    },
    {
      step: '02',
      title: 'ヒアリング・事前説明',
      desc: 'ご希望の働き方や不安な点をお伺いしながら、仕事内容・報酬・勤務条件・注意点を事前に分かりやすくご説明します。',
      icon: 'MessagesSquare',
    },
    {
      step: '03',
      title: '見学・面談',
      desc: '実際の店舗や待機場所の雰囲気をご確認いただけます（履歴書不要・私服OK・年齢確認のため顔写真付き公的身分証1点持参）。',
      icon: 'Building2',
    },
    {
      step: '04',
      title: '条件確認・納得のうえ応募',
      desc: '募集要項や保証条件・ルールをすべてご確認いただき、ご自身で納得されたうえで勤務開始日や希望の働き方をお決めいただけます。',
      icon: 'ClipboardCheck',
    },
    {
      step: '05',
      title: '勤務開始',
      desc: '決めたシフトに合わせて勤務スタート。初日も仲居スタッフと女性サポート担当が手順をご案内しますのでご安心ください。',
      icon: 'CheckCircle2',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-white" id="flow">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            FLOW
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            応募してから働き始めるまでの流れは？
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            LINEでの事前相談・条件のご説明・見学や面談を経て、ご納得いただいたうえで希望の日時からスタートできます。無理な勧誘やその場での即決はありません。
          </p>
        </div>

        {/* 5 Sequential Steps */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-9 items-stretch">
          {steps.map((st, idx) => (
            <div
              key={st.step}
              className="relative bg-[#FCFBF8] rounded-2xl border border-[#EAE0D5] p-5 flex md:flex-col gap-4 md:gap-0 items-start h-full"
            >
              <div className="flex md:w-full items-center gap-2.5 md:mb-3.5 shrink-0">
                <div className="w-10 h-10 rounded-xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center shrink-0">
                  <LucideIcon name={st.icon} size={18} />
                </div>
                <span className="font-display font-bold text-xs text-[#9E5465] tabular-nums">
                  {st.step}
                </span>
              </div>

              <div className="flex-1">
                <h3 className="font-display font-bold text-sm sm:text-[15px] text-[#3D3431] mb-2 leading-snug">
                  {st.step}｜{st.title}
                </h3>
                <p className="text-xs text-[#5A4F4B] leading-relaxed">
                  {st.desc}
                </p>
              </div>

              {idx < steps.length - 1 && (
                <div
                  className="hidden md:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 w-5 h-5 rounded-full bg-white border border-[#EAE0D5] text-[#9E5465] items-center justify-center"
                  aria-hidden="true"
                >
                  <LucideIcon name="ChevronRight" size={12} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Non-pushy Reassurance & Actions */}
        <div className="bg-[#F5EFE8]/75 border border-[#EAE0D5] rounded-2xl p-6 text-center max-w-2xl mx-auto">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#3D3431] mb-2">
            見学や説明を聞いたあとにお断りいただいても大丈夫です
          </h3>
          <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-5">
            まずは店舗の雰囲気や条件を確認して、「自分に合いそうか」をゆっくりご判断ください。その場での即決をお願いすることはありません。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {onCtaclick && (
              <button
                type="button"
                onClick={onCtaclick}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-xs sm:text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LucideIcon name="MessageCircle" size={16} className="fill-white" />
                <span>LINEで相談・見学日程を聞く</span>
              </button>
            )}
            {onNavigateDetail && (
              <a
                href="/flow"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateDetail();
                }}
                id="flow-detail-link-btn"
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white hover:bg-[#F8EFF1] text-[#884353] font-bold text-xs sm:text-sm border border-[#DFC8CE] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>面接・見学の詳細を見る</span>
                <LucideIcon name="ChevronRight" size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
