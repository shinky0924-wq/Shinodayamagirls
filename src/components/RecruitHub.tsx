/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface RecruitHubProps {
  onScrollToSection: (sectionId: string) => void;
  onNavigateToArticle?: (slug: string) => void;
  onNavigateToBlog?: (category?: string) => void;
  onNavigateCompare?: (categorySlug?: string) => void;
  onNavigateTopic?: (topicId: string) => void;
  onNavigateFaq?: () => void;
  onNavigatePath?: (path: string) => void;
}

export interface HubTopicItem {
  id: string;
  path: string;
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
}

export const HUB_TOPIC_ITEMS: HubTopicItem[] = [
  {
    id: 'job',
    path: '/job',
    number: '01',
    title: '仕事内容を詳しく見る',
    shortTitle: '仕事内容',
    description: '接客の手順、待機スペースでの過ごし方、仲居さんのフォロー体制などを解説しています。',
    icon: 'Coffee',
  },
  {
    id: 'salary',
    path: '/salary',
    number: '02',
    title: 'お給料・報酬の仕組みを見る',
    shortTitle: '給料・待遇',
    description: '15分ごとのコース報酬や保証制度、日払い条件、控除の有無について説明しています。',
    icon: 'Coins',
  },
  {
    id: 'beginner',
    path: '/beginner',
    number: '03',
    title: '未経験者向けガイドを見る',
    shortTitle: '未経験',
    description: '初めてお仕事を探す方が安心して始められるよう、事前準備やよくある不安にお答えします。',
    icon: 'Sparkles',
  },
  {
    id: 'experienced',
    path: '/experienced',
    number: '04',
    title: '経験者向けガイドを見る',
    shortTitle: '経験者',
    description: '他店・他業種からの移籍を検討されている方向けに、待機環境や条件の違いをまとめています。',
    icon: 'Award',
  },
  {
    id: 'requirements',
    path: '/requirements',
    number: '05',
    title: '募集要項・採用条件を見る',
    shortTitle: '募集要項',
    description: '応募資格や必要な本人確認書類、勤務地、採用にあたっての確認事項をご案内します。',
    icon: 'ClipboardList',
  },
  {
    id: 'flow',
    path: '/flow',
    number: '06',
    title: '面接・体験入店の流れを見る',
    shortTitle: '面接・体験入店',
    description: 'LINE相談から見学、お試し勤務、お仕事開始までのステップを順を追って確認できます。',
    icon: 'Calendar',
  },
  {
    id: 'workstyle',
    path: '/workstyle',
    number: '07',
    title: '自由な働き方について見る',
    shortTitle: '働き方',
    description: '週1日や短時間、本業・家庭との両立、毎月20日の定休日などシフトの考え方を解説します。',
    icon: 'Clock',
  },
  {
    id: 'shops',
    path: '/shops',
    number: '08',
    title: '当店が選ばれる理由・半年ルールを見る',
    shortTitle: 'お店選び',
    description: 'お店直接応募と紹介経由の違いや、信太山新地の「半年ルール」を踏まえた安心ポイントを紹介します。',
    icon: 'Store',
  },
  {
    id: 'dorm',
    path: '/dorm',
    number: '09',
    title: '寮・出稼ぎ情報を見る',
    shortTitle: '寮・出稼ぎ',
    description: 'JR信太山駅周辺の個室寮の設備・費用目安や、往復交通費の支給条件をご案内します。',
    icon: 'Home',
  },
  {
    id: 'safety',
    path: '/safety',
    number: '10',
    title: '身バレ・安全対策を見る',
    shortTitle: '身バレ・安全',
    description: '店先顔出しなし・Web写真非掲載・個人情報の厳格管理など、プライバシー保護への取り組みです。',
    icon: 'EyeOff',
  },
  {
    id: 'faq',
    path: '/faq',
    number: '11',
    title: 'よくある質問（全66問）を見る',
    shortTitle: 'よくある質問',
    description: 'お仕事内容・給料・年齢・面接・寮・プライバシーなど、応募前に多い疑問を網羅しています。',
    icon: 'HelpCircle',
  },
  {
    id: 'blog',
    path: '/blog',
    number: '12',
    title: 'お役立ち情報・コラムを見る',
    shortTitle: 'お仕事コラム',
    description: '信太山新地の働き方や業界の知識、スタッフのQ&Aなど役立つ解説記事を掲載しています。',
    icon: 'BookOpen',
  },
];

