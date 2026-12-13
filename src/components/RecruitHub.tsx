/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';
import { BLOG_ARTICLES } from '../blogData';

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
    id: 'benefits',
    path: '/benefits',
    number: '03',
    title: '待遇・福利厚生を見る',
    shortTitle: '待遇・福利厚生',
    description: '雑費天引き0円、個室寮・送迎、往復交通費規定支給、衣装無料貸出などの制度を案内しています。',
    icon: 'HeartHandshake',
  },
  {
    id: 'beginner',
    path: '/beginner',
    number: '04',
    title: '未経験者向けガイドを見る',
    shortTitle: '未経験',
    description: '初めてお仕事を探す方が安心して始められるよう、事前準備やよくある不安にお答えします。',
    icon: 'Sparkles',
  },
  {
    id: 'experienced',
    path: '/experienced',
    number: '05',
    title: '経験者向けガイドを見る',
    shortTitle: '経験者',
    description: '他店・他業種からの移籍を検討されている方向けに、待機環境や条件の違いをまとめています。',
    icon: 'Award',
  },
  {
    id: 'requirements',
    path: '/requirements',
    number: '06',
    title: '募集要項・採用条件を見る',
    shortTitle: '募集要項',
    description: '応募資格や必要な本人確認書類、勤務地、採用にあたっての確認事項をご案内します。',
    icon: 'ClipboardList',
  },
  {
    id: 'flow',
    path: '/flow',
    number: '07',
    title: '面接・体験入店の流れを見る',
    shortTitle: '面接・体験入店',
    description: 'LINE相談から見学、お試し勤務、お仕事開始までのステップを順を追って確認できます。',
    icon: 'Calendar',
  },
  {
    id: 'workstyle',
    path: '/workstyle',
    number: '08',
    title: '自由な働き方について見る',
    shortTitle: '働き方',
    description: '週1日や短時間、本業・家庭との両立、毎月20日の定休日などシフトの考え方を解説します。',
    icon: 'Clock',
  },
  {
    id: 'shops',
    path: '/shops',
    number: '09',
    title: '当店が選ばれる理由・半年ルールを見る',
    shortTitle: 'お店選び',
    description: 'お店直接応募と紹介経由の違いや、信太山新地の「半年ルール」を踏まえた安心ポイントを紹介します。',
    icon: 'Store',
  },
  {
    id: 'dorm',
    path: '/dorm',
    number: '10',
    title: '寮・出稼ぎ情報を見る',
    shortTitle: '寮・出稼ぎ',
    description: 'JR信太山駅周辺の個室寮の設備・費用目安や、往復交通費の支給条件をご案内します。',
    icon: 'Home',
  },
  {
    id: 'safety',
    path: '/safety',
    number: '11',
    title: '身バレ・安全対策を見る',
    shortTitle: '身バレ・安全',
    description: '店先顔出しなし・Web写真非掲載・個人情報の厳格管理など、プライバシー保護への取り組みです。',
    icon: 'EyeOff',
  },
  {
    id: 'faq',
    path: '/faq',
    number: '12',
    title: 'よくある質問一覧を見る',
    shortTitle: 'よくある質問',
    description: 'お仕事内容・給料・年齢・面接・寮・プライバシーなど、応募前に多い疑問を網羅しています。',
    icon: 'HelpCircle',
  },
];

const FEATURED_COLUMN_SLUGS = [
  'shinodayamashinchi-beginner-guide',
  'shinodayamashinchi-work-flow-simulation',
  'shinodayamashinchi-salary-system',
  'shinodayamashinchi-double-work-lifestyle',
  'shinodayamashinchi-privacy-guide',
  'shinodayamashinchi-half-year-rule-shop-choice',
  'shinodayamashinchi-cast-relationships-no-factions',
  'shinodayamashinchi-quit-anytime-trial-decline',
  'cast-direct-interview',
];

