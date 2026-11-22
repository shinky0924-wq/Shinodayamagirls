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
      note: '※法令および組合規約に基づき20歳未満の方はご応募いただけません。面接時は年齢確認のため、顔写真付き公的身分証明書（免許証・マイナンバーカード・パスポート等）が1点必要です。',
      spanFull: false,
    },
    {
      number: '02',
      label: '給与・報酬',
      value: '15分 3,800円〜 / 30分 7,600円〜 / 45分 11,400円〜 / 60分 15,200円〜',
      note: '※退勤時に即日全額現金日払い（紹介料・衣装代・雑費の天引き0円）。最低時給10,000円保証・待機日給保証制度あり（適用対象・時間等の条件は面接時に事前ご説明します）。',
      spanFull: false,
    },
    {
      number: '03',
      label: '勤務時間',
      value: '10:00〜24:00の間で希望相談制',
      note: '※「昼間だけ」「夕方まで」「1日3〜4時間の短時間」など、ご自身の生活リズムに合わせてシフトをご相談いただけます。',
      spanFull: false,
    },
    {
      number: '04',
      label: '休日・シフト',
      value: '週1日〜・月数回・短期勤務相談可（完全自由出勤制）',
      note: '※出勤ノルマ・罰金はありません。なお、毎月20日は信太山新地エリア一斉定休日となります。',
      spanFull: false,
    },
    {
      number: '05',
      label: '待遇・サポート',
      value: 'お店直接募集・店先顔出しなし・待機所待機・衣装無料貸出・個室寮／送迎／交通費／託児サポート相談可',
      note: '※寮はJR信太山駅周辺に完備（日額0〜2,000円目安）。往復交通費支給（規定・領収書条件あり）、駅送迎・専用駐車場・提携託児所補助の対象条件は事前にご案内します。',
      spanFull: false,
    },
    {
      number: '06',
      label: '勤務地・アクセス',
      value: '大阪府和泉市 幸二丁目（信太山新地）／JR阪和線「信太山駅」徒歩約5分',
      note: '※信太山ガールズ（老舗旅館直営）でのお仕事です。事前見学の際は駅からの合流・送迎もご相談いただけます。',
      spanFull: false,
    },
    {
      number: '07',
      label: '応募方法',
      value: '公式LINEより24時間受付（質問のみ・事前見学の相談可）',
      note: '※履歴書は不要で、普段着のまま見学・説明にお越しいただけます。お試し勤務（体験入店）をご希望の場合も事前説明のうえご判断いただけます。',
      spanFull: true,
    },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigatePath) {
      e.preventDefault();
      onNavigatePath(path);
    }
  };

  return (
    <section className="py-16 sm:py-20 bg-[#FAF6F8] border-y border-[#F3E5EA]" id="jobs">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            JOB REQUIREMENTS
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            信太山新地　信太山ガールズの募集要項
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            仲介業者を通さない、信太山ガールズ直接募集の公式募集要項です。応募前に条件をご確認いただけます。
          </p>
        </div>

        {/* 2-Column Structured Grid on PC, 1-Column on Mobile (Exact 1..7 Order) */}
        <div className="bg-white rounded-3xl border border-[#E8D7DE] shadow-[0_4px_20px_rgba(166,93,121,0.05)] overflow-hidden mb-7">
          <div className="bg-[#A65D79] px-5 sm:px-7 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg">
                信太山ガールズ 公式募集要項
              </h3>
              <p className="text-xs text-white/90">
                お店直接採用・履歴書不要・事前見学OK
              </p>
            </div>
            <span className="text-xs font-bold bg-white/15 px-3 py-1 rounded-lg border border-white/25">
              20歳以上の女性対象
            </span>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-[#EFE2E7]">
            {requirementsData.map((item) => (
              <div
                key={item.label}
                className={`bg-white p-5 sm:p-6 ${item.spanFull ? 'md:col-span-2' : ''}`}
              >
                <dt className="flex items-center gap-2 font-display font-bold text-sm text-[#A65D79] mb-1.5">
                  <span className="text-xs tabular-nums text-[#E85B91]">{item.number}</span>
                  <span>{item.label}</span>
                </dt>
                <dd>
                  <p className="font-bold text-sm sm:text-[15px] text-[#333333] leading-relaxed">
                    {item.value}
                  </p>
                  {item.note && (
                    <p className="text-xs text-[#666666] mt-1.5 leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* E-E-A-T Verification & Direct Links */}
        <div className="mb-8 rounded-2xl bg-white border border-[#E8D7DE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            <p className="font-bold text-[#85465F] mb-0.5">
              法令遵守・事前説明徹底（20歳未満不可・公的身分証確認）
            </p>
            <p className="text-xs text-[#666666]">
              条件面・禁止事項・保証規定は面接時に事前ご説明し、納得いただいた上で勤務開始となります。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 text-xs font-bold text-[#A65D79] shrink-0">
            <a
              href="/about"
              onClick={(e) => handleLinkClick(e, '/about')}
              className="underline hover:text-[#E85B91]"
            >
              運営者情報・店舗概要
            </a>
            <a
              href="/policy"
              onClick={(e) => handleLinkClick(e, '/policy')}
              className="underline hover:text-[#E85B91]"
            >
              掲載ポリシー・安全規約
            </a>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onCtaclick}
            id="job-requirements-line-cta"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-sm sm:text-base shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={18} className="fill-white" />
            <span>LINEで募集要項について質問する</span>
          </button>

          <a
            href="/requirements"
            onClick={(e) => {
              e.preventDefault();
              onNavigateDetail();
            }}
            id="job-requirements-detail-btn"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-bold text-xs sm:text-sm border border-[#E2CED6] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>必要書類・募集条件の詳細を見る</span>
            <LucideIcon name="ArrowRight" size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
