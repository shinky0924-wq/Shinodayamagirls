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
      body: '出勤後、スタッフから当日の流れや注意事項を確認し、無料貸出の衣装への着替えや身支度を整えます。',
    },
    {
      step: 'STEP 02',
      icon: 'Armchair',
      title: '待機場所での過ごし方・休憩',
      body: '店先で顔を見せるのではなく、冷暖房・Wi-Fiを備えた待機スペースでリラックスしながらご案内を待ちます。休憩も希望に合わせて取れます。',
    },
    {
      step: 'STEP 03',
      icon: 'Bell',
      title: '仲居スタッフの案内',
      body: 'お仕事が入った際は仲居スタッフがご案内し、お部屋の準備や後片付け・時間管理も仲居スタッフが担当します。',
    },
    {
      step: 'STEP 04',
      icon: 'ShieldCheck',
      title: '個室での接客',
      body: '15分〜60分の短時間コースを中心に、事前に確認した範囲と安全ルール（避妊具着用100%厳守）に沿って接客を行います。',
    },
    {
      step: 'STEP 05',
      icon: 'Banknote',
      title: '報酬受取・退勤',
      body: '勤務終了後、当日分の報酬を現金で全額受け取ってそのままご帰宅いただけます（残業や連絡先交換の義務はありません）。',
    },
  ];

  const preWorkChecks = [
    '接客時間の目安（15分〜60分のコース制）と基本的な流れ',
    'できること・禁止事項（飲酒なし・お茶出しなし・客室清掃なし・営業LINEなし）',
    '待機場所での過ごし方や休憩の取り方',
    '安全・衛生面のルール（避妊具着用100%厳守）とNG対応の断り方',
  ];

  return (
    <section
      id="job-intro"
      className="py-16 sm:py-20 bg-[#F5EFE8]/60 border-y border-[#EAE0D5]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            JOB &amp; DAILY FLOW
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            信太山新地の仕事内容とお仕事の流れは？
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            通りで顔を見せる待機はなく、待機所での待機と仲居スタッフのご案内による15分〜60分の短時間・1対1の接客です。出勤から退勤までの流れや事前に確認できるルールを分かりやすくご案内します。
          </p>
        </div>

        {/* Intro Overview Grid with Brand-New Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center bg-white rounded-2xl border border-[#EAE0D5] p-5 sm:p-7 mb-8 shadow-[0_2px_12px_rgba(61,52,49,0.03)]">
          <div className="lg:col-span-5">
            <figure className="rounded-xl overflow-hidden bg-[#F5EFE8] border border-[#EAE0D5]">
              <img
                src="/images/job_flow_welcome_new.webp"
                alt="清潔感のある和風個室と丁寧な案内スタッフのイメージ"
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="w-full h-auto aspect-[4/3] object-cover"
              />
            </figure>
            <p className="text-[11px] text-[#786B66] mt-2">
              ※画像は仕事の流れや接客環境をイメージした素材です。
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#3D3431]">
              どんな仕事？｜待機所待機と仲居案内による短時間・1対1の接客です
            </h3>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
              信太山新地の旅館スタイルのお店では、通り沿いに立ってお客様を待つことはなく、専用の待機場所で待ちます。お仕事が入った際にお部屋の用意とお客様のご案内を仲居スタッフが行い、女性は清潔な個室で15分〜60分単位の短時間接客を担当します。
            </p>

            <div className="bg-[#FCFBF8] rounded-xl border border-[#EAE0D5] p-4">
              <p className="font-bold text-xs sm:text-sm text-[#884353] mb-2">
                勤務開始前に必ず確認できること
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#5A4F4B]">
                {preWorkChecks.map((chk) => (
                  <li key={chk} className="flex items-start gap-1.5">
                    <LucideIcon name="Check" size={14} className="text-[#9E5465] shrink-0 mt-0.5" />
                    <span>{chk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 5 Sequential Steps */}
        <div className="space-y-3 mb-9">
          {workSteps.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-[#EAE0D5] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="flex items-center gap-3.5 sm:w-64 shrink-0">
                <div className="w-11 h-11 rounded-xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center shrink-0">
                  <LucideIcon name={item.icon} size={20} />
                </div>
                <div>
                  <span className="block text-[11px] font-bold tracking-wider text-[#9E5465] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-display font-bold text-base text-[#3D3431] leading-snug">
                    {item.title}
                  </h3>
                </div>
              </div>

              <div className="flex-1 sm:border-l sm:border-[#EAE0D5] sm:pl-5">
                <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <a
            href="/job"
            onClick={(e) => {
              e.preventDefault();
              onNavigateJobDetail();
            }}
            id="job-intro-detail-btn"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>仕事内容・1日の流れを詳しく見る</span>
            <LucideIcon name="ArrowRight" size={16} />
          </a>
          <button
            type="button"
            onClick={onCtaclick}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={16} className="fill-white" />
            <span>仕事内容やルールをLINEで質問する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
