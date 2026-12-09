/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface BenefitsOverviewSectionProps {
  onCtaclick: () => void;
  onNavigateBenefits?: () => void;
}

export default function BenefitsOverviewSection({
  onCtaclick,
  onNavigateBenefits,
}: BenefitsOverviewSectionProps) {
  const benefitItems = [
    {
      number: '01',
      title: '寮・住まい（JR信太山駅近く）',
      icon: 'Home',
      body: '遠方からの勤務や一人暮らしをご希望の方向けに、JR信太山駅周辺エリアに家具・家電付きの個室マンション寮をご用意しています（日額0〜2,000円目安）。入居可能なタイミングや光熱費・利用条件は事前にご説明します。',
    },
    {
      number: '02',
      title: '送迎・交通サポート',
      icon: 'Car',
      body: 'JR阪和線「信太山駅」周辺からの送迎、専用駐車場（お車・バイク通勤可）、規定に基づく往復交通費支給のご相談に対応しています。利用可能な時間帯や対象条件も面接前に確認できます。',
    },
    {
      number: '03',
      title: '衣装の無料貸出',
      icon: 'Shirt',
      body: '勤務時に着用する衣装や館内着は無料で貸し出しています。ご自身で特別な衣装を購入する必要がなく、私服のまま手ぶらで通勤・退勤していただけます。',
    },
    {
      number: '04',
      title: '貸出品・アメニティ',
      icon: 'PackageCheck',
      body: '清潔なバスタオル・フェイスタオル、衛生用品、基本的なスキンケア用品やドライヤー等の身だしなみ用品をご用意しています。',
    },
    {
      number: '05',
      title: '勤務時のサポート',
      icon: 'Users',
      body: 'お客様のご案内や時間管理、客室の準備・片付けはすべて仲居スタッフが担当します。待機中や勤務中の疑問も女性サポート担当や現場スタッフにすぐ相談できます。',
    },
    {
      number: '06',
      title: 'その他の待遇・制度',
      icon: 'HeartHandshake',
      body: '提携託児所・託児費用サポートのご相談、ご希望に合わせた事前見学・お試し勤務（当日現金払い）、完全自由出勤制（出勤ノルマ・罰金なし）など、働きやすさに配慮した制度を整えています。',
    },
  ];

  return (
    <section
      id="benefits"
      className="py-16 sm:py-20 bg-[#F5EFE8]/65 border-y border-[#EAE0D5]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            BENEFITS &amp; WELFARE
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            信太山新地は週1日・顔出しなしで働ける？待遇・寮・サポート
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            週1日や短時間から相談でき、店先での顔見せやWeb写真掲載はありません。個室寮・送迎・無料貸出衣装・仲居サポートなど、働きやすさを支える待遇をわかりやすくご案内しています。
          </p>
        </div>

        {/* Visual Showcase + Summary Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center bg-white rounded-2xl border border-[#EAE0D5] p-5 sm:p-7 mb-8 shadow-[0_2px_12px_rgba(61,52,49,0.03)]">
          <div className="lg:col-span-5">
            <figure className="rounded-xl overflow-hidden bg-[#F5EFE8] border border-[#EAE0D5]">
              <img
                src="/images/benefits_amenities_new.webp"
                alt="清潔なタオルや無料貸出衣装、アメニティ類のイメージ"
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="w-full h-auto aspect-[4/3] object-cover"
              />
            </figure>
            <p className="text-[11px] text-[#786B66] mt-2">
              ※画像は備品・衣装・アメニティのイメージ素材です。
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#3D3431]">
              手ぶらで通える設備と、暮らしの事情に合わせた柔軟な制度
            </h3>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
              衣装代や雑費の自己負担がないことに加え、JR信太山駅周辺の個室寮や駅送迎、託児サポートなど、遠方からの短期勤務やご家庭との両立を検討される方に必要な待遇をご案内しています。
            </p>
            <p className="text-xs text-[#786B66] leading-relaxed bg-[#FCFBF8] rounded-xl border border-[#EAE0D5] px-4 py-3">
              ※各待遇（寮費目安・交通費支給規定・託児補助・送迎時間等）の対象条件や詳細ルールは、実際にご利用いただける内容に合わせて応募前または面接時に明確にお伝えします。
            </p>
          </div>
        </div>

        {/* 6 Benefit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch mb-9">
          {benefitItems.map((item) => (
            <article
              key={item.number}
              className="bg-white rounded-2xl border border-[#EAE0D5] p-6 flex flex-col h-full"
            >
              <div className="flex items-center justify-between gap-3 mb-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center shrink-0">
                  <LucideIcon name={item.icon} size={19} />
                </div>
                <span className="font-display font-bold text-xs text-[#9E5465] tabular-nums">
                  {item.number}
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-[#3D3431] mb-2 leading-snug">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed flex-1">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {/* Consultation CTA & Detail Link */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          {onNavigateBenefits && (
            <a
              href="/benefits"
              onClick={(e) => {
                e.preventDefault();
                onNavigateBenefits();
              }}
              id="benefits-overview-detail-btn"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>待遇・福利厚生の詳しいページを見る</span>
              <LucideIcon name="ArrowRight" size={16} />
            </a>
          )}
          <button
            type="button"
            onClick={onCtaclick}
            id="benefits-line-cta"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={16} className="fill-white" />
            <span>寮や送迎・待遇の条件をLINEで確認する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
