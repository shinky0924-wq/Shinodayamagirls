/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface JobRequirementsSectionProps {
  onCtaclick: () => void;
  onNavigateDetail: () => void;
  onNavigatePath?: (path: string) => void;
}

export default function JobRequirementsSection({
  onCtaclick,
  onNavigateDetail,
  onNavigatePath,
}: JobRequirementsSectionProps) {
  const requirementsData = [
    {
      number: '01',
      label: '応募資格',
      value: '20歳以上の女性（未経験・経験者、20代〜40代相談可）',
      note: '※法令および組合規約に基づき20歳未満の方はご応募いただけません。面談・見学時は年齢確認のため、顔写真付き公的身分証明書（運転免許証・マイナンバーカード・パスポート等）が1点必要です。',
    },
    {
      number: '02',
      label: '給与・報酬',
      value: '15分 3,800円〜 / 30分 7,600円〜 / 45分 11,400円〜 / 60分 15,200円〜',
      note: '※勤務終了時に即日全額現金日払い（紹介料・衣装代・待機料・雑費の天引き0円）。最低時給10,000円保証・待機日給保証制度あり（適用対象・連続待機時間等の条件は応募前・面談時に事前ご説明します）。',
    },
    {
      number: '03',
      label: '勤務時間',
      value: '10:00〜24:00の間で希望相談制（週1日〜・短時間・短期勤務相談可）',
      note: '※「昼間だけ」「夕方まで」「1日3〜4時間の短時間」など生活リズムに合わせて相談できます。出勤ノルマ・罰金はありません。なお、毎月20日は信太山新地エリア一斉定休日です。',
    },
    {
      number: '04',
      label: '待遇',
      value: 'お店直接募集・店先顔出しなし・衣装無料貸出・個室寮／送迎／交通費／託児サポート相談可',
      note: '※寮はJR信太山駅周辺エリアに完備（日額0〜2,000円目安）。JR信太山駅からの送迎、専用駐車場、規定に基づく往復交通費支給、提携託児費用サポートのご相談に対応しています。',
    },
    {
      number: '05',
      label: '詳細条件',
      value: '勤務地：大阪府和泉市幸二丁目（信太山新地／JR阪和線「信太山駅」徒歩約5分）',
      note: '※待機は専用待機所（スタンドまたは旅館内）で行い、お茶出し・飲酒・連絡先交換・営業LINE・客室清掃はありません。避妊具着用100%厳守・Web/SNSへの顔写真非掲載・完全源氏名での勤務です。',
    },
    {
      number: '06',
      label: '応募方法',
      value: '公式LINEより24時間受付（質問のみ・事前見学の相談可）',
      note: '※履歴書は不要で、普段着のまま見学・説明にお越しいただけます。お試し勤務（体験入店・当日現金払い）もご希望に応じて事前にご相談いただけます。',
    },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigatePath) {
      e.preventDefault();
      onNavigatePath(path);
    }
  };

  return (
    <section
      className="py-16 sm:py-20 bg-[#F5EFE8]/65 border-y border-[#EAE0D5]"
      id="jobs"
    >
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            JOB REQUIREMENTS
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            募集要項
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            仲介業者を通さない、信太山新地・信太山ガールズ直接募集の公式募集要項です。応募前にすべての条件をご確認いただけます。
          </p>
        </div>

        {/* Exact 1..6 Order Table */}
        <div className="bg-white rounded-2xl border border-[#EAE0D5] shadow-[0_4px_18px_rgba(61,52,49,0.04)] overflow-hidden mb-7">
          <div className="bg-[#9E5465] px-5 sm:px-7 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg">
                信太山新地　信太山ガールズ 公式募集要項
              </h3>
              <p className="text-xs text-white/90">
                お店直接募集 · 履歴書不要 · 事前見学OK
              </p>
            </div>
            <span className="text-xs font-bold bg-white/15 px-3 py-1 rounded-lg border border-white/25">
              20歳以上の女性対象
            </span>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-[#EAE0D5]">
            {requirementsData.map((item) => (
              <div key={item.label} className="bg-white p-5 sm:p-6">
                <dt className="flex items-center gap-2 font-display font-bold text-sm text-[#884353] mb-1.5">
                  <span className="text-xs tabular-nums text-[#9E5465]">{item.number}</span>
                  <span>{item.label}</span>
                </dt>
                <dd>
                  <p className="font-bold text-sm sm:text-[15px] text-[#3D3431] leading-relaxed">
                    {item.value}
                  </p>
                  {item.note && (
                    <p className="text-xs text-[#5A4F4B] mt-1.5 leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Verification & Governance Bar */}
        <div className="mb-8 rounded-2xl bg-white border border-[#EAE0D5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
            <p className="font-bold text-[#884353] mb-0.5">
              法令遵守・事前説明徹底（20歳未満不可・公的身分証確認）
            </p>
            <p className="text-xs text-[#786B66]">
              条件面・禁止事項・保証規定は面談時に事前ご説明し、納得いただいた上で勤務開始となります。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 text-xs font-bold text-[#9E5465] shrink-0">
            <a
              href="/about"
              onClick={(e) => handleLinkClick(e, '/about')}
              className="underline hover:text-[#884353]"
            >
              運営者情報・店舗概要
            </a>
            <a
              href="/policy"
              onClick={(e) => handleLinkClick(e, '/policy')}
              className="underline hover:text-[#884353]"
            >
              掲載ポリシー・個人情報保護
            </a>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onCtaclick}
            id="job-requirements-line-cta"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={17} className="fill-white" />
            <span>LINEで募集要項について質問する</span>
          </button>

          <a
            href="/requirements"
            onClick={(e) => {
              e.preventDefault();
              onNavigateDetail();
            }}
            id="job-requirements-detail-btn"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-[#F8EFF1] text-[#884353] font-bold text-xs sm:text-sm border border-[#DFC8CE] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>必要書類・募集条件の詳細を見る</span>
            <LucideIcon name="ArrowRight" size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
