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
      title: 'LINEで相談',
      desc: 'まずは公式LINEから、仕事内容やシフト・寮など気になる点をお気軽にお送りください。応募前の質問だけでも大丈夫です。',
      icon: 'MessageCircle',
    },
    {
      step: '02',
      title: '見学・説明',
      desc: '実際のお店の雰囲気や待機場所をご覧いただきながら、報酬の仕組みや勤務条件・ルールを事前に丁寧にご説明します（履歴書不要・私服OK）。',
      icon: 'Building2',
    },
    {
      step: '03',
      title: '希望者はお試し勤務',
      desc: '条件に納得いただいたうえで、ご希望の方のみお試し勤務（体験入店・当日現金日払い）へ進めます。見学のみで持ち帰って検討しても構いません。',
      icon: 'ClipboardCheck',
    },
    {
      step: '04',
      title: 'お仕事開始',
      desc: 'ご自身の希望ペースに合わせて勤務スタート。初日も専任の女性サポート担当と現場の仲居スタッフがフォローします。',
      icon: 'CheckCircle2',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-white" id="flow">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            FLOW
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            応募からお仕事開始までの流れ
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            無理な勧誘はありません。説明を聞いてご納得いただいてから進められます。
          </p>
        </div>

        {/* 4 Steps: PC 4-column, Mobile clean vertical cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-5 mb-9">
          {steps.map((st, idx) => (
            <div
              key={st.step}
              className="relative bg-[#FFF6F8]/60 rounded-2xl border border-[#EFE2E7] p-5 flex md:flex-col gap-4 md:gap-0 items-start"
            >
              <div className="flex md:w-full items-center gap-2.5 md:mb-4 shrink-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#EFE2E7] text-[#A65D79] flex items-center justify-center shrink-0">
                  <LucideIcon name={st.icon} size={18} />
                </div>
                <span className="font-display font-bold text-sm text-[#E85B91] tabular-nums">
                  STEP {st.step}
                </span>
              </div>

              <div className="flex-1">
                <h3 className="font-display font-bold text-base text-[#333333] mb-2 leading-snug">
                  {st.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#4A4A4A] leading-relaxed">
                  {st.desc}
                </p>
              </div>

              {idx < steps.length - 1 && (
                <div
                  className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-[#EFE2E7] text-[#A65D79] items-center justify-center shadow-2xs"
                  aria-hidden="true"
                >
                  <LucideIcon name="ChevronRight" size={13} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Non-pushy Reassurance & Links */}
        <div className="bg-[#F7F2EC] border border-[#E9DFD4] rounded-2xl p-6 text-center max-w-2xl mx-auto">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#333333] mb-2">
            見学や説明を聞いたあとにお断りいただいても大丈夫です
          </h3>
          <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-5">
            まずは店舗の雰囲気や条件を確認して、「自分に合いそうか」をゆっくりご判断ください。その場での即決をお願いすることはありません。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {onCtaclick && (
              <button
                type="button"
                onClick={onCtaclick}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-bold text-xs sm:text-sm border border-[#E2CED6] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>面接・お試し勤務の詳細を見る</span>
                <LucideIcon name="ChevronRight" size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
