/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QuerySummaryCard {
  id: string;
  queryLabel: string;
  questionHeading: string;
  directAnswer: string;
  targetPath: string;
  targetLabel: string;
  actionType: 'topic' | 'compare' | 'about' | 'workstyle';
  topicId?: string;
  workstyleSlug?: string;
}

export const QUERY_SUMMARY_CARDS: QuerySummaryCard[] = [
  {
    id: 'q-recruit',
    queryLabel: '信太山新地 求人・直接募集',
    questionHeading: '信太山新地の直接求人と紹介・スカウト経由の違いは？',
    directAnswer:
      '結論：信太山ガールズは仲介業者やスカウトを通さない老舗旅館直営の「お店直接募集」窓口です。紹介料・待機料・雑費などの天引きがなく、仕事内容や報酬・待遇条件を応募前に確認できます。',
    targetPath: '/about',
    targetLabel: '運営者情報・直営店舗概要を見る',
    actionType: 'about',
  },
  {
    id: 'q-salary',
    queryLabel: '信太山新地 給料・日払い',
    questionHeading: '信太山新地の給料・報酬体系と日払いの仕組みは？',
    directAnswer:
      '結論：15分単位の明確なコース報酬（15分 3,800円〜／30分 7,600円〜／45分 11,400円〜／60分 15,200円〜）で、退勤時に全額現金手渡し日払いです。また他店（多くは完全歩合のみ）にはない当店独自の最低時給10,000円保証・待機日給保証制度（規定条件あり）も設けています。',
    targetPath: '/salary',
    targetLabel: '給料・保証条件の詳細を見る',
    actionType: 'topic',
    topicId: 'salary',
  },
  {
    id: 'q-beginner',
    queryLabel: '信太山新地 未経験・体入',
    questionHeading: '信太山新地は未経験でも始められますか？面接や体験入店は？',
    directAnswer:
      '結論：20歳以上の女性であれば未経験の方も応募でき、初めての方からのスタートが多数です。履歴書不要・私服での見学や相談のみも可能で、ご希望に応じて即日日払いの体験入店も相談できます。',
    targetPath: '/beginner',
    targetLabel: '未経験スタート安心ガイドを見る',
    actionType: 'topic',
    topicId: 'beginner',
  },
  {
    id: 'q-job',
    queryLabel: '信太山新地 仕事内容',
    questionHeading: '信太山新地の仕事内容・15分コースの流れとお酒や掃除の有無は？',
    directAnswer:
      '結論：仲居さんの案内で個室へ向かい、15分〜60分の短時間で軽い会話・スキンシップ・避妊具（コンドーム）着用100%厳守のマンツーマン接客を行います（安全規約違反は全面禁止）。お茶出しや飲酒、営業LINE、客室清掃はありません。',
    targetPath: '/job',
    targetLabel: '仕事内容・1日の流れを見る',
    actionType: 'topic',
    topicId: 'job',
  },
  {
    id: 'q-safety',
    queryLabel: '信太山新地 待機・身バレ対策',
    questionHeading: '店先での顔出しはありますか？待機方法と身バレ対策は？',
    directAnswer:
      '結論：信太山新地では飛田新地のように通り沿いの玄関に座って顔を見せる接客は一切なく、待機所（スタンドまたは旅館）で待機します。WebやSNSへの顔写真掲載もなく、源氏名で働けます。',
    targetPath: '/safety',
    targetLabel: '身バレ対策・安全ルールを見る',
    actionType: 'topic',
    topicId: 'safety',
  },
  {
    id: 'q-workstyle',
    queryLabel: '信太山新地 働き方・週1日',
    questionHeading: '週1日・短時間勤務や昼職とのWワーク・定休日はありますか？',
    directAnswer:
      '結論：10:00〜24:00の間で完全自由出勤制のため、週1日・1日3〜4時間の短時間勤務や土日のみ、Wワークも相談可能です。毎月20日は曜日に関わらず信太山新地エリア一斉定休日です。',
    targetPath: '/workstyle',
    targetLabel: '働き方・自由シフトの詳細を見る',
    actionType: 'topic',
    topicId: 'workstyle',
  },
  {
    id: 'q-dorm',
    queryLabel: '信太山新地 寮・出稼ぎ・送迎',
    questionHeading: '個室マンション寮や交通費支給、送迎・託児補助はありますか？',
    directAnswer:
      '結論：JR阪和線「信太山駅」周辺（駅徒歩約5分）に家具家電付きの個室マンション寮（日額0〜2,000円目安）や往復交通費規定支給、無料送迎、駐車場、託児費用補助のご相談に対応しています。',
    targetPath: '/dorm',
    targetLabel: '寮・出稼ぎ・交通費条件を見る',
    actionType: 'topic',
    topicId: 'dorm',
  },
  {
    id: 'q-compare',
    queryLabel: '信太山新地と飛田新地・他業種の違い',
    questionHeading: '信太山新地と飛田新地・メンズエステ・キャバクラの違いは？',
    directAnswer:
      '結論：一番の違いは「店先顔見せの有無（信太山新地は待機所待機で顔出しなし）」と「15分単位の短時間制」です。キャバクラのような飲酒・営業LINE・ノルマがなく、ネット顔出しもないため身バレを抑えられます。',
    targetPath: '/compare',
    targetLabel: '6業種・11項目徹底比較を見る',
    actionType: 'compare',
  },
  {
    id: 'q-parttime',
    queryLabel: '信太山新地 バイト・短期・副業Wワーク',
    questionHeading: '信太山新地は短期バイトや週1日・学生・昼職の副業（Wワーク）でも働けますか？',
    directAnswer:
      '結論：アルバイト感覚での短期勤務や単発、週1日・1日3〜4時間のスキマ勤務も相談可能です。完全自由出勤制で出勤ノルマ・罰金・連絡先交換・営業LINEがなく、ネット顔出しもしないため昼職や学業との副業（Wワーク）でも身バレを抑えて即日日払いで働けます。',
    targetPath: '/types/short-term',
    targetLabel: '短期・単発・3時間バイトガイドを見る',
    actionType: 'workstyle',
    workstyleSlug: 'short-term',
  },
  {
    id: 'q-age',
    queryLabel: '信太山新地 年齢・30代・40代・容姿',
    questionHeading: '信太山新地は何歳から働けますか？30代・40代や容姿に自信がなくても大丈夫？',
    directAnswer:
      '結論：法令および組合規約により満20歳以上の女性が対象（20歳未満・高校生不可）で、20代だけでなく30代・40代の女性からのご相談・応募も受け付けています。モデルのような容姿は必須ではなく、清潔感や落ち着いた接客を重視するためご自身の雰囲気に合わせて相談できます。',
    targetPath: '/requirements',
    targetLabel: '応募資格・年齢条件の詳細を見る',
    actionType: 'topic',
    topicId: 'requirements',
  },
  {
    id: 'q-safety-risk',
    queryLabel: '信太山新地 怖い・危険・安全衛生',
    questionHeading: '信太山新地は怖い・危険って本当？安全ルールや衛生面・罰金ノルマの有無は？',
    directAnswer:
      '結論：事前見学・説明だけで納得できなければその場で辞退でき、出勤ノルマや罰金・強制は一切ありません。客室での避妊具（コンドーム）着用は100%厳守とし、安全規約違反や飲酒・無理な要求は全面禁止のため、不安な点は応募前に女性スタッフへ確認できます。',
    targetPath: '/safety',
    targetLabel: '安全ルール・衛生管理体制を見る',
    actionType: 'topic',
    topicId: 'safety',
  },
  {
    id: 'q-shops-rule',
    queryLabel: '信太山新地 お店選び・半年ルール・退店',
    questionHeading: '失敗しない信太山新地のお店選びと「半年ルール」・退店時の注意点は？',
    directAnswer:
      '結論：信太山新地には一度在籍すると他店への移籍が半年間制限される「半年ルール」があるため、最初のお店選びが重要です。集客状況や保証条件・待機環境・スタッフ対応を事前の見学と面談で比較確認し、退店や休職の申し出方法も応募前に書面と口頭で確認できます。',
    targetPath: '/shops',
    targetLabel: 'お店選び・半年ルール解説を見る',
    actionType: 'topic',
    topicId: 'shops',
  },
];
