/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { STORE_FACT_DB } from './storeFacts';

export interface BasicsChapter {
  id: string;
  number: string;
  label: string;
  heading: string;
  directAnswer: string;
  bodyParagraphs: string[];
  checkpoints: string[];
  links: { label: string; path: string }[];
}

export interface BasicsComparisonRow {
  topic: string;
  confirmedFact: string;
  preInterviewCheck: string;
}

export const BASICS_PAGE_META = {
  pageTitle: '信太山新地で働く前に知っておきたい基礎知識｜仕事・給料・お店選び総合ガイド',
  seoTitle: '信太山新地で働く前に知っておきたい基礎知識｜仕事・給料・未経験・お店選び【公式】',
  metaDescription:
    '信太山新地で働く前に知っておきたい基礎知識をお店直接募集の公式窓口が1ページに整理。仕事内容・15分3,800円〜即日日払い・保証条件・店先顔出しなしの待機方法・未経験の始め方・半年ルールまで事前確認事項とあわせて解説（LINE相談可）。',
  canonicalUrl: 'https://osaka-shinodayamashinchi-recruit.com/basics',
  heroImage: '/images/basics_guide_hero.webp',
  heroImageAlt: '信太山新地で働く前に知っておきたい基礎知識を確認するため、落ち着いた和風ラウンジの机でノートとスマートフォンを手にするイメージ',
};

export const BASICS_DIRECT_ANSWER =
  '【基礎知識の結論】信太山新地（大阪府和泉市・JR信太山駅徒歩約5分）は、飛田新地のような店先での顔出しがなく、待機所（スタンドまたは旅館）で待機して15分単位の短時間接客を行う老舗旅館街です。信太山ガールズは仲介・スカウトを介さないお店直接募集で、15分3,800円〜・即日全額現金日払い・雑費天引き0円・週1日・短時間から相談でき、保証条件や寮の空き状況などの変動項目も応募前にLINEや見学で確認したうえで働くか決められます。';

