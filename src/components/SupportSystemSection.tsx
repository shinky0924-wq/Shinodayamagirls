/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface SupportSystemSectionProps {
  onCtaclick: () => void;
}

interface SupportItem {
  number: string;
  title: string;
  responder: string;
  icon: string;
  body: string;
}

const SUPPORT_ITEMS: SupportItem[] = [
  {
    number: '01',
    title: '応募前の疑問への対応',
    responder: '担当：女性サポートスタッフ（公式LINE）',
    icon: 'MessageCircle',
    body: '応募を決める前の段階から、仕事内容・お給料の仕組み・待機方法・待遇について女性スタッフが丁寧にお答えします。匿名での質問や条件確認のみでも歓迎しています。',
  },
  {
    number: '02',
    title: '仕事内容の説明',
    responder: '担当：採用担当者・現場仲居スタッフ',
    icon: 'BookOpen',
    body: 'ご見学・面談時および勤務開始前に、出勤から退勤までの手順、接客範囲、禁止事項、安全・衛生面のルール（避妊具着用厳守等）を分かりやすく説明します。',
  },
  {
    number: '03',
    title: '勤務条件の確認',
    responder: '担当：採用担当者（事前確認徹底）',
    icon: 'FileCheck2',
    body: '報酬基準・受取方法・保証制度の対象要件・天引きの有無・寮や送迎の適用条件などを曖昧にせず、勤務を始める前に書面と口頭で確認いただけるようにしています。',
  },
  {
    number: '04',
    title: '働き方についての相談',
    responder: '担当：女性サポートスタッフ・シフト管理担当',
    icon: 'CalendarDays',
    body: '「週1日から始めたい」「日中の短時間だけ働きたい」「本業や家庭と両立したい」「短期・寮利用で働きたい」など、一人ひとりの状況に合わせて無理のない日程を相談できます。',
  },
  {
    number: '05',
    title: '勤務開始後の相談窓口',
    responder: '担当：女性サポートスタッフ・仲居スタッフ',
    icon: 'HeartHandshake',
    body: '働き始めたあとも、シフト調整や体調面の相談、お客様対応で気になったこと、職場環境に関するお悩みがあれば、いつでも現場スタッフやLINE窓口へ相談できる体制を整えています。',
  },
];

export default function SupportSystemSection({ onCtaclick }: SupportSystemSectionProps) {
  return (
    <section
      id="support"
      className="py-16 sm:py-20 bg-[#F5EFE8]/65 border-y border-[#EAE0D5]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            SUPPORT SYSTEM
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            女性が安心して働けるようにサポートします
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            「誰に、どのような内容を相談できるのか」が事前に分かるよう、応募前から勤務開始後までのサポート体制をご案内します。
          </p>
        </div>

        {/* Visual Showcase + Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center bg-white rounded-2xl border border-[#EAE0D5] p-5 sm:p-7 mb-8 shadow-[0_2px_12px_rgba(61,52,49,0.03)]">
          <div className="lg:col-span-5">
            <figure className="rounded-xl overflow-hidden bg-[#F5EFE8] border border-[#EAE0D5]">
              <img
                src="/images/support_consultation_new.webp"
                alt="落ち着いた相談スペースで女性が安心して条件を確認しているイメージ"
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="w-full h-auto aspect-[4/3] object-cover"
              />
            </figure>
            <p className="text-[11px] text-[#786B66] mt-2">
              ※画像はサポート・事前相談の雰囲気イメージです。
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#3D3431]">
              お店が直接対応するからこそ、条件確認も相談もスムーズです
            </h3>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
              外部の仲介会社を挟まずお店が直接採用・ご案内を行っているため、「事前説明と実際の条件が違う」という食い違いが起きないよう、採用担当・女性スタッフ・現場の仲居スタッフが責任をもってサポートします。
            </p>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
              初めての方ほど小さな疑問が残りやすいものですが、どんな些細なことでも事前に確認したうえでご判断いただけます。
            </p>
          </div>
        </div>

        {/* 5 Support Stages */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch mb-9">
          {SUPPORT_ITEMS.map((item, idx) => (
            <article
              key={item.number}
              className={`bg-white rounded-2xl border border-[#EAE0D5] p-6 flex flex-col justify-between h-full ${
                idx === 4 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center shrink-0">
                    <LucideIcon name={item.icon} size={19} />
                  </div>
                  <span className="font-display font-bold text-xs text-[#9E5465] tabular-nums">
                    {item.number}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-[#3D3431] mb-1.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[11px] font-bold text-[#884353] mb-2.5">
                  {item.responder}
                </p>
                <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Consultation CTA */}
        <div className="text-center">
          <button
            type="button"
            onClick={onCtaclick}
            id="support-line-cta"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={16} className="fill-white" />
            <span>サポート担当にLINEで相談する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
