/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, lazy, Suspense } from 'react';
import LucideIcon from './LucideIcon';
import { TOPIC_CLUSTERS, TopicClusterData } from '../topicClusterData';
import { BLOG_ARTICLES } from '../blogData';
const SalaryPageContent = lazy(() => import('./SalaryPageContent'));
const BenefitsPageContent = lazy(() => import('./BenefitsPageContent'));
const JobPageContent = lazy(() => import('./JobPageContent'));
const SalaryBenefitsPageContent = lazy(() => import('./SalaryBenefitsPageContent'));
const BeginnerPageContent = lazy(() => import('./BeginnerPageContent'));
const ExperiencedPageContent = lazy(() => import('./ExperiencedPageContent'));
const RequirementsPageContent = lazy(() => import('./RequirementsPageContent'));
const FlowPageContent = lazy(() => import('./FlowPageContent'));
const WorkstyleFiveStylesSection = lazy(() => import('./WorkstyleFiveStylesSection'));
const WorkstylePageContent = lazy(() => import('./WorkstylePageContent'));
const ShopsPageContent = lazy(() => import('./ShopsPageContent'));
const DormPageContent = lazy(() => import('./DormPageContent'));
const SafetyPageContent = lazy(() => import('./SafetyPageContent'));
import TopicClusterBottomNav from './TopicClusterBottomNav';
import { getStoredSiteContent } from '../siteContent';
import { updatePageSeo, getIsoLastUpdated, buildSchemaImageObject } from '../seo';
import { trackFaqOpen } from '../analytics';

interface TopicClusterPageProps {
  topicId: string;
  onNavigateHome: () => void;
  onNavigateTopic: (topicId: string) => void;
  onNavigateBlog: (slug?: string) => void;
  onNavigateBlogCategory?: (catId: string) => void;
  onNavigateFaq: () => void;
  onNavigatePath?: (path: string) => void;
  onCtaclick: () => void;
  onInjectedScroll?: (msg: string) => void;
  onNavigateCompare?: () => void;
}

// Topic-specific visual enhancement assets for preventing bounce and engaging visitors
const TOPIC_VISUAL_ASSETS: Record<string, {
  secondaryImage: string;
  imageCaption: string;
  reassuranceTags: string[];
  icon: string;
  accentBg: string;
}> = {
  job: {
    secondaryImage: '/images/env_02_guest_room.webp',
    imageCaption: '店先顔見せなし・待機所（スタンド・旅館）待機（画像はイメージです）',
    reassuranceTags: ['店先顔見せ一切なし', '待機所（スタンド・旅館）待機', '15分〜短時間接客', '絶対ゴム着用厳守', '部屋掃除不要'],
    icon: 'HeartHandshake',
    accentBg: 'from-emerald-50 via-white to-teal-50/30',
  },
  salary: {
    secondaryImage: '/images/benefits_amenities_new.webp',
    imageCaption: '全額即日現金手渡し・引かれ物一切ゼロ・安心の厚待遇',
    reassuranceTags: ['15分3,800円〜高額支給', '退勤時全額現金手渡し', '天引き・雑費完全ゼロ', '最低保証制度あり（条件あり）', '個室マンション寮・交通費規定支給'],
    icon: 'Coins',
    accentBg: 'from-amber-50 via-white to-orange-50/30',
  },
  benefits: {
    secondaryImage: '/images/env_02_guest_room.webp',
    imageCaption: '手ぶら出勤OK・衣装無料レンタル・待機所（スタンド・旅館）待機',
    reassuranceTags: ['雑費天引き完全0円', '家具家電付き個室寮', '往復交通費規定支給', '提携託児所相談可', '店先顔出しなし'],
    icon: 'HeartHandshake',
    accentBg: 'from-pink-50 via-white to-rose-50/30',
  },
  beginner: {
    secondaryImage: '/images/support_consultation_new.webp',
    imageCaption: '未経験スタートの女性が多数・女性スタッフが親身に伴走（画像はイメージです）',
    reassuranceTags: ['未経験歓迎・サポート充実', '履歴書不要・私服手ぶら面接', '営業活動・写真公開一切なし', '20代〜40代幅広く相談可'],
    icon: 'Sparkles',
    accentBg: 'from-rose-50 via-white to-pink-50/30',
  },
  experienced: {
    secondaryImage: '/images/hero_woman_search_sp.webp',
    imageCaption: '他業種からの移籍相談歓迎・営業連絡や写真公開のストレスから解放',
    reassuranceTags: ['Webパネル写真なし', '営業LINE一切不要', 'お風呂掃除などの肉体労働ゼロ', '高水準バック100%支給'],
    icon: 'Award',
    accentBg: 'from-purple-50 via-white to-indigo-50/30',
  },
  requirements: {
    secondaryImage: '/images/job_flow_welcome_new.webp',
    imageCaption: '顔写真付き身分証明書1点のみでOK・住民票は必須ではありません',
    reassuranceTags: ['20歳以上の女性限定', '履歴書一切不要', '顔写真付き身分証のみでOK', '私服で手ぶら見学OK'],
    icon: 'ClipboardList',
    accentBg: 'from-blue-50 via-white to-cyan-50/30',
  },
  flow: {
    secondaryImage: '/images/env_04_amenities_shower.webp',
    imageCaption: '応募〜面接・即日体験入店〜お給料手渡しまで最短当日に完結',
    reassuranceTags: ['公式LINEで即予約', '駅までお迎え送迎あり', '衣装・アメニティ完全無料', '体入終了後に全額日払い'],
    icon: 'Calendar',
    accentBg: 'from-rose-50 via-white to-amber-50/30',
  },
  workstyle: {
    secondaryImage: '/images/env_03_waiting_space.webp',
    imageCaption: '10:00〜24:00完全自由出勤制・週1日・短時間・週末のみ自由自在',
    reassuranceTags: ['完全自由シフト制', '週1日・短時間OK', '昼シフト・夜シフト選択自由', '長期休暇・旅行OK'],
    icon: 'Clock',
    accentBg: 'from-orange-50 via-white to-rose-50/30',
  },
  shops: {
    secondaryImage: '/images/env_01_exterior_street.webp',
    imageCaption: '信太山新地屈指の直営老舗旅館・店先顔見せなしの安心環境（画像はイメージです）',
    reassuranceTags: ['老舗旅館直営店', 'オートロック・警備万全', '冷暖房・Wi-Fi完備の待機所', '無料レンタル衣装充実'],
    icon: 'Building2',
    accentBg: 'from-emerald-50 via-white to-cyan-50/30',
  },
  dorm: {
    secondaryImage: '/images/dorm_main_studio_1794374510330.webp',
    imageCaption: '信太山駅近辺の個室寮・清潔な生活環境・出稼ぎ・遠方からの応募歓迎',
    reassuranceTags: ['信太山駅近辺の個室寮', '家具・家電・生活設備完備', '遠方からの応募歓迎', '交通費・移動費相談可能'],
    icon: 'Home',
    accentBg: 'from-pink-50 via-white to-rose-50/30',
  },
  safety: {
    secondaryImage: '/images/privacy_ryokan_room_1794375281070.webp',
    imageCaption: '落ち着いた和風のイメージ・店先顔見せなし・プライバシーに配慮した環境',
    reassuranceTags: ['店先顔見せなし', '待機所（スタンド・旅館）待機', '源氏名管理', '女性スタッフ相談窓口'],
    icon: 'ShieldCheck',
    accentBg: 'from-rose-50 via-white to-purple-50/30',
  },
};

