/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlogCategoryDef {
  id: string;
  label: string;
  description: string;
  pillarTopic: string;
  workstyleSlug: string;
  relatedCategories: string[];
}

export const BLOG_CATEGORIES: BlogCategoryDef[] = [
  {
    id: 'all',
    label: 'すべての記事',
    description: '信太山新地のお仕事コラムを新着順で一覧表示しています。',
    pillarTopic: 'job',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['beginner', 'job', 'salary', 'shops'],
  },
  {
    id: 'beginner',
    label: '未経験・初めて',
    description: '初めて信太山新地で働く女性向けに、仕事の基本や未経験からの疑問、最初に知っておきたいことを解説しています。',
    pillarTopic: 'beginner',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['job', 'interview', 'faq', 'preparation'],
  },
  {
    id: 'experienced',
    label: '経験者・移籍',
    description: '他店や他エリアで働いた経験がある女性向けに、移籍時の確認事項や条件・環境の違いをまとめています。',
    pillarTopic: 'experienced',
    workstyleSlug: 'high-income',
    relatedCategories: ['shops', 'salary', 'benefits', 'workstyle'],
  },
  {
    id: 'testimonials',
    label: '女性の体験談',
    description: '実際に働いた女性の声や体験談を掲載するカテゴリです（架空の体験談は掲載せず、本人の同意を得た内容のみ掲載します）。',
    pillarTopic: 'workstyle',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['beginner', 'workplace', 'support'],
  },
  {
    id: 'workplace',
    label: '人間関係・職場環境',
    description: 'スタッフや女性同士の関係、待機所の雰囲気、働きやすさに関する疑問にお答えしています。',
    pillarTopic: 'shops',
    workstyleSlug: 'female-staff',
    relatedCategories: ['support', 'shops', 'job'],
  },
  {
    id: 'commute',
    label: '通勤・アクセス',
    description: '信太山新地への行き方、駅からのアクセス、通勤方法や車通勤・終電などの周辺事情を解説しています。',
    pillarTopic: 'dorm',
    workstyleSlug: 'dormitory',
    relatedCategories: ['dorm', 'workstyle', 'benefits'],
  },
  {
    id: 'job',
    label: '仕事内容',
    description: '具体的な仕事内容、1日の流れ、勤務中の過ごし方や接客の基本について分かりやすく説明しています。',
    pillarTopic: 'job',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['beginner', 'hospitality', 'preparation', 'workplace'],
  },
  {
    id: 'salary',
    label: '給料・報酬',
    description: '15分単位の報酬の仕組み、受け取り方法、事前に確認したい条件やお金に関する疑問を整理しています。',
    pillarTopic: 'salary',
    workstyleSlug: 'high-income',
    relatedCategories: ['benefits', 'shops', 'workstyle'],
  },
  {
    id: 'benefits',
    label: '待遇',
    description: '衣装レンタル、送迎、寮、備品・アメニティ、託児相談など実際の待遇条件の確認ポイントをまとめています。',
    pillarTopic: 'salary',
    workstyleSlug: 'dormitory',
    relatedCategories: ['salary', 'dorm', 'commute'],
  },
  {
    id: 'workstyle',
    label: '勤務時間・シフト',
    description: '週1日や短時間勤務、昼シフト・夜シフト、掛け持ちや毎月20日の定休日などシフトの考え方を解説しています。',
    pillarTopic: 'workstyle',
    workstyleSlug: 'weekly-1',
    relatedCategories: ['salary', 'commute', 'beginner'],
  },
  {
    id: 'privacy',
    label: '身バレ・プライバシー',
    description: '店先顔出しなしの待機スタイル、知人や職場に知られない対策、写真・個人情報の取り扱いを説明しています。',
    pillarTopic: 'safety',
    workstyleSlug: 'privacy',
    relatedCategories: ['safety', 'commute', 'shops'],
  },
  {
    id: 'safety',
    label: '安全・トラブル対策',
    description: '働くうえで注意したいこと、困ったときの相談先、トラブルを避けるための確認事項をまとめています。',
    pillarTopic: 'safety',
    workstyleSlug: 'privacy',
    relatedCategories: ['privacy', 'support', 'job'],
  },
  {
    id: 'shops',
    label: 'お店選び',
    description: '応募前に確認したい項目、自分に合ったお店の選び方や比較ポイント、半年ルールなどを紹介しています。',
    pillarTopic: 'shops',
    workstyleSlug: 'consultation',
    relatedCategories: ['support', 'workplace', 'salary', 'quit'],
  },
  {
    id: 'support',
    label: 'サポート',
    description: '応募前のLINE相談や面接時・勤務開始後に受けられるサポート体制について確認できる記事をまとめています。',
    pillarTopic: 'beginner',
    workstyleSlug: 'female-staff',
    relatedCategories: ['beginner', 'safety', 'workplace'],
  },
  {
    id: 'dorm',
    label: '寮・出稼ぎ',
    description: '個室寮の条件や生活環境、遠方からの出稼ぎを検討する際の準備・交通費の確認事項を解説しています。',
    pillarTopic: 'dorm',
    workstyleSlug: 'dormitory',
    relatedCategories: ['benefits', 'commute', 'preparation'],
  },
  {
    id: 'interview',
    label: '応募・面接',
    description: '応募方法、問い合わせや見学の流れ、面接で聞かれることや事前に確認したいポイントを解説しています。',
    pillarTopic: 'flow',
    workstyleSlug: 'consultation',
    relatedCategories: ['preparation', 'beginner', 'faq'],
  },
  {
    id: 'faq',
    label: 'よくある質問',
    description: '初めての方からよく寄せられる疑問や不安に対する簡潔な回答・確認ポイントをまとめています。',
    pillarTopic: 'requirements',
    workstyleSlug: 'consultation',
    relatedCategories: ['beginner', 'interview', 'quit'],
  },
  {
    id: 'hospitality',
    label: '接客テクニック',
    description: '会話の進め方や第一印象、接客時のマナー、無理のない自然なコミュニケーションのコツを紹介しています。',
    pillarTopic: 'job',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['repeat', 'job', 'beauty'],
  },
  {
    id: 'repeat',
    label: 'リピート・指名率UP',
    description: 'お客様に気持ちよく過ごしてもらうための工夫や接客の振り返り、無理のない信頼関係づくりをまとめています。',
    pillarTopic: 'job',
    workstyleSlug: 'high-income',
    relatedCategories: ['hospitality', 'salary', 'beauty'],
  },
  {
    id: 'beauty',
    label: '美容・身だしなみ',
    description: 'メイクやヘアスタイル、清潔感のある服装、香りやスキンケアなど身だしなみの整え方を紹介しています。',
    pillarTopic: 'beginner',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['preparation', 'hospitality', 'job'],
  },
  {
    id: 'preparation',
    label: 'お仕事の準備',
    description: '初出勤までに準備するもの、持ち物チェックリスト、事前確認や初日の流れを分かりやすくまとめています。',
    pillarTopic: 'flow',
    workstyleSlug: 'inexperienced',
    relatedCategories: ['interview', 'beginner', 'beauty'],
  },
  {
    id: 'quit',
    label: '退店・辞め方',
    description: '退店を考えたときの相談方法や伝え方、辞める前に確認したい条件・最終出勤日・精算や返却物の手順を解説しています。',
    pillarTopic: 'shops',
    workstyleSlug: 'consultation',
    relatedCategories: ['salary', 'benefits', 'faq', 'shops'],
  },
];