export const BASICS_CHAPTERS: BasicsChapter[] = [
  {
    id: 'chapter-area-and-direct',
    number: '01',
    label: '基礎と特徴',
    heading: '信太山新地とは？お店直接募集と「顔出しなし」の仕組み',
    directAnswer:
      '信太山新地は大阪府和泉市幸二丁目（JR阪和線「信太山駅」徒歩約5分）にある旅館スタイルの店舗街で、通りの玄関先に座らず待機所で待機するため、通行人に顔を見られにくい働き方が特徴です。',
    bodyParagraphs: [
      '信太山ガールズは外部のスカウト会社や紹介所ではなく、現地で旅館を運営するお店が直接募集している公式求人窓口です。紹介料や中抜きマージンが給与から引かれることはありません。',
      'お仕事が入るまでは冷暖房・Wi-Fiを備えた待機所（スタンドまたは旅館内の待機部屋）で過ごすため、他のエリアのように通り沿いで衣装を着て座って待つことはありません。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.recruitmentMode.value,
      STORE_FACT_DB.verifiedFacts.location.value,
      STORE_FACT_DB.verifiedFacts.waitingStyle.value,
    ],
    links: [
      { label: '運営者情報・店舗概要を見る', path: '/about' },
      { label: '身バレ対策・安全配慮を見る', path: '/safety' },
      { label: '他エリア・他業種比較を見る', path: '/compare' },
    ],
  },
  {
    id: 'chapter-job-and-flow',
    number: '02',
    label: '仕事内容',
    heading: '仕事内容と1日の流れ（15分〜の短時間接客と仲居のサポート）',
    directAnswer:
      'お部屋で行う15分〜60分の短時間1対1接客が中心で、お茶出し・飲酒・営業LINE・客室清掃はなく、時間管理や片付けは仲居スタッフが担当します。',
    bodyParagraphs: [
      'ご案内の合間は待機所で過ごし、仲居スタッフから内線で呼ばれたら旅館のお部屋へ移動します。15分コースを中心に、30分・45分・60分のコースがあり、事前に店舗ルールを確認したうえで接客を行います。',
      '玄関での接客マナー不良者のお断り、コース時間の計測、お部屋の準備・シーツ交換・片付けは裏方の仲居スタッフが担うため、接客以外の雑務に追われることがありません。また避妊具（コンドーム）の着用100%厳守・安全規約違反全面禁止を徹底しています。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.jobScopeAndSafety.value,
      'お茶出し・飲酒・連絡先交換・営業LINE・客室清掃は一切なし',
      '接客を伴わない裏方の「仲居スタッフ職（時給1,500〜2,200円目安・枠要確認）」の相談も可能',
    ],
    links: [
      { label: '仕事内容・1日の流れを詳しく見る', path: '/job' },
      { label: '仲居スタッフとコンパニオンの違いを読む', path: '/blog/shinodayamashinchi-nakai-vs-companion-guide' },
    ],
  },
  {
    id: 'chapter-salary-and-guarantee',
    number: '03',
    label: '給料・日払い',
    heading: '給料・コース別報酬・日払い・保証制度の考え方',
    directAnswer:
      '女性の手取り基準は15分3,800円〜・30分7,600円〜・45分11,400円〜・60分15,200円〜（延長15分毎に+3,800円）で、退勤時に全額現金日払い手渡し・天引き0円です。',
    bodyParagraphs: [
      '求人によっては「お客様料金」を大きく見せる表記もありますが、信太山ガールズでは女性の手元に残る金額（15分3,800円〜）と天引き0円であることを明確に提示しています。',
      'なお、時給保証・待機日給保証の有無や具体的条件については店舗確認待ちの項目も含まれるため、確定していない数値の断定は行いません。期間限定の年末年始お祝い金（2026年12月1日〜2027年1月5日※規定出勤日数あり）や保証条件の有無・詳細は、応募前のLINEまたは面接時に書面・口頭でご確認ください。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.compensationRates.value,
      STORE_FACT_DB.verifiedFacts.guaranteeSystem.value,
      STORE_FACT_DB.verifiedFacts.campaignBonus.value,
    ],
    links: [
      { label: '給料シミュレーター・報酬一覧を見る', path: '/salary' },
      { label: '待機が長い日・保証制度の解説を読む', path: '/blog/shinodayamashinchi-slow-hours-guarantee-guide' },
    ],
  },
  {
    id: 'chapter-workstyle-shift',
    number: '04',
    label: '勤務条件・働き方',
    heading: '勤務時間・週1日・短時間・毎月20日の一斉定休日',
    directAnswer:
      '営業時間は10:00〜24:00の完全自由出勤制で、週1日〜・1日3〜4時間の短時間・昼間のみ・Wワークも相談可能。毎月20日はエリア一斉定休日です。',
    bodyParagraphs: [
      '信太山新地は昼間（10:00〜17:00）から夜（〜24:00）まで営業しているため、本業前後の数時間、お子様のお迎えまでの昼間、週末だけの短期バイトなど、生活リズムに合わせた出勤相談が可能です。',
      'また信太山新地では、曜日に関わらず毎月20日がエリア全体の一斉休業日（定休日）です。出勤ノルマや罰金、休日の出勤催促も設けていません。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.operatingHoursAndHoliday.value,
      '終電上がり・週末限定・月数回のスポット勤務も事前相談が可能',
      '急な体調不良や本業の予定変更も事前連絡で柔軟に調整可能',
    ],
    links: [
      { label: '自由な働き方ガイドを見る', path: '/workstyle' },
      { label: '8タイプ別働き方マッチングを見る', path: '/types' },
      { label: '募集要項一覧表を見る', path: '/requirements' },
    ],
  },
  {
    id: 'chapter-beginner-and-privacy',
    number: '05',
    label: '未経験・身バレ対策',
    heading: '未経験からの始め方と顔バレ・身バレ防止のポイント',
    directAnswer:
      '在籍女性の多くが未経験スタートで、実技テストなしの事前説明から始められます。顔写真非掲載・店先顔出しなし・現金手渡しで身バレに配慮しています。',
    bodyParagraphs: [
      '応募資格は満20歳以上の女性（20代〜40代相談可・20歳未満不可）です。未経験の方には、女性相談窓口スタッフ（あおい）と仲居スタッフが当日の動きやルールを口頭で丁寧に案内するため、事前知識がなくても不安を抱えたまま部屋に入ることはありません。',
      '身バレ対策としては、待機所待機・WebやSNSへの宣材写真掲載なし・完全源氏名・銀行振込を使わない手渡し日払いを徹底しています。マイナンバーや確定申告の不安がある方向けの解説コラムも公開しています。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.eligibility.value,
      '宣材写真撮影・出勤パネル掲載・写メ日記強制は一切なし',
      'タトゥー・傷跡のカバー可否や服装規定はLINEで事前確認可能',
    ],
    links: [
      { label: '未経験者向けガイドを見る', path: '/beginner' },
      { label: '働く前の不安・疑問ガイドを読む', path: '/onayami-guide' },
      { label: 'よくある質問（全66問）を見る', path: '/faq' },
    ],
  },
  {
    id: 'chapter-benefits-and-dorm',
    number: '06',
    label: '待遇・寮・出稼ぎ',
    heading: '天引き0円の待遇一覧とJR信太山駅周辺の個室寮・出稼ぎ',
    directAnswer:
      '衣装無料貸出・無料送迎・無料駐車場・託児費用補助相談に加え、JR信太山駅周辺エリアの家具家電付き個室マンション寮（日額0〜2,000円目安）と往復交通費（規定あり）を相談できます。',
    bodyParagraphs: [
      '待機料や雑費などの店舗側控除がないだけでなく、毎日の衣装は無料貸出で私服手ぶら通勤ができます。JR信太山駅・周辺駅からの無料送迎車や専用駐車場（車・バイク通勤OK）もご利用いただけます。',
      '遠方から出稼ぎや短期滞在を希望される方には、JR信太山駅周辺エリアの完全個室マンション寮や往復交通費支給（規定あり）をご案内しています。寮の空き部屋や光熱費・対象交通費エリアは時期によって異なるため、ご応募前に必ず確認事項としてお伝えしています。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.supportAndBenefits.value,
      '※寮エリアは天王寺・難波ではなくJR信太山駅周辺エリアです',
      '往復交通費の対象路線・必要出勤日数は予約時に事前確認が可能',
    ],
    links: [
      { label: '待遇・福利厚生を詳しく見る', path: '/benefits' },
      { label: '個室寮・出稼ぎガイドを見る', path: '/dorm' },
    ],
  },
  {
    id: 'chapter-shop-selection',
    number: '07',
    label: 'お店選び・半年ルール',
    heading: '信太山新地のお店選びで失敗しない確認ポイントと「半年ルール」',
    directAnswer:
      '信太山新地には一度在籍するとエリア内の他店への移籍が半年間制限される「半年ルール」があるため、入店前に見学・条件説明を受けて納得してから決めることが大切です。',
    bodyParagraphs: [
      '「とりあえず近いから」「紹介されたから」という理由だけで決めると、後から「思っていた環境と違った」と感じても半年ルールによりエリア内で別の旅館へすぐ移ることが難しくなります。',
      'そのため当店では、写真や言葉だけで判断させず、私服手ぶらの見学のみで待機所や清潔さ、仲居スタッフ・女性相談員の雰囲気、保証や日払いの細則をご自身の目で確認いただくことを推奨しています。',
    ],
    checkpoints: [
      STORE_FACT_DB.verifiedFacts.areaRule.value,
      '見学・面接のみ（納得できない場合の当日辞退）も問題ありません',
      '体験入店（お試し）のみでの終了・当日報酬日払いも可能',
    ],
    links: [
      { label: 'お店選び・半年ルールの詳細を見る', path: '/shops' },
      { label: '見学だけ・体験だけで帰る時の判断基準を読む', path: '/blog/shinodayamashinchi-visit-only-decline-guide' },
      { label: '経験者・移籍ガイドを見る', path: '/experienced' },
    ],
  },
  {
    id: 'chapter-apply-flow',
    number: '08',
    label: '応募・面接・見学手順',
    heading: '応募・面接・見学から勤務開始までのステップ',
    directAnswer:
      '公式LINEで質問・予約 → 履歴書不要・私服で見学と条件説明 → 本人希望時のみ体験または勤務開始の順に進むため、相談だけで終わっても差し支えありません。',
    bodyParagraphs: [
      'ご応募前の段階では、匿名・質問だけでも公式LINE（24時間受付）にて女性サポート担当がお答えします。いきなり面接を予約する必要はありません。',
      '面談・見学にお越しになる際は、履歴書は不要で、満20歳以上の年齢確認に使う「顔写真付き公的身分証明書（免許証・マイナンバーカード・パスポート等）1点」のみご持参ください。条件や雰囲気を直接見て納得された場合のみご契約となります。',
    ],
    checkpoints: [
      'STEP 01：公式LINEで匿名相談・疑問の確認',
      'STEP 02：ご希望日時に合わせて見学・面談予約（私服・履歴書不要）',
      'STEP 03：顔写真付き身分証1点で年齢確認・報酬と個別条件の書面／口頭確認',
      'STEP 04：納得した場合のみ体験入店（当日日払い）または勤務開始（見学のみ帰宅も可）',
    ],
    links: [
      { label: '面接・体験入店の流れを詳しく見る', path: '/flow' },
      { label: '面接で必ず聞くべき10の質問＆持ち物チェックを読む', path: '/blog/shinodayamashinchi-interview-10-questions-checklist' },
      { label: 'キーワード別要点まとめを見る', path: '/quick-guide' },
    ],
  },
];