const ADVISOR_TOPIC_INSIGHTS: Record<string, { advice: string; focus: string }> = {
  job: {
    advice: "信太山新地の最大の特徴は『店先での顔見せが一切ない』点です。飛田新地のように通りに座る必要がなく、待機所（スタンドまたは旅館）でスマホを見ながら待機でき、仲居さんの呼び出しで客室へ向かいます。15分単位の短時間コースが中心で、お茶出しやお酒の接待・部屋掃除も不要なため、未経験の方でも無理なく続けられます。",
    focus: "顔見せなし・待機所（スタンド・旅館）待機"
  },
  salary: {
    advice: "15分コース3,800円〜、30分7,600円〜と明確で、条件に応じた時給1万円保証や日給保証制度もご用意しています（適用条件は面接時に事前ご説明）。稼いだ報酬は退勤時に全額手渡し日払い。厚生費や衣装代の理不尽な天引きはありません。",
    focus: "15分3,800円〜・全額日払い"
  },
  benefits: {
    advice: "家電付きのワンルーム個室寮や託児所補助、送迎、そして毎月20日の一斉定休日など、女性がストレスフリーで続けられる待遇を整えています。営業LINEやお酒の強要も禁止されているので、プライベートとの切り替えがとても楽ですよ。",
    focus: "毎月20日定休日・個室寮相談可"
  },
  beginner: {
    advice: "在籍女性の多くが未経験スタートです。専任の仲居さんがお部屋への案内から時間管理まで横でしっかりサポートしてくれるので、1人で不安になる場面がありません。私服手ぶらでの見学や、その日だけの体験入店から気軽に試してみてくださいね。",
    focus: "未経験多数・仲居常駐サポート"
  },
  experienced: {
    advice: "キャバクラや他店で『同伴・ノルマ・営業LINE』に疲れて移籍してきたキャストが多数活躍しています。信太山新地では客との連絡先交換が規約で禁止されているため、休日に出勤催促されるストレスがありません。これまでの経験を活かして効率よく働けます。",
    focus: "営業LINE禁止・移籍相談歓迎"
  },
  requirements: {
    advice: "採用基準は『20歳以上の女性』であること。容姿やスタイルの厳しい審査はなく、清潔感や礼儀正しさ、自然な笑顔を大切にしています。20代はもちろん、30代・40代の女性も幅広くご相談いただけます。",
    focus: "20歳以上・人柄重視採用"
  },
  flow: {
    advice: "応募から面接、体験入店まで即日対応可能です。履歴書は一切不要で、私服のまま手ぶらでお越しいただけます。駅までの無料送迎があり、面接後『合わない』と思ったらその場で辞退しても問題ありませんので安心してください。",
    focus: "履歴書不要・即日日払い体入"
  },
  workstyle: {
    advice: "完全自由出勤制なので、週1日・月数回・土日のみの出勤でも大歓迎。ノルマや罰金はありません。学生さんのテスト期間やOLさんの本業繁忙期、ママさんの学校行事に合わせてシフトをご自身のペースで調整できます。",
    focus: "完全自由シフト・週1日〜OK"
  },
  shops: {
    advice: "信太山新地ではお店（旅館店舗）によって集客力や雰囲気が違います。またエリアの慣習として一度お店に入ると他店への移籍が半年間制限される【半年ルール】があるため、最初のお店選びはとても大切です。老舗直営の当店は安定した集客力と常連様が多く、初めての方も初日から安心してお仕事ができます。",
    focus: "集客力と半年ルール"
  },
  dorm: {
    advice: "信太山駅近辺の個室寮をご案内しています。ベッドや収納、冷暖房など実際の設備や生活環境、寮費・光熱費などの費用面も事前にすべてご説明します。遠方からの移動費や交通費の支給、出稼ぎの期間なども丁寧にご相談に乗りますので、まずはお気軽にLINEでご相談くださいね。",
    focus: "信太山駅近辺の寮・遠方応募歓迎"
  },
  safety: {
    advice: "身バレやプライバシーへの不安はとても自然なことです。当店では店先での顔見せがなく待機所（スタンドまたは旅館）で待機できるほか、源氏名の使用や生活圏と重ならない通勤方法など、身近な人に知られるリスクを減らすための工夫を一緒に考えます。困ったときは女性スタッフにいつでもご相談ください。",
    focus: "プライバシー配慮・相談対応"
  },
  faq: {
    advice: "求人に関する疑問や不安は、どんな小さなことでも公式LINEで私あおいに直接メッセージしてください。『私でも稼げる？』『今日これから行ける？』など、女性スタッフが1対1で優しくお答えします。",
    focus: "女性スタッフ直通・24h受付"
  }
};

const COMPARISON_CARDS = [
  {
    icon: 'Coins',
    category: '給料・日払い',
    shinodayama: '15分3,800円〜・30分7,600円〜（即日全額現金日払い・雑費天引き0円・条件に応じた時給1万円保証制度あり）',
    other: '日給保証なし・売上未達ペナルティ・ヘアメイク代や厚生費などの天引き多数',
    badge: '手取り100%支給'
  },
  {
    icon: 'EyeOff',
    category: '顔出し・待機場所',
    shinodayama: '通りに座る顔見せ一切なし！待機所（スタンドまたは旅館）でスマホを見ながら落ち着いて待機',
    other: '飛田・松島等は店先で通りに顔を晒す必要あり、知り合い遭遇リスク大',
    badge: '身バレ防止No.1'
  },
  {
    icon: 'WineOff',
    category: 'お酒・営業LINE',
    shinodayama: 'お酒完全不要（お茶・水のみ）。客との連絡先交換・営業LINE・同伴は一切禁止',
    other: '飲酒必須（キャバクラ等）または休日も客へ営業LINE送信・同伴強要',
    badge: 'プライベート厳守'
  },
  {
    icon: 'Users',
    category: '客層・接客サポート',
    shinodayama: '常連の紳士客中心。専任仲居さんがお部屋への案内から時間管理・お片付けまで全対応',
    other: '客層が荒れやすくトラブルも1人で対応。部屋の清掃や準備も自分負担',
    badge: '仲居常駐サポート'
  },
  {
    icon: 'Home',
    category: '生活支援・設備',
    shinodayama: '家具家電付き個室マンション寮相談可（日額0〜2,000円目安）・往復交通費支給（規定あり）・駐車場相談可',
    other: '寮なし・敷金礼金自腹、交通費支給に厳しい上限あり',
    badge: '寮・出稼ぎ相談可'
  }
];

function computeValidThroughDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return '2027-05-31';
  parsed.setUTCMonth(parsed.getUTCMonth() + 6);
  return parsed.toISOString().slice(0, 10);
}

const RESPONSIVE_BANNER_SRCSETS: Record<string, string> = {
  '/images/shinodayama_hero_banner_1792225964954.webp':
    '/images/shinodayama_hero_banner_640w.webp 640w, /images/shinodayama_hero_banner_960w.webp 960w, /images/shinodayama_hero_banner_1792225964954.webp 1200w',
  '/images/hero_ryokan_exterior_new.webp':
    '/images/hero_ryokan_exterior_new_640w.webp 640w, /images/hero_ryokan_exterior_new_960w.webp 960w, /images/hero_ryokan_exterior_new.webp 1200w',
};

function getBannerResponsiveProps(src: string | undefined, sizes: string) {
  if (!src) return {};
  const srcSet = RESPONSIVE_BANNER_SRCSETS[src];
  return srcSet ? { srcSet, sizes } : {};
}