export default function RecruitHub({
  onScrollToSection,
  onNavigateToArticle,
  onNavigateToBlog,
  onNavigateTopic,
  onNavigateFaq,
  onNavigatePath,
}: RecruitHubProps) {
  const featuredArticles = FEATURED_COLUMN_SLUGS
    .map((slug) => BLOG_ARTICLES.find((a) => !a.noindex && a.slug === slug))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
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
    { path: '/basics', label: '働く前の基礎知識ガイド', icon: 'BookOpenCheck' },
    { path: '/compare', label: '他エリア・他業種との比較を見る', icon: 'Scale' },
    { path: '/interview', label: '採用担当者・スタッフインタビュー', icon: 'Users' },
    { path: '/quick-guide', label: 'キーワード別要点まとめ', icon: 'Compass' },
    { path: '/onayami-guide', label: '働く前の不安・疑問ガイド', icon: 'HelpCircle' },
  ];

  return (
    <section className="py-14 sm:py-16 bg-white" id="recruit-hub">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-9 sm:mb-10">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            DETAIL GUIDES
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#3D3431] leading-snug text-balance mb-2">
            信太山新地求人｜知りたい情報から探せる詳細ガイド
          </h2>
          <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
            トップページをご覧になってさらに詳しく確認したいテーマがあれば、各専門ガイドページからご覧いただけます。
          </p>
        </div>

        {/* 12 Category Directory */}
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
              className="group bg-[#FCFBF8] hover:bg-white rounded-2xl border border-[#EAE0D5] hover:border-[#9E5465]/50 p-4 sm:p-5 flex items-start gap-3.5 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F8EFF1] text-[#9E5465] group-hover:bg-[#9E5465] group-hover:text-white transition-colors flex items-center justify-center shrink-0 mt-0.5">
                <LucideIcon name={topic.icon} size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[#9E5465] tabular-nums mb-0.5">
                  {topic.number}｜{topic.shortTitle}
                </p>
                <h3 className="font-display font-bold text-sm sm:text-[15px] text-[#3D3431] group-hover:text-[#884353] transition-colors mb-1 leading-snug">
                  {topic.title}
                </h3>
                <p className="text-xs text-[#5A4F4B] leading-relaxed line-clamp-2">
                  {topic.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Related Subpage Directory Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-10">
          {relatedLinks.map((lnk) => (
            <a
              key={lnk.path}
              href={lnk.path}
              onClick={(e) => {
                e.preventDefault();
                handleSubLinkClick(lnk.path);
              }}
              className="px-4 py-3 rounded-xl bg-[#FCFBF8] hover:bg-[#F8EFF1] border border-[#EAE0D5] text-xs font-bold text-[#3D3431] hover:text-[#884353] flex items-center justify-between gap-2 transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <LucideIcon name={lnk.icon} size={14} className="text-[#9E5465] shrink-0" />
                <span className="truncate">{lnk.label}</span>
              </span>
              <LucideIcon name="ChevronRight" size={14} className="text-[#9E5465] shrink-0" />
            </a>
          ))}
        </div>

        {/* Featured / Latest Column Articles */}
        {featuredArticles.length > 0 && (
          <div className="rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5] p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#9E5465] uppercase mb-1">
                  COLUMN &amp; GUIDE ARTICLES
                </p>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#3D3431]">
                  未経験・働き方ガイド注目コラム
                </h3>
              </div>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault();
                  if (onNavigateToBlog) onNavigateToBlog();
                  else handleSubLinkClick('/blog');
                }}
                id="hub-blog-all-btn"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#F8EFF1] border border-[#DFC8CE] text-xs font-bold text-[#884353] transition-colors shrink-0"
              >
                <LucideIcon name="BookOpen" size={14} />
                <span>すべてのコラム一覧を見る</span>
                <LucideIcon name="ChevronRight" size={14} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {featuredArticles.map((art) => (
                <a
                  key={art.slug}
                  href={`/blog/${art.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onNavigateToArticle) onNavigateToArticle(art.slug);
                    else handleSubLinkClick(`/blog/${art.slug}`);
                  }}
                  className="bg-white hover:border-[#9E5465]/50 rounded-xl border border-[#EAE0D5] p-4 flex flex-col justify-between transition-colors group"
                >
                  <div>
                    <span className="inline-block text-[10px] font-bold text-[#9E5465] bg-[#F8EFF1] px-2 py-0.5 rounded mb-2">
                      {art.categoryLabel || 'お仕事コラム'}
                    </span>
                    <h4 className="font-bold text-xs sm:text-sm text-[#3D3431] group-hover:text-[#884353] leading-snug mb-1.5 line-clamp-2">
                      {art.title}
                    </h4>
                    <p className="text-[11px] text-[#5A4F4B] leading-relaxed line-clamp-2">
                      {art.summary}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#884353] mt-3">
                    <span>記事を読む</span>
                    <LucideIcon name="ChevronRight" size={12} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