export const BASICS_CONFIRM_TABLE: BasicsComparisonRow[] = [
  {
    topic: '基本報酬・日払い・控除',
    confirmedFact: '15分3,800円〜 / 30分7,600円〜 / 45分11,400円〜 / 60分15,200円〜・即日全額現金日払い・天引き0円',
    preInterviewCheck: 'シフト時間帯ごとの来客リズムと体験入店当日の精算タイミング',
  },
  {
    topic: '時給保証・日給保証・お祝い金',
    confirmedFact: '基本は15分3,800円〜の歩合報酬（時給保証・日給保証の有無や詳細条件は店舗確認待ち）／お祝い金は期間2026/12/1〜2027/1/5（規定条件あり）',
    preInterviewCheck: '時給保証・日給保証の実施有無や金額・対象シフト、お祝い金の規定出勤日数（LINE要確認）',
  },
  {
    topic: '待機環境・身バレ対策',
    confirmedFact: '店先顔出しなし・待機所待機・Web写真非掲載・完全源氏名',
    preInterviewCheck: '実際の待機所や客室・ロッカーの設備環境（事前見学で直接確認）',
  },
  {
    topic: '個室マンション寮・交通費',
    confirmedFact: 'JR信太山駅周辺の個室寮（日額0〜2,000円目安）・往復交通費支給制度・無料送迎',
    preInterviewCheck: '希望日時点の空き部屋状況・光熱費条件・交通費の対象エリア上限',
  },
  {
    topic: '応募要件・仲居職・配慮事項',
    confirmedFact: '満20歳以上の女性・顔写真付き公的身分証1点・履歴書不要・20代〜40代相談可',
    preInterviewCheck: 'タトゥーや傷跡のカバー可否・託児補助上限・仲居スタッフ枠の空き状況',
  },
];
