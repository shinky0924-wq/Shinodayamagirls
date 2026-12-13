/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';
import { trackWorkstyleSelect } from '../analytics';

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
    description: '昼間のみや1日3〜4時間、長期休み中の短期勤務などスケジュール相談の目安をご案内します。',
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
      className="py-16 sm:py-20 bg-white"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            WORKSTYLE GUIDE
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            あなたに合った働き方を見つけよう
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            ご希望の条件や気になっているテーマに合わせて、それぞれの詳しい働き方ガイドページをご覧いただけます。
          </p>
        </div>

        {/* 8 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
          {WORKSTYLE_CARDS.map((card) => (
            <a
              key={card.slug}
              href={`/types/${card.slug}`}
              onClick={(e) => {
                e.preventDefault();
                trackWorkstyleSelect(card.slug, 'home_finder');
                onSelectWorkstyle(card.slug);
              }}
              id={`workstyle-card-${card.slug}`}
              className="group bg-[#FCFBF8] hover:bg-white rounded-2xl border border-[#EAE0D5] hover:border-[#9E5465]/55 p-5 shadow-[0_2px_10px_rgba(61,52,49,0.03)] hover:shadow-[0_6px_18px_rgba(158,84,101,0.09)] transition-all flex flex-col justify-between text-left h-full"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8EFF1] text-[#9E5465] group-hover:bg-[#9E5465] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                    <LucideIcon name={card.icon} size={19} />
                  </div>
                  <span className="font-display font-bold text-xs text-[#9E5465] tabular-nums">
                    {card.number}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-[#3D3431] group-hover:text-[#884353] transition-colors leading-snug mb-2">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#5A4F4B] leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DE] flex items-center justify-end">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9E5465] group-hover:text-[#884353] transition-colors">
                  <span>働き方ガイドを見る</span>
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
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F8EFF1] text-[#884353] font-bold text-xs sm:text-sm border border-[#DFC8CE] transition-colors"
            id="workstyle-finder-all-btn"
          >
            <span>タイプ別・働き方ガイド一覧（全8タイプ）を見る</span>
            <LucideIcon name="ArrowRight" size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