export default function TopicClusterPage({
  topicId,
  onNavigateHome,
  onNavigateTopic,
  onNavigateBlog,
  onNavigateBlogCategory,
  onNavigateFaq,
  onNavigatePath,
  onCtaclick,
  onInjectedScroll,
  onNavigateCompare,
}: TopicClusterPageProps) {
  const data: TopicClusterData = TOPIC_CLUSTERS[topicId] || TOPIC_CLUSTERS.job;
  const siteContent = getStoredSiteContent();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const visualAsset = TOPIC_VISUAL_ASSETS[topicId] || {
    secondaryImage: '/images/shinodayama_hero_banner_1792225964954.webp',
    imageCaption: '信太山新地 直営老舗旅館グループ',
    reassuranceTags: ['店先顔見せなし', '待機所（スタンド・旅館）待機', '即日全額日払い', '履歴書不要'],
    icon: 'Sparkles',
    accentBg: 'from-rose-50 via-white to-pink-50/30',
  };

  const advisorInsight = ADVISOR_TOPIC_INSIGHTS[topicId] || ADVISOR_TOPIC_INSIGHTS.job;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [topicId]);

  // Synchronize Page Title, Meta, Canonical & JSON-LD Structured Data
  useEffect(() => {
    const howToNode =
      data.id === 'job'
        ? {
            '@type': 'HowTo',
            '@id': 'https://osaka-shinodayamashinchi-recruit.com/job#howto',
            'name': '信太山新地の1日の仕事の進め方（出勤〜退勤の流れ）',
            'description': '初めての方にも分かりやすい、信太山新地の旅館直営店舗での出勤から待機・接客・日払い受取までの基本4ステップ。',
            'inLanguage': 'ja-JP',
            'step': [
              {
                '@type': 'HowToStep',
                'position': 1,
                'name': 'STEP1｜出勤・お着替え',
                'text': 'ご希望の出勤時刻に合わせて私服・手ぶらで出勤し、無料レンタル衣装やメイクなど身支度を整えます。'
              },
              {
                '@type': 'HowToStep',
                'position': 2,
                'name': 'STEP2｜待機所（スタンドまたは旅館）で待機',
                'text': '店先に立つことはなく、待機所でリラックスして過ごしながら案内を待ちます。'
              },
              {
                '@type': 'HowToStep',
                'position': 3,
                'name': 'STEP3｜仲居さんの案内で接客（15分〜の個室コース）',
                'text': 'お客様が先にシャワーを済ませたあと、仲居さんの呼び出しでお部屋へ向かい、軽い会話や基本接客（コンドーム着用厳守）を行います。時間管理も仲居さんが対応します。'
              },
              {
                '@type': 'HowToStep',
                'position': 4,
                'name': 'STEP4｜全額現金受取・退勤',
                'text': 'シフト終了後に当日分のお給料を全額現金手渡しで受け取り、退勤します（天引きなし）。'
              }
            ]
          }
        : data.id === 'flow'
          ? {
              '@type': 'HowTo',
              '@id': 'https://osaka-shinodayamashinchi-recruit.com/flow#howto',
              'name': '信太山新地 求人応募〜面接・見学・体験入店の流れ',
              'description': 'LINE相談から条件説明、環境見学、体験入店（希望者のみ）までの応募ステップをご案内します。',
              'inLanguage': 'ja-JP',
              'step': [
                {
                  '@type': 'HowToStep',
                  'position': 1,
                  'name': 'STEP01｜LINE・電話でお問い合わせ',
                  'text': '24時間受付の公式LINEから、仕事内容や給与、働く条件について質問・相談できます（相談のみも可）。'
                },
                {
                  '@type': 'HowToStep',
                  'position': 2,
                  'name': 'STEP02｜面接の日程・希望条件を確認',
                  'text': '希望する勤務時間や日数、気になる条件を調整します。履歴書不要で私服のまま手ぶらでお越しいただけます。'
                },
                {
                  '@type': 'HowToStep',
                  'position': 3,
                  'name': 'STEP03｜面接・仕事内容・条件の説明',
                  'text': '15分単位のコース別報酬、勤務条件、送迎や寮などの待遇を納得いただけるまで事前にお伝えします（年齢確認のため顔写真付き身分証1点が必要）。'
                },
                {
                  '@type': 'HowToStep',
                  'position': 4,
                  'name': 'STEP04｜店舗・待機環境の見学、体験入店の相談',
                  'text': '希望される方は待機所や館内設備を見学でき、体験入店の条件も確認できます。見学のみでの判断も可能です。'
                },
                {
                  '@type': 'HowToStep',
                  'position': 5,
                  'name': 'STEP05｜希望者のみ体験入店・勤務開始',
                  'text': '条件に納得し本人が希望する場合に体験入店または勤務を開始します。体験分の報酬も退勤時に全額日払いでお渡しします。'
                }
              ]
            }
          : null;

    const canonicalPath = data.path;
    const lastUpdatedIso = getIsoLastUpdated();

    const jobPostingNode =
      data.id === 'requirements'
        ? {
            '@type': 'JobPosting',
            '@id': 'https://osaka-shinodayamashinchi-recruit.com/requirements#jobposting',
            'identifier': {
              '@type': 'PropertyValue',
              'name': '信太山ガールズ',
              'value': 'SHINODAYAMA-DIRECT-01'
            },
            'title': '信太山新地 コンパニオン・接客スタッフ（未経験歓迎・顔出しなし・日払いバイト可）',
            'description':
              '大阪府和泉市・信太山新地（JR阪和線「信太山駅」徒歩約5分）にある老舗旅館直営店による女性直接募集。満20歳以上の女性（未経験歓迎・経験者優遇・20代〜40代相談可）、履歴書不要・顔写真付き公的身分証明書1点必須。店先顔出しなし・待機所待機で、15分3,800円〜／30分7,600円〜／60分15,200円〜を退勤時に即日全額現金日払い（天引き0円）。',
            'datePosted': '2026-10-01',
            'validThrough': computeValidThroughDate(lastUpdatedIso),
            'employmentType': ['PART_TIME', 'TEMPORARY', 'OTHER'],
            'hiringOrganization': {
              '@id': 'https://osaka-shinodayamashinchi-recruit.com/#organization'
            },
            'jobLocation': {
              '@type': 'Place',
              'address': {
                '@type': 'PostalAddress',
                'streetAddress': '幸二丁目（信太山新地 旅館街）',
                'addressLocality': '和泉市',
                'addressRegion': '大阪府',
                'postalCode': '594-0003',
                'addressCountry': 'JP'
              }
            },
            'applicantLocationRequirements': {
              '@type': 'Country',
              'name': 'JP'
            },
            'baseSalary': {
              '@type': 'MonetaryAmount',
              'currency': 'JPY',
              'value': {
                '@type': 'QuantitativeValue',
                'minValue': 15200,
                'unitText': 'HOUR'
              }
            },
            'workHours': '10:00〜24:00（完全自由出勤制・週1日〜・短時間相談可／毎月20日一斉定休日）',
            'qualifications': '満20歳以上の女性（未経験歓迎・20歳未満不可・顔写真付き公的身分証1点必須）',
            'experienceRequirements': '未経験者歓迎（経験不問・ブランク可・事前説明と仲居スタッフによるサポートあり）',
            'responsibilities': '店先顔出しなしの待機所（スタンドまたは旅館）での待機、仲居スタッフ案内による15分〜60分の短時間個室接客（お茶出し・飲酒・客室清掃・営業連絡なし、避妊具着用100%厳守）',
            'jobBenefits': '店先顔出しなし、即日全額現金日払い、天引き0円、衣装無料貸出、JR信太山駅周辺個室寮・送迎・往復交通費規定支給相談可',
            'directApply': true,
            'industry': '旅館・接客業'
          }
        : null;

    const schemaData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `https://osaka-shinodayamashinchi-recruit.com${canonicalPath}#article`,
          'headline': data.title,
          'description': data.metaDescription || data.overview,
          'image': data.heroImage ? buildSchemaImageObject(data.heroImage) : undefined,
          'datePublished': '2026-10-01T00:00:00+09:00',
          'dateModified': `${lastUpdatedIso}T00:00:00+09:00`,
          'inLanguage': 'ja-JP',
          'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': `https://osaka-shinodayamashinchi-recruit.com${canonicalPath}`
          },
          'isPartOf': {
            '@id': 'https://osaka-shinodayamashinchi-recruit.com/#website'
          },
          'author': {
            '@type': 'Organization',
            'name': '信太山ガールズ（信太山新地 旅館直営公式採用窓口）'
          },
          'publisher': {
            '@type': 'Organization',
            'name': '信太山ガールズ',
            'logo': {
              '@type': 'ImageObject',
              'url': 'https://osaka-shinodayamashinchi-recruit.com/favicon.png'
            }
          },
          'speakable': {
            '@type': 'SpeakableSpecification',
            'cssSelector': ['h1', 'h2', '#llm-direct-answer-text']
          },
          'about': {
            '@type': 'Thing',
            'name': '信太山新地求人・旅館直営・即日全額日払い'
          }
        },
        ...(howToNode ? [howToNode] : []),
        ...(jobPostingNode ? [jobPostingNode] : []),
        {
          '@type': 'BreadcrumbList',
          '@id': `https://osaka-shinodayamashinchi-recruit.com${canonicalPath}#breadcrumb`,
          'itemListElement': [
            {
              '@type': 'ListItem',
              'position': 1,
              'name': '信太山新地 求人',
              'item': 'https://osaka-shinodayamashinchi-recruit.com/'
            },
            {
              '@type': 'ListItem',
              'position': 2,
              'name': data.title,
              'item': `https://osaka-shinodayamashinchi-recruit.com${canonicalPath}`
            }
          ]
        },
        {
          '@type': 'FAQPage',
          '@id': `https://osaka-shinodayamashinchi-recruit.com${canonicalPath}#faq`,
          'mainEntity': (data.faqs || []).map((item) => ({
            '@type': 'Question',
            'name': item.q,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': item.a
            }
          }))
        }
      ]
    };

    updatePageSeo({
      title: data.seoTitle || `${data.title}｜信太山新地 公式ガイド【信太山ガールズ】`,
      description: data.metaDescription || `${data.overview} 信太山新地の旅館直営公式求人情報。店先顔見せなし・待機所（スタンドまたは旅館）待機・即日全額日払い。`,
      canonicalUrl: `https://osaka-shinodayamashinchi-recruit.com${canonicalPath}`,
      ogImage: data.heroImage || visualAsset.secondaryImage,
      ogType: 'article',
      modifiedTime: `${lastUpdatedIso}T00:00:00+09:00`,
      markdownUrl: `${canonicalPath}.md`,
      jsonLd: schemaData
    });
  }, [data, visualAsset]);

  // Find featured articles from blogData
  const featuredArticles = (data.featuredArticleSlugs || [])
    .map((slug) => BLOG_ARTICLES.find((a) => a.slug === slug))
    .filter(Boolean);

  const handleLineConsultation = () => {
    const defaultMsg = `【信太山新地の当店へ応募・相談】${data.title}（${data.badge}）について詳しく相談したいです。`;
    if (onInjectedScroll) {
      onInjectedScroll(defaultMsg);
    } else {
      onCtaclick();
    }
  };

  // Helper icons for checklist points
  const getKeyPointIcon = (index: number) => {
    const icons = ['CheckCircle2', 'HeartHandshake', 'ShieldCheck', 'Clock', 'Coins', 'Sparkles', 'Building2', 'Smile'];
    return icons[index % icons.length];
  };

  return (
    <div className="bg-surface min-h-screen text-zinc-900 pb-20 pt-4 sm:pt-6">
      
      {/* 1. Breadcrumbs Navigation */}
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 mb-4">
        <nav 
          aria-label="Breadcrumb" 
          className="flex items-center text-xs"
        >
          <ol className="flex items-center gap-1.5 flex-wrap text-zinc-600">
            <li className="flex items-center gap-1">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                className="hover:text-rose-600 font-bold flex items-center gap-1 text-zinc-700 hover:underline cursor-pointer"
                id="breadcrumb-hub-home"
              >
                <LucideIcon name="Home" size={13} className="text-rose-500" />
                <span>信太山新地 求人</span>
              </a>
            </li>
            <li className="text-zinc-400">/</li>
            <li
              className="flex items-center gap-1 text-rose-700 font-bold"
              aria-current="page"
            >
              <span>{data.emoji}</span>
              <span>{data.title}</span>
            </li>
          </ol>
        </nav>
      </div>

      <Suspense
        fallback={
          <div className="min-h-[50vh] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" aria-label="読み込み中" />
          </div>
        }
      >
      {topicId === 'job' ? (
        <div className="pb-8">
          <JobPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'salary' ? (
        <div className="pb-8">
          <SalaryBenefitsPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'benefits' ? (
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12 pb-8">
          <section className="bg-white rounded-[24px] p-6 sm:p-10 border border-[#F0DDE4] shadow-[0_4px_25px_-5px_rgba(216,23,93,0.04)]">
            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
              <div className="flex-1 min-w-0">
                <span className="inline-block text-[11px] sm:text-xs font-bold tracking-widest text-[#D8175D] uppercase mb-2">
                  BENEFITS &amp; SUPPORT
                </span>
                <h1 className="font-display font-black text-[22px] sm:text-3xl md:text-4xl text-[#1F2432] leading-snug mb-2 tracking-tight text-balance">
                  {data.h1Title || '信太山新地の待遇・福利厚生｜個室寮・送迎・天引き0円'}
                </h1>
                <p className="text-sm sm:text-base font-bold text-[#D8175D] mb-4">
                  {data.tagline || '雑費天引き0円・店先顔出しなし・個室寮や送迎の相談も対応'}
                </p>
                <p id="llm-direct-answer-text" className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-5">
                  {data.llmDirectAnswer}
                </p>
                <div className="flex flex-wrap gap-2 mb-5">
                  {['雑費天引き完全0円', '家具家電付き個室寮', '往復交通費規定支給', '提携託児所補助', '店先顔出しなし'].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 bg-[#FFF1F5] text-[#D8175D] text-xs font-bold px-3 py-1 rounded-full border border-[#F0DDE4]"
                    >
                      <LucideIcon name="Check" size={13} />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleLineConsultation}
                    className="inline-flex items-center justify-center gap-2 bg-[#06C755] hover:bg-[#05b34c] text-white font-extrabold text-sm py-3 px-6 rounded-full shadow-md shadow-[#06C755]/20 transition-all cursor-pointer"
                  >
                    <LucideIcon name="MessageCircle" size={17} className="fill-white" />
                    <span>待遇・寮・交通費をLINEで相談する</span>
                  </button>
                  <a
                    href="/salary"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateTopic('salary');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 bg-[#FFFAFC] hover:bg-[#FFF1F5] text-[#884353] font-bold text-xs sm:text-sm py-3 px-5 rounded-full border border-[#F0DDE4] transition-colors"
                  >
                    <span>お給料・日払いシステムを見る</span>
                    <LucideIcon name="ChevronRight" size={15} />
                  </a>
                </div>
              </div>
              <div className="w-full md:w-[42%] lg:w-[40%] shrink-0">
                <div className="relative rounded-[20px] overflow-hidden border border-[#F0DDE4] shadow-sm aspect-[4/3] bg-[#FFF1F5]">
                  <img
                    src="/images/benefits_amenities_new.webp"
                    alt="信太山新地 老舗旅館直営店の無料貸出衣装・アメニティ・待遇イメージ"
                    className="w-full h-full object-cover object-center"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    width={480}
                    height={360}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 text-white text-xs font-bold bg-black/40 backdrop-blur-xs px-3 py-1.5 rounded-[10px] text-center border border-white/20">
                    衣装・アメニティ無料貸出／天引き0円
                  </div>
                </div>
              </div>
            </div>
          </section>

          <BenefitsPageContent
            onCtaclickWithData={(msg) => onInjectedScroll ? onInjectedScroll(msg) : onCtaclick()}
            onNavigateCompare={onNavigateCompare}
            onNavigateTopic={onNavigateTopic}
          />

          {Array.isArray(data.faqs) && data.faqs.length > 0 && (
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
              <h2 className="font-display font-black text-[18px] sm:text-2xl text-zinc-900 leading-snug mb-4">
                信太山新地の待遇に関するよくある質問
              </h2>
              <div className="space-y-3">
                {data.faqs.map((faq, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-[#FFFAFC] border border-[#F0DDE4]">
                    <h3 className="font-bold text-sm sm:text-base text-zinc-900 mb-1.5">
                      Q. {faq.q}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                      A. {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <TopicClusterBottomNav
            currentTopicId={topicId}
            onNavigateHome={onNavigateHome}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateBlogCategory={onNavigateBlogCategory}
            onNavigateFaq={onNavigateFaq}
            onNavigatePath={onNavigatePath}
          />
        </div>
      ) : topicId === 'beginner' ? (
        <div className="pb-8">
          <BeginnerPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'experienced' ? (
        <div className="pb-8">
          <ExperiencedPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'requirements' ? (
        <div className="pb-8">
          <RequirementsPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'flow' ? (
        <div className="pb-8">
          <FlowPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'workstyle' ? (
        <div className="pb-8">
          <WorkstylePageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'shops' ? (
        <div className="pb-8">
          <ShopsPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'dorm' ? (
        <div className="pb-8">
          <DormPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : topicId === 'safety' ? (
        <div className="pb-8">
          <SafetyPageContent
            onCtaclick={onCtaclick}
            onNavigateTopic={onNavigateTopic}
            onNavigateBlog={onNavigateBlog}
            onNavigateFaq={onNavigateFaq}
            onInjectedScroll={onInjectedScroll}
            onNavigateCompare={onNavigateCompare}
          />
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-6">
            <TopicClusterBottomNav
              currentTopicId={topicId}
              onNavigateHome={onNavigateHome}
              onNavigateTopic={onNavigateTopic}
              onNavigateBlog={onNavigateBlog}
              onNavigateBlogCategory={onNavigateBlogCategory}
              onNavigateFaq={onNavigateFaq}
              onNavigatePath={onNavigatePath}
            />
          </div>
        </div>
      ) : (
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          
          {/* 3. Hero Visual Header (2-Column Magazine Style with Real Japanese Photography) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-rose-100 shadow-sm mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-100/40 via-pink-50/20 to-transparent rounded-full blur-3xl -z-0 pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Column: Text & Structured Info */}
            <div className="lg:col-span-7">
              {/* Trust Badges */}
              <div className="flex items-center gap-2 mb-3.5 flex-wrap">
                <span className="inline-flex items-center gap-1 bg-rose-600 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-2xs">
                  <LucideIcon name="ShieldCheck" size={12} />
                  <span>信太山新地 老舗旅館直営【当店公式採用情報】</span>
                </span>
                <span className={`text-[11px] font-bold px-3 py-1 rounded-full border shadow-2xs ${data.badgeColor}`}>
                  {data.emoji} {data.badge}
                </span>
              </div>

              {/* Main Title H1 */}
              <h1 className="font-display font-black text-[22px] sm:text-3xl md:text-4xl text-zinc-900 leading-snug mb-3 tracking-tight text-balance">
                {data.h1Title || data.title}
                <span className="block text-base sm:text-lg font-bold text-rose-600 mt-1.5 font-sans">
                  {data.tagline}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-6">
                {data.overview}
              </p>

              {/* 📌 1. 30-Second 3-Line Summary Card (Key Takeaways & LLMO Answer) */}
              <section
                id="llm-direct-answer"
                aria-label={`${data.title}の3行要約まとめ`}
                data-entity-type="DirectAnswer"
                data-llm-topic={topicId}
                itemScope
                itemType="https://schema.org/Answer"
                className="bg-gradient-to-br from-rose-50/95 via-[#fff8f8] to-amber-50/30 rounded-3xl p-5 sm:p-6 border-2 border-rose-200/90 mb-6 shadow-sm relative overflow-hidden"
              >
                {/* Header Ribbon */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-rose-200/70">
                  <div className="flex items-center gap-2 text-rose-900 font-black text-xs sm:text-sm">
                    <span className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center text-xs shadow-2xs">📌</span>
                    <span>30秒でわかる3行要約（結論ファースト）</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full font-bold border border-rose-200">
                    <LucideIcon name="Sparkles" size={11} className="text-rose-600" />
                    <span>AI検索・Google推奨サマリー</span>
                  </span>
                </div>

                {/* 3 Key Takeaway Bullets */}
                <div className="space-y-2 mb-4">
                  {(data.keyPoints || []).slice(0, 3).map((pt, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/95 border border-rose-100/90 shadow-2xs">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[11px] font-black shrink-0 mt-0.5 shadow-2xs">
                        ✓
                      </span>
                      <span className="text-xs sm:text-sm text-zinc-900 font-bold leading-relaxed">
                        {pt}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Direct LLM Answer Paragraph */}
                <div className="pt-2 border-t border-rose-100/80">
                  <p
                    id="llm-direct-answer-text"
                    itemProp="text"
                    className="text-xs sm:text-sm text-zinc-700 leading-relaxed font-medium"
                  >
                    {data.llmDirectAnswer}
                  </p>
                </div>
              </section>

              {/* Quick LINE Consultation Bar with Microcopy */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-white/90 p-3 rounded-2xl border border-rose-100 shadow-2xs mb-2">
                <button
                  type="button"
                  onClick={handleLineConsultation}
                  className="bg-[#06c755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-black text-xs sm:text-sm px-5 py-3 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <LucideIcon name="MessageCircle" size={17} className="fill-white" />
                  <span>信太山新地の当店へLINEで応募・質問する</span>
                </button>
                <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold flex-wrap">
                  <span className="text-emerald-600 flex items-center gap-0.5">
                    <LucideIcon name="Check" size={13} /> 女性スタッフ対応
                  </span>
                  <span>·</span>
                  <span className="text-emerald-600 flex items-center gap-0.5">
                    <LucideIcon name="Check" size={13} /> 匿名OK
                  </span>
                  <span>·</span>
                  <span>無理な勧誘なし</span>
                </div>
              </div>
            </div>

            {/* Right Column: High-Resolution Photo Hero Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border-2 border-rose-100 shadow-lg group">
                <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-rose-50">
                  <img
                    src={data.heroImage || visualAsset.secondaryImage}
                    {...getBannerResponsiveProps(
                      data.heroImage || visualAsset.secondaryImage,
                      '(max-width: 1024px) 92vw, 460px'
                    )}
                    alt={data.title}
                    width={1200}
                    height={670}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      target.onerror = null;
                      target.src = '/images/shinodayama_hero_banner_1792225964954.webp';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                  {/* Stamp Badge */}
                  <div className="absolute top-3.5 right-3.5">
                    <span className="inline-flex items-center gap-1 bg-white/95 text-rose-700 font-black text-[11px] px-3 py-1 rounded-full shadow-md border border-rose-200">
                      <LucideIcon name="Sparkles" size={12} className="text-rose-500" />
                      <span>直営旅館 現場写真</span>
                    </span>
                  </div>

                  {/* Caption & Floating Reassurance Badges */}
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <p className="text-white text-xs font-bold drop-shadow-md mb-2 flex items-center gap-1.5">
                      <LucideIcon name="CheckCircle2" size={14} className="text-emerald-400 shrink-0" />
                      <span>{visualAsset.imageCaption}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {visualAsset.reassuranceTags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Core Numerical Stats (4 Bento Cards with Icons) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 mt-8 pt-6 border-t border-rose-100">
            {data.stats.map((st, i) => {
              const statIcons = ['Clock', 'ShieldCheck', 'Coins', 'Sparkles'];
              const statIcon = statIcons[i % statIcons.length];
              return (
                <div key={i} className="p-3.5 sm:p-4 bg-gradient-to-b from-rose-50/50 to-pink-50/30 rounded-2xl border border-rose-100/90 shadow-2xs hover:border-rose-300 transition-colors">
                  <div className="flex items-center gap-1.5 text-rose-600 mb-1">
                    <LucideIcon name={statIcon} size={14} />
                    <span className="text-[10px] text-zinc-500 font-bold block">{st.label}</span>
                  </div>
                  <p className="font-display font-black text-rose-700 text-sm sm:text-base md:text-lg leading-snug">
                    {st.value}
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-1 leading-tight">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3.5. E-E-A-T Advisor & Cast Real Commentary Box (Google Experience & Trust Signal) */}
        <div className="bg-gradient-to-br from-white via-rose-50/40 to-white rounded-3xl p-5 sm:p-7 border-2 border-rose-200/90 shadow-sm mb-8 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
            <div className="relative shrink-0 text-center">
              <img
                src="/images/shinodayama_advisor_sakura_1792225964799.webp"
                alt="女性アドバイザー あおい（元信太山新地キャスト）"
                width={80}
                height={80}
                loading="lazy"
                decoding="async"
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-rose-300 shadow-md mx-auto"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement;
                  target.onerror = null;
                  target.src = '/images/shinodayama_brand_logo.webp';
                }}
              />
              <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-2xs mt-1.5">
                <LucideIcon name="ShieldCheck" size={10} />
                実体験監修
              </span>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                <span className="font-display font-black text-sm sm:text-base text-zinc-900">
                  女性専任アドバイザー あおい
                </span>
                <span className="text-[10px] bg-rose-100/80 text-rose-800 font-bold px-2 py-0.5 rounded-md border border-rose-200">
                  元新地キャスト・現場歴6年
                </span>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md border border-emerald-200">
                  ✓ E-E-A-T公認解説
                </span>
              </div>

              {/* Speech Bubble */}
              <div className="relative bg-white rounded-2xl p-4 border border-rose-100 shadow-2xs text-left">
                <div className="flex items-center gap-1.5 text-rose-900 font-black text-xs sm:text-sm mb-1.5">
                  <LucideIcon name="MessageSquare" size={15} className="text-rose-600 shrink-0" />
                  <span>元キャスト視点のリアル解説【{advisorInsight.focus}】</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed font-medium">
                  {advisorInsight.advice}
                </p>
                <div className="mt-2.5 pt-2 border-t border-rose-50 flex items-center justify-between text-[11px] text-zinc-500 font-medium">
                  <span className="text-rose-600 font-bold">※公式LINEでいつでも個別相談・質問受付中</span>
                  <button
                    type="button"
                    onClick={handleLineConsultation}
                    className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 underline underline-offset-2 cursor-pointer"
                  >
                    <span>あおいにLINEで聞く</span>
                    <LucideIcon name="ArrowRight" size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Visual Atmosphere & Reassurance Showcase Banner */}
        <div className={`bg-gradient-to-r ${visualAsset.accentBg} rounded-3xl p-6 sm:p-8 border border-rose-200/80 shadow-sm mb-8 overflow-hidden relative`}>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-full md:w-56 h-40 sm:h-44 rounded-2xl overflow-hidden shrink-0 border border-rose-200/80 shadow-md relative">
              <img
                src={visualAsset.secondaryImage}
                {...getBannerResponsiveProps(
                  visualAsset.secondaryImage,
                  '(max-width: 768px) 92vw, 224px'
                )}
                alt={visualAsset.imageCaption}
                width={1200}
                height={670}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement;
                  target.onerror = null;
                  target.src = '/images/shinodayama_hero_banner_1792225964954.webp';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 right-2 text-white text-[10px] font-bold line-clamp-1 drop-shadow-xs">
                {visualAsset.imageCaption}
              </span>
            </div>

            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-rose-700 bg-white/90 border border-rose-200 px-3 py-1 rounded-full mb-2.5 shadow-2xs">
                <LucideIcon name="HeartHandshake" size={13} className="text-rose-500" />
                <span>信太山新地の当店ならではの安心環境</span>
              </div>
              <h2 className="font-display font-black text-[17px] sm:text-xl text-zinc-900 leading-snug mb-2 text-balance">
                女の子目線のサポートが徹底されているから、無理なく自分のペースで稼げます
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-4">
                他エリアのように厳しいノルマや人間関係のストレス、店先での顔出し待機はなく、待機所（スタンドまたは旅館）で落ち着いて過ごせます。優しい仲居さんと女性スタッフがいつでもあなたをサポートします。
              </p>

              {/* Badges Grid */}
              <div className="flex flex-wrap gap-2">
                {visualAsset.reassuranceTags.map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 bg-white text-zinc-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-rose-200/80 shadow-2xs">
                    <LucideIcon name="Check" size={13} className="text-rose-600" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Core Points Checklist (Visual Cards with Icons) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-rose-100">
            <h2 className="font-display font-black text-[17px] sm:text-xl text-zinc-900 leading-snug flex items-center gap-2 text-balance">
              <LucideIcon name="CheckCircle2" size={20} className="text-rose-600 shrink-0" />
              <span>「{data.title}」で絶対に押さえておくべき重要ポイント</span>
            </h2>
            <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              全{data.keyPoints.length}項目
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {data.keyPoints.map((pt, i) => (
              <div key={i} className="flex items-start gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-rose-50/40 via-white to-pink-50/20 border border-rose-100/90 shadow-2xs hover:border-rose-300 transition-all">
                <span className="w-7 h-7 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                  <LucideIcon name={getKeyPointIcon(i)} size={15} />
                </span>
                <span className="text-xs sm:text-sm text-zinc-800 leading-relaxed font-semibold">
                  {pt}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 5.5. Visual 5-Point Comparison Cards (信太山新地 vs 一般夜職・他新地) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm mb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-rose-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-200 mb-1">
                <LucideIcon name="Scale" size={13} />
                <span>ひと目でわかる環境の違い</span>
              </div>
              <h2 className="font-display font-black text-[17px] sm:text-xl text-zinc-900 leading-snug text-balance">
                信太山新地 vs 一般夜職・他新地 5大条件の比較カード
              </h2>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
              <LucideIcon name="CheckCircle2" size={13} className="text-emerald-600" />
              <span>当店は全項目クリア</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {COMPARISON_CARDS.map((card, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-rose-100 p-4 bg-gradient-to-b from-white to-rose-50/20 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-rose-50">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                        <LucideIcon name={card.icon} size={15} />
                      </div>
                      <h3 className="font-bold text-sm text-zinc-900">{card.category}</h3>
                    </div>
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      {card.badge}
                    </span>
                  </div>

                  {/* Positive: Shinodayama */}
                  <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 mb-2.5 text-left">
                    <div className="text-[11px] font-black text-emerald-800 flex items-center gap-1 mb-1">
                      <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">✓</span>
                      <span>信太山新地（当店）</span>
                    </div>
                    <p className="text-xs text-zinc-800 font-medium leading-relaxed">
                      {card.shinodayama}
                    </p>
                  </div>

                  {/* Negative: Other */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/70 text-left">
                    <div className="text-[11px] font-bold text-zinc-600 flex items-center gap-1 mb-0.5">
                      <span className="text-rose-500 font-bold">▲</span>
                      <span>一般夜職・他店</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      {card.other}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Deep-Dive Detailed Sections: Unified view for salary & benefits (上に給料、下に待遇) */}
        {topicId === 'salary' || topicId === 'benefits' ? (
          <div className="space-y-12 mb-8">
            {/* 上に給料 */}
            <div id="salary-section">
              <SalaryPageContent 
                onCtaclickWithData={(msg) => onInjectedScroll ? onInjectedScroll(msg) : onCtaclick()} 
              />
            </div>
            {/* 下に待遇 */}
            <div id="benefits-section" className="pt-10 border-t-4 border-rose-100">
              {/* Distinct 待遇 Header Banner */}
              <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-sm relative overflow-hidden">
                <div className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-black px-3.5 py-1 rounded-full mb-3 backdrop-blur-xs">
                  <LucideIcon name="HeartHandshake" size={14} />
                  <span>信太山新地 老舗旅館直営【公式安心待遇】</span>
                </div>
                <h2 className="font-display font-black text-[21px] sm:text-3xl text-white leading-snug mb-2 text-balance">
                  待遇・福利厚生・生活支援
                </h2>
                <p className="text-xs sm:text-sm text-rose-100 leading-relaxed max-w-2xl mb-4">
                  待機料・厚生費などの天引き完全0円。家具家電付き個室マンション寮（日額0〜2,000円目安）・往復交通費支給（規定あり）・送迎相談・提携託児所補助など、女性がストレスなく安心して働ける待遇を整えています。
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-white/15 backdrop-blur-xs rounded-xl p-2.5 text-center border border-white/20">
                    <span className="block text-[10px] text-rose-100 font-bold">引かれ物</span>
                    <span className="font-black text-xs sm:text-sm text-white">天引き完全0円</span>
                  </div>
                  <div className="bg-white/15 backdrop-blur-xs rounded-xl p-2.5 text-center border border-white/20">
                    <span className="block text-[10px] text-rose-100 font-bold">生活支援</span>
                    <span className="font-black text-xs sm:text-sm text-white">個室寮 即入居可</span>
                  </div>
                  <div className="bg-white/15 backdrop-blur-xs rounded-xl p-2.5 text-center border border-white/20">
                    <span className="block text-[10px] text-rose-100 font-bold">遠方サポート</span>
                    <span className="font-black text-xs sm:text-sm text-white">交通費 規定支給</span>
                  </div>
                  <div className="bg-white/15 backdrop-blur-xs rounded-xl p-2.5 text-center border border-white/20">
                    <span className="block text-[10px] text-rose-100 font-bold">公式定休日</span>
                    <span className="font-black text-xs sm:text-sm text-white">毎月20日 一斉休</span>
                  </div>
                </div>
              </div>

              <BenefitsPageContent 
                onCtaclickWithData={(msg) => onInjectedScroll ? onInjectedScroll(msg) : onCtaclick()} 
                onNavigateCompare={onNavigateCompare}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6 mb-8">
            {topicId === 'workstyle' && (
              <WorkstyleFiveStylesSection
                onCtaclickWithData={(msg) => onInjectedScroll ? onInjectedScroll(msg) : onCtaclick()}
                onCtaclick={onCtaclick}
              />
            )}
            {(data.sections || [])
              .filter(sec => topicId !== 'workstyle' || (!sec.title.includes('4大シフトパターン') && !sec.title.includes('代表的な働き方')))
              .map((sec, i) => {
              const isStepProcess = (sec.points || []).some(p => p.includes('STEP') || p.includes('【'));

              return (
                <div key={i} className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
                  <h2 className="font-display font-black text-[17px] sm:text-xl text-zinc-900 leading-snug mb-3 flex items-center gap-2.5 text-balance">
                    <span className="w-3 h-7 bg-gradient-to-b from-rose-500 to-pink-600 rounded-full inline-block shrink-0" />
                    <span>{sec.title}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-5">
                    {sec.description}
                  </p>

                  {/* Optional Callout Box */}
                  {sec.callout && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/50 border border-amber-200/90 mb-6 text-xs text-amber-950 shadow-2xs">
                      <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                        <LucideIcon name="AlertCircle" size={16} className="text-amber-600 shrink-0" />
                        <span>{sec.callout.title}</span>
                      </div>
                      <p className="leading-relaxed font-medium pl-6">{sec.callout.text}</p>
                    </div>
                  )}

                  {/* Points: Rendered as Visual Stepper if Sequential */}
                  {sec.points && (
                    isStepProcess ? (
                      <div className="space-y-3 mb-4">
                        {sec.points.map((p, idx) => {
                          const stepMatch = p.match(/STEP\s*(\d+)【(.*?)】：(.*)/);
                          if (stepMatch) {
                            const [, stepNum, stepTitle, stepDesc] = stepMatch;
                            return (
                              <div key={idx} className="p-4 rounded-2xl bg-gradient-to-r from-rose-50/50 via-white to-pink-50/30 border border-rose-100 flex items-start gap-3.5 shadow-2xs">
                                <span className="w-8 h-8 rounded-xl bg-rose-600 text-white font-mono font-black text-xs flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                                  0{stepNum}
                                </span>
                                <div className="flex-1">
                                  <h3 className="text-xs sm:text-sm font-black text-zinc-900 mb-1 flex items-center gap-1.5">
                                    <span>{stepTitle}</span>
                                  </h3>
                                  <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                                    {stepDesc}
                                  </p>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-gray-50/80 border border-gray-100">
                              <LucideIcon name="ChevronRight" size={16} className="text-rose-600 shrink-0 mt-0.5" />
                              <span className="text-xs sm:text-sm text-zinc-800 leading-relaxed font-medium">{p}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-800 mb-4">
                        {sec.points.map((p, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50/20 border border-rose-100/60">
                            <LucideIcon name="CheckCircle2" size={15} className="text-rose-600 shrink-0 mt-0.5" />
                            <span className="leading-relaxed font-medium">{p}</span>
                          </li>
                        ))}
                      </ul>
                    )
                  )}

                  {/* Optional Detailed Table */}
                  {sec.table && (
                    <div className="overflow-x-auto rounded-2xl border border-rose-100 shadow-2xs mt-4">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-gradient-to-r from-rose-100/80 via-pink-50 to-rose-50 text-rose-950 font-black border-b border-rose-200">
                          <tr>
                            {sec.table.headers.map((th, idx) => (
                              <th key={idx} className="p-3.5 whitespace-nowrap">{th}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-rose-50/40 transition-colors">
                              {row.map((cell, cIdx) => (
                                <td 
                                  key={cIdx} 
                                  className={`p-3.5 leading-relaxed ${cIdx === 0 ? 'font-bold text-zinc-900 bg-rose-50/20' : 'text-zinc-700'}`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 8. Featured Column Articles (With Real Photographic EyeCatch Thumbnails!) */}
        {featuredArticles.length > 0 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm mb-8">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-rose-100">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-200 mb-1">
                  <LucideIcon name="BookOpen" size={13} />
                  <span>専門解説コラム</span>
                </div>
                <h2 className="font-display font-black text-[17px] sm:text-xl text-zinc-900 leading-snug text-balance">
                  「{data.title}」をもっと詳しく知るおすすめ記事
                </h2>
              </div>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateBlog();
                }}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-100 transition-colors shrink-0"
              >
                <span>コラム全{BLOG_ARTICLES.filter((a) => !a.noindex).length}件を見る</span>
                <LucideIcon name="ChevronRight" size={13} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredArticles.map((art: any) => (
                <a
                  key={art.slug}
                  href={`/blog/${art.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateBlog(art.slug);
                  }}
                  className="rounded-2xl border border-gray-100 hover:border-rose-300 bg-white overflow-hidden transition-all duration-300 cursor-pointer flex flex-col justify-between group shadow-2xs hover:shadow-lg hover:-translate-y-0.5 text-left"
                >
                  <div>
                    {/* Article Thumbnail */}
                    <div className="relative h-36 overflow-hidden bg-rose-50">
                      <img
                        src={art.eyeCatch || '/images/shinodayama_hero_banner_1792225964954.webp'}
                        {...getBannerResponsiveProps(
                          art.eyeCatch || '/images/shinodayama_hero_banner_1792225964954.webp',
                          '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 350px'
                        )}
                        alt={art.title}
                        width={1200}
                        height={670}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.onerror = null;
                          target.src = '/images/shinodayama_hero_banner_1792225964954.webp';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[10px] font-bold">
                        <span className="bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded">
                          {art.categoryLabel || data.title}
                        </span>
                        <span className="flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded font-mono">
                          <LucideIcon name="Clock" size={10} />
                          {art.readTime || '3分'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-xs sm:text-sm text-zinc-900 group-hover:text-rose-600 leading-snug line-clamp-2 transition-colors mb-2">
                        {art.title}
                      </h3>
                      <p className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">
                        {art.summary || art.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] font-bold text-rose-600">
                      <span>詳しく読む</span>
                      <LucideIcon name="ArrowRight" size={13} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* 9. Topic-Specific FAQs Accordion */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-rose-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-200 mb-1">
                <LucideIcon name="HelpCircle" size={13} />
                <span>よくある質問</span>
              </div>
              <h2 className="font-display font-black text-[17px] sm:text-xl text-zinc-900 leading-snug text-balance">
                「{data.title}」についての疑問を解決
              </h2>
            </div>
            <a
              href="/faq"
              onClick={(e) => {
                e.preventDefault();
                onNavigateFaq();
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-100 transition-colors shrink-0"
            >
              <span>FAQ全66問を見る</span>
              <LucideIcon name="ChevronRight" size={13} />
            </a>
          </div>

          <div className="space-y-3">
            {(data.faqs || []).map((f, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx} 
                  className="rounded-2xl border border-rose-100/80 overflow-hidden bg-rose-50/15 transition-colors shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!isOpen) trackFaqOpen(f.q, 'topic');
                      setOpenFaqIndex(isOpen ? null : idx);
                    }}
                    aria-expanded={isOpen}
                    className="w-full text-left p-4 sm:p-4.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-rose-50/40 transition-colors"
                  >
                    <span className="font-bold text-xs sm:text-sm text-zinc-900 flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">Q</span>
                      <span className="leading-snug">{f.q}</span>
                    </span>
                    <LucideIcon 
                      name={isOpen ? "ChevronUp" : "ChevronDown"} 
                      size={18} 
                      className="text-rose-500 shrink-0" 
                    />
                  </button>
                  <div
                    hidden={!isOpen}
                    className={
                      isOpen
                        ? 'p-4 sm:p-5 pt-0 text-xs sm:text-sm text-zinc-700 leading-relaxed border-t border-rose-100/60 bg-white flex items-start gap-2.5'
                        : 'hidden'
                    }
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">A</span>
                    <span className="leading-relaxed">{f.a}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 10. Official LINE Consultation Box with Recruiter Aoi */}
        <div className="bg-gradient-to-r from-rose-100/70 via-white to-rose-100/70 rounded-3xl p-6 sm:p-8 border border-rose-200 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4">
            <img
              src="/images/shinodayama_advisor_sakura_1792225964799.webp"
              alt="店舗採用担当 あおい"
              width={80}
              height={80}
              loading="lazy"
              decoding="async"
              className="w-20 h-20 rounded-full object-cover border-2 border-rose-300 shadow-md shrink-0"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = '/images/shinodayama_brand_logo.webp';
              }}
            />
            <div>
              <div className="inline-flex items-center gap-1 bg-white text-rose-700 text-[11px] font-black px-3 py-0.5 rounded-full border border-rose-200 mb-1.5 shadow-2xs">
                <LucideIcon name="BadgeCheck" size={13} className="text-rose-600" />
                <span>女性採用担当 あおいより</span>
              </div>
              <h3 className="font-display font-black text-base sm:text-lg text-zinc-900 leading-snug">
                信太山新地の当店で安心スタート！「{data.title}」について気になることは何でもお聞きください
              </h3>
              <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed max-w-xl">
                「未経験でも大丈夫？」「即日体験入店してみたい」「寮の空き状況は？」など、どんな些細なことでも女性目線で親身にお答えします。無理な勧誘は一切ありませんのでご安心くださいね。
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 text-[11px] text-zinc-500 font-semibold">
                <span className="flex items-center gap-1">
                  <LucideIcon name="ShieldCheck" size={13} className="text-emerald-600" />
                  完全匿名OK
                </span>
                <span>·</span>
                <span>履歴書不要</span>
                <span>·</span>
                <span>24時間受付中</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLineConsultation}
            className="w-full md:w-auto bg-[#06c755] hover:bg-[#05b34c] text-white font-black text-sm px-7 py-4 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap transform hover:-translate-y-0.5 shrink-0"
            id="cluster-line-cta-btn"
          >
            <LucideIcon name="MessageCircle" size={20} className="fill-white text-white" />
            <span>当店へLINEで応募・相談する</span>
          </button>
        </div>

        {/* 11. Bottom Multi-Theme Explorer (Browse Other Topics Without Returning to Top) */}
        <TopicClusterBottomNav
          currentTopicId={topicId}
          onNavigateHome={onNavigateHome}
          onNavigateTopic={onNavigateTopic}
          onNavigateBlog={onNavigateBlog}
          onNavigateBlogCategory={onNavigateBlogCategory}
          onNavigateFaq={onNavigateFaq}
          onNavigatePath={onNavigatePath}
        />
      </div>
    )}
    </Suspense>
  </div>
);
}
