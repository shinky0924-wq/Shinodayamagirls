/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface JobIntroSectionProps {
  onNavigateJobDetail: () => void;
  onCtaclick: () => void;
}

export default function JobIntroSection({
  onNavigateJobDetail,
  onCtaclick,
}: JobIntroSectionProps) {
  const workSteps = [
    {
      step: 'STEP 01',
      icon: 'DoorOpen',
      title: '出勤・準備',
      body: '出勤後、スタッフから当日の流れや必要事項について説明を受けます。無料の貸出衣装への着替えや身支度を整えます。',
    },
    {
      step: 'STEP 02',
      icon: 'Armchair',
      title: '待機所で待機',
      body: '店先で顔を出して待機するのではなく、指定された待機場所（スタンドまたは旅館内の待機スペース）で過ごします。',
    },
    {
      step: 'STEP 03',
      icon: 'Bell',
      title: '仲居スタッフの案内',
      body: 'お仕事が入った際は、仲居スタッフの案内や内線の連絡に従ってお部屋へ向かいます。客室の準備や片付けは仲居スタッフが担当します。',
    },
    {
      step: 'STEP 04',
      icon: 'ShieldCheck',
      title: '接客',
      body: '事前に説明された店舗ルールと接客内容に従って対応します（15分〜の個室接客・避妊具着用厳守、お茶出し・飲酒・連絡先交換はありません）。仕事内容や禁止事項は勤務前に必ず確認できるようにします。',
    },
    {
      step: 'STEP 05',
      icon: 'Banknote',
      title: '報酬受取・退勤',
      body: '勤務終了後、その日の報酬を受け取って退勤します。',
    },
  ];

  return (
    <section
      id="job-intro"
      className="py-16 sm:py-20 bg-[#FAF6F8] border-y border-[#F3E5EA]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            JOB DESCRIPTION
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            初めての方にも分かる、信太山新地のお仕事内容
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            出勤から退勤までの手順を順番にご紹介します。分からない点や禁止事項は勤務開始前に必ず確認できます。
          </p>
        </div>

        {/* 5 Sequential Steps with Uniform Icons */}
        <div className="space-y-3.5 sm:space-y-4 max-w-4xl mx-auto mb-9">
          {workSteps.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-[#EFE2E7] p-5 sm:p-6 shadow-[0_2px_10px_rgba(166,93,121,0.04)] flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="flex items-center gap-3.5 sm:w-56 shrink-0">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF6F8] border border-[#EFE2E7] text-[#A65D79] flex items-center justify-center shrink-0">
                  <LucideIcon name={item.icon} size={22} />
                </div>
                <div>
                  <span className="block text-[11px] font-bold tracking-wider text-[#E85B91] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#333333] leading-snug">
                    {item.title}
                  </h3>
                </div>
              </div>

              <div className="flex-1 sm:border-l sm:border-[#F5EBEE] sm:pl-5">
                <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Reassurance & Links */}
        <div className="bg-white rounded-2xl border border-[#EFE2E7] p-5 sm:p-6 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[#555555] leading-relaxed text-center sm:text-left">
            ※お仕事の範囲・禁止事項・安全規約（避妊具着用100%厳守・飲酒や連絡先交換なし・客室清掃は仲居担当）は応募前にもLINEでご確認いただけます。
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <a
              href="/job"
              onClick={(e) => {
                e.preventDefault();
                onNavigateJobDetail();
              }}
              id="job-intro-detail-btn"
              className="px-5 py-3 rounded-xl bg-[#A65D79] hover:bg-[#8E4C66] text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <span>詳しい仕事内容を見る</span>
              <LucideIcon name="ArrowRight" size={15} />
            </a>
            <button
              type="button"
              onClick={onCtaclick}
              className="px-5 py-3 rounded-xl bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-bold text-xs sm:text-sm border border-[#E2CED6] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LucideIcon name="MessageCircle" size={15} className="text-[#06C755]" />
              <span>仕事内容をLINEで質問</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
