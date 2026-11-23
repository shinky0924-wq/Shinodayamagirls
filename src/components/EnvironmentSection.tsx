/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface EnvironmentSectionProps {
  onCtaclick: () => void;
}

interface EnvironmentItem {
  title: string;
  image: string;
  captionLabel: string;
  description: string;
}

const ENVIRONMENT_ITEMS: EnvironmentItem[] = [
  {
    title: '店舗外観',
    image: '/images/env_01_exterior_street.webp',
    captionLabel: '※エリア・店舗外観のイメージ画像（実際の店舗とは異なります）',
    description:
      '大阪府和泉市の落ち着いた旅館エリア内に位置しています。目立つネオン看板や通り沿いでの呼び込みはなく、出退勤時も周囲の目を気にせず通いやすい環境です。',
  },
  {
    title: '客室・室内',
    image: '/images/env_02_guest_room.webp',
    captionLabel: '※客室・室内のイメージ画像（実際の室内とは異なります）',
    description:
      '接客を行う旅館内の個室スペースです。清潔さを保つため、使用後の片付けや清掃・シーツ交換はすべて仲居スタッフが担当しています。',
  },
  {
    title: '待機場所',
    image: '/images/env_03_waiting_space.webp',
    captionLabel: '※待機場所のイメージ画像（実際の設備とは異なります）',
    description:
      '店先に座って顔を出すのではなく、空調やWi-Fiが整った待機所（スタンドまたは旅館内の待機スペース）で過ごしながらご案内を待ちます。',
  },
  {
    title: '設備',
    image: '/images/env_04_amenities_shower.webp',
    captionLabel: '※設備・アメニティのイメージ画像（実際の設備とは異なります）',
    description:
      'シャワー室、清潔なタオル類、無料貸出衣装、衛生用品・基本的なアメニティを用意しています。実際にご利用いただける設備は見学時にご確認ください。',
  },
  {
    title: '寮・住環境',
    image: '/images/env_05_dorm_room.webp',
    captionLabel: '※寮・住環境のイメージ画像（実際の間取りとは異なります）',
    description:
      '遠方からの勤務方向けに、JR信太山駅周辺エリアで家具・家電付きの個室寮をご案内しています（日額0〜2,000円目安）。入居可能なタイミングや設備条件は事前にご説明します。',
  },
  {
    title: 'アクセス',
    image: '/images/env_06_station_access.webp',
    captionLabel: '※駅周辺・通勤路のイメージ画像（実際の街並みとは異なります）',
    description:
      '最寄り駅はJR阪和線「信太山駅」で、駅から徒歩約5分です。事前見学の際の駅での合流や送迎・専用駐車場についても事前にご相談いただけます。',
  },
];

export default function EnvironmentSection({ onCtaclick }: EnvironmentSectionProps) {
  return (
    <section id="environment" className="py-16 sm:py-20 bg-white">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            ENVIRONMENT
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            実際に働く環境をご紹介
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            外観・室内・待機場所・設備・寮（JR信太山駅周辺）・アクセスについて、事前の目安をご紹介します。
          </p>
          <p className="text-[11px] sm:text-xs text-[#666666] mt-1.5">
            ※掲載画像はプライバシー保護と誤認防止のためイメージ素材を使用しています。実際の建物・待機所・設備は事前見学にて直接ご確認いただけます。
          </p>
        </div>

        {/* 6 Environment Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-8">
          {ENVIRONMENT_ITEMS.map((item) => (
            <figure
              key={item.title}
              className="bg-[#FFF6F8]/50 rounded-2xl overflow-hidden border border-[#EFE2E7] flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] bg-[#F7F2EC] overflow-hidden">
                  <img
                    src={item.image}
                    alt={`${item.title}のイメージ`}
                    width={720}
                    height={405}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-medium px-2 py-0.5 rounded">
                    ※イメージ画像
                  </span>
                </div>
                <div className="p-4 sm:p-5">
                  <p className="text-[11px] font-medium text-[#85465F] mb-1">
                    {item.captionLabel}
                  </p>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#333333] mb-2">
                    {item.title}
                  </h3>
                  <figcaption className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                    {item.description}
                  </figcaption>
                </div>
              </div>
            </figure>
          ))}
        </div>

        {/* Tour invitation */}
        <div className="bg-[#F7F2EC] rounded-2xl p-5 sm:p-6 border border-[#E9DFD4] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="font-display font-bold text-sm sm:text-base text-[#333333] mb-1">
              応募を決める前に、実際の館内や待機場所を見学できます
            </p>
            <p className="text-xs sm:text-sm text-[#555555]">
              イメージ画像だけでなく、実物の室内や清潔さを直接見てからご判断いただけます。
            </p>
          </div>
          <button
            type="button"
            onClick={onCtaclick}
            className="shrink-0 w-full sm:w-auto px-5 py-3 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-xs sm:text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="Calendar" size={16} />
            <span>お店見学についてLINEで相談する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