export const BLOG_CATEGORY_MAP = new Map<string, BlogCategoryDef>(
  BLOG_CATEGORIES.map((c) => [c.id, c])
);

export const RECOMMENDED_ARTICLE_SLUGS: string[] = [
  'shinodayamashinchi-ten-things-to-know-before-working',
  'shinodayamashinchi-job-details-for-beginners',
  'shinodayamashinchi-salary-calculation-system',
  'shinodayamashinchi-beginner-job-selection-checkpoints',
  'shinodayamashinchi-apply-to-start-flow',
  'shinodayamashinchi-pre-apply-anxiety-checklist',
];

export const CATEGORY_PILLAR_ARTICLE_SLUGS: Record<string, string> = {
  interview: 'shinodayamashinchi-trial-guide',
  support: 'shinodayamashinchi-mental-support',
  beginner: 'shinodayamashinchi-beginner-guide',
  salary: 'shinodayamashinchi-salary-system',
  privacy: 'shinodayamashinchi-privacy-guide',
  hospitality: 'shinodayamashinchi-non-alcoholic',
  safety: 'shinodayamashinchi-safety-and-security',
  beauty: 'shinodayamashinchi-kimono-and-makeup',
  workstyle: 'shinodayamashinchi-double-work-lifestyle',
  faq: 'shinodayamashinchi-search-keywords',
  workplace: 'shinodayamashinchi-standby-room-reality',
  repeat: 'shinodayamashinchi-popular-cast-tips',
  experienced: 'shinodayamashinchi-vs-other-night-jobs',
  dorm: 'shinodayamashinchi-dormitory-life-real',
  benefits: 'shinodayamashinchi-slow-hours-guarantee-truth',
  commute: 'commute-access-tennoji-namba-guide',
  job: 'shinodayamashinchi-work-flow-simulation',
  shops: 'shinodayama-street-compare',
  preparation: 'first-day-at-shinodayamashinchi-schedule-flow',
  quit: 'shinodayamashinchi-half-year-rule-quit-guide',
  testimonials: 'shinodayamashinchi-mikaiken-taikendan',
};

export const TOPIC_TO_BLOG_CATEGORY: Record<string, { categoryId: string; label: string }> = {
  job: { categoryId: 'job', label: '仕事内容コラム一覧' },
  salary: { categoryId: 'salary', label: '給料・報酬コラム一覧' },
  benefits: { categoryId: 'benefits', label: '待遇・福利厚生コラム一覧' },
  beginner: { categoryId: 'beginner', label: '未経験・初めてコラム一覧' },
  experienced: { categoryId: 'experienced', label: '経験者・移籍コラム一覧' },
  requirements: { categoryId: 'faq', label: 'よくある質問コラム一覧' },
  flow: { categoryId: 'interview', label: '応募・面接コラム一覧' },
  workstyle: { categoryId: 'workstyle', label: '勤務時間・シフトコラム一覧' },
  shops: { categoryId: 'shops', label: 'お店選びコラム一覧' },
  dorm: { categoryId: 'dorm', label: '寮・出稼ぎコラム一覧' },
  safety: { categoryId: 'privacy', label: '身バレ・安全対策コラム一覧' },
};

export const BLOG_INDEX_SEO = {
  title: '信太山新地 求人・バイトのお仕事コラム｜未経験・給料・仕事内容',
  description:
    '信太山新地の求人やバイトを検討中の女性向け公式お仕事コラム一覧。仕事内容・日払い給料・未経験からの始め方・店先顔出しなしの待機環境・お店選び（半年ルール）・週1日シフト・身バレ対策まで、応募前に知っておきたい情報を分かりやすく詳しく解説します。',
  heroImage: '/images/blog_column_hero_jp.webp',
};
