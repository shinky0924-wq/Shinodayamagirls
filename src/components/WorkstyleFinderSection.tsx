/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface WorkstyleFinderSectionProps {
  onSelectWorkstyle: (slug: string) => void;
  onViewAllWorkstyles: () => void;
}

interface WorkstyleCardItem {
  number: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
}

const WORKSTYLE_CARDS: WorkstyleCardItem[] = [
  {
    number: '01',
    slug: 'inexperienced',
    title: '未経験から始めたい',
    description: '初めての方の事前準備や、1日の流れ・サポート内容を分かりやすくご案内します。',
    icon: 'Sparkles',
  },
  {
    number: '02',
    slug: 'high-income',
    title: '高収入を目指したい',
    description: '15分3,800円〜のコース報酬と、控除なし・日払いの仕組みを確認できます。',
    icon: 'Wallet',
  },
  {
    number: '03',
    slug: 'weekly-1',
    title: '週1日から働きたい',
    description: '本業や学業・ご家庭の予定に合わせて、週1日から無理なく組めるシフト例をご紹介します。',
    icon: 'CalendarDays',
  },
  {
    number: '04',
    slug: 'privacy',
    title: '顔出しなし・身バレ対策',
    description: '店先で待機しない仕組みや、Web写真非掲載・個人情報管理についてご説明します。',
    icon: 'EyeOff',
  },
  {
    number: '05',
    slug: 'short-term',
    title: '短時間・短期で働きたい',
    description: '昼間のみや1日3〜4時間、長期休み中の短期勤務などのご相談ポイントはこちらです。',
    icon: 'Clock',
  },
  {
    number: '06',
    slug: 'female-staff',
    title: '女性スタッフに相談したい',
    description: '専任の女性サポート担当へのご相談方法や、見学・初日のフォロー体制をご案内します。',
    icon: 'MessagesSquare',
  },
  {
    number: '07',
    slug: 'dormitory',
    title: '出稼ぎ・寮付き希望',
    description: 'JR信太山駅周辺の個室寮の目安や、往復交通費の支給条件をご確認いただけます。',
    icon: 'Home',
  },
  {
    number: '08',
    slug: 'consultation',
    title: 'まずは話を聞きたい',
    description: '応募を決める前の質問や、お店見学のみをご希望の方に向けたご案内ページです。',
    icon: 'MessageCircle',
  },
];

export default function WorkstyleFinderSection({
  onSelectWorkstyle,
  onViewAllWorkstyles,
}: WorkstyleFinderSectionProps) {
  return (
    <section
      id="workstyle-finder"
      className="py-16 sm:py-20 bg-[#F7F2EC]/70 border-y border-[#ECE3D8]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            WORKSTYLE GUIDE
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            あなたの希望に合った働き方を探してみませんか？
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            ご希望の条件や不安に思っているテーマから、詳しい解説ページへお進みいただけます。
          </p>
        </div>

        {/* 8 Cards: PC 4 cols, Tablet 2 cols, Mobile 1 col */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {WORKSTYLE_CARDS.map((card) => (
            <a
              key={card.slug}
              href={`/types/${card.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectWorkstyle(card.slug);
              }}
              id={`workstyle-card-${card.slug}`}
              className="group bg-white rounded-2xl border border-[#EFE2E7] p-5 shadow-[0_2px_10px_rgba(166,93,121,0.04)] hover:shadow-[0_6px_18px_rgba(166,93,121,0.1)] hover:border-[#A65D79]/45 transition-all flex flex-col justify-between text-left"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF6F8] border border-[#EFE2E7] text-[#A65D79] group-hover:bg-[#A65D79] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                    <LucideIcon name={card.icon} size={20} />
                  </div>
                  <span className="font-display font-bold text-xs text-[#A65D79] tabular-nums">
                    {card.number}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-[#333333] group-hover:text-[#A65D79] transition-colors leading-snug mb-2">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#555555] leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#FAF2F5] flex items-center justify-end">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A65D79] group-hover:text-[#E85B91] transition-colors">
                  <span>詳しく見る</span>
                  <LucideIcon
                    name="ChevronRight"
                    size={14}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </span>
              </div>
            </a>
          ))}
        </div>

        {/* All Workstyles Link */}
        <div className="mt-8 text-center">
          <a
            href="/types"
            onClick={(e) => {
              e.preventDefault();
              onViewAllWorkstyles();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-bold text-xs sm:text-sm border border-[#E2CED6] transition-colors"
            id="workstyle-finder-all-btn"
          >
            <span>働き方ガイド一覧（全8タイプ）を見る</span>
            <LucideIcon name="ArrowRight" size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