export default function RecruitHub({
  onScrollToSection,
  onNavigateToBlog,
  onNavigateTopic,
  onNavigateFaq,
  onNavigatePath,
}: RecruitHubProps) {
  const handleCardClick = (item: HubTopicItem) => {
    if (item.id === 'faq') {
      if (onNavigateFaq) onNavigateFaq();
      else onScrollToSection('top-faq');
    } else if (item.id === 'blog') {
      if (onNavigateToBlog) onNavigateToBlog();
      else onScrollToSection('jobs');
    } else if (onNavigateTopic) {
      onNavigateTopic(item.id);
    } else {
      onScrollToSection('jobs');
    }
  };

  const handleSubLinkClick = (path: string) => {
    if (onNavigatePath) {
      onNavigatePath(path);
    } else {
      window.location.href = path;
    }
  };

  const relatedLinks = [
    { path: '/compare', label: '他エリア・他業種との比較を見る', icon: 'Scale' },
    { path: '/interview', label: '採用担当者・スタッフインタビュー', icon: 'Users' },
    { path: '/quick-guide', label: 'キーワード別要点まとめ', icon: 'Compass' },
    { path: '/onayami-guide', label: '働く前の不安・疑問ガイド', icon: 'HelpCircle' },
  ];

  return (
    <section className="py-14 sm:py-16 bg-[#F7F2EC]/65 border-t border-[#E9DFD4]" id="recruit-hub">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-9 sm:mb-10">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            RECRUIT GUIDE
          </p>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#333333] leading-snug mb-2 text-balance">
            テーマ別の詳細ガイド・関連ページ
          </h2>
          <p className="text-xs sm:text-sm text-[#555555] leading-relaxed text-pretty">
            さらに詳しく知りたいテーマがある場合は、各専門ガイドページもあわせてご覧ください。
          </p>
        </div>

        {/* Clean Compact Icon & Link Directory (Zero Duplicate Old Images) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 mb-6">
          {HUB_TOPIC_ITEMS.map((topic) => (
            <a
              key={topic.id}
              id={`hub-topic-${topic.id}`}
              href={topic.path}
              onClick={(e) => {
                e.preventDefault();
                handleCardClick(topic);
              }}
              className="group bg-white rounded-2xl border border-[#EFE2E7] hover:border-[#A65D79]/50 p-4 sm:p-5 flex items-start gap-3.5 transition-all shadow-[0_2px_8px_rgba(166,93,121,0.03)] hover:shadow-[0_4px_14px_rgba(166,93,121,0.09)]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FFF6F8] border border-[#EFE2E7] text-[#A65D79] group-hover:bg-[#A65D79] group-hover:text-white transition-colors flex items-center justify-center shrink-0 mt-0.5">
                <LucideIcon name={topic.icon} size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[#A65D79] tabular-nums mb-0.5">
                  {topic.number}｜{topic.shortTitle}
                </p>
                <h3 className="font-display font-bold text-sm sm:text-[15px] text-[#333333] group-hover:text-[#A65D79] transition-colors mb-1 leading-snug">
                  {topic.title}
                </h3>
                <p className="text-xs text-[#666666] leading-relaxed line-clamp-2">
                  {topic.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Related Subpage Directory Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {relatedLinks.map((lnk) => (
            <a
              key={lnk.path}
              href={lnk.path}
              onClick={(e) => {
                e.preventDefault();
                handleSubLinkClick(lnk.path);
              }}
              className="px-4 py-3 rounded-xl bg-white hover:bg-[#FFF6F8] border border-[#E9DFD4] text-xs font-bold text-[#333333] hover:text-[#A65D79] flex items-center justify-between gap-2 transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <LucideIcon name={lnk.icon} size={14} className="text-[#A65D79] shrink-0" />
                <span className="truncate">{lnk.label}</span>
              </span>
              <LucideIcon name="ChevronRight" size={14} className="text-[#A65D79] shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
