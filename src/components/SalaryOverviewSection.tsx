/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface SalaryOverviewSectionProps {
  onNavigateSalaryDetail: () => void;
  onCtaclick: () => void;
}

export default function SalaryOverviewSection({
  onNavigateSalaryDetail,
  onCtaclick,
}: SalaryOverviewSectionProps) {
  const courseRates = [
    { duration: '15分コース', pay: '3,800円〜', note: '基本の短時間コース' },
    { duration: '30分コース', pay: '7,600円〜', note: '15分基準×2' },
    { duration: '45分コース', pay: '11,400円〜', note: '15分基準×3' },
    { duration: '60分コース', pay: '15,200円〜', note: '15分基準×4（以降15分毎加算）' },
  ];

  const incomeExamples = [
    {
      label: '例1｜Wワーク・短時間シフトの目安',
      condition: '週2日・1日4時間（18:00〜22:00目安）',
      breakdown: '15分×2本（7,600円）＋30分×1本（7,600円）〜30分×3本（22,800円）',
      estimate: '日給目安：15,200円〜22,800円',
      note: '月8日稼働時の目安：約12万〜18万円',
    },
    {
      label: '例2｜夕方〜夜の週3日シフトの目安',
      condition: '週3日・1日6時間（17:00〜23:00目安）',
      breakdown: '15分×3本＋30分×2本（26,600円）〜30分×5本（38,000円）',
      estimate: '日給目安：26,600円〜38,000円',
      note: '月12日稼働時の目安：約31万〜45万円',
    },
    {
      label: '例3｜日中の長時間シフトの目安',
      condition: '週4日・1日8時間（11:00〜19:00目安）',
      breakdown: '30分×5本（38,000円）〜30分×6本＋45分×1本（57,000円）',
      estimate: '日給目安：38,000円〜57,000円',
      note: '月16日稼働時の目安：約60万〜91万円',
    },
  ];

  return (
    <section id="salary-overview" className="py-16 sm:py-20 bg-white">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-9 sm:mb-11">
          <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
            SALARY SYSTEM
          </p>
          <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance">
            信太山新地の給料はいくら？日払い対応と計算システム
          </h2>
          <p className="text-sm sm:text-base text-[#5A4F4B] leading-relaxed text-pretty">
            15分3,800円〜の明確なコース報酬で、退勤時に全額現金でお渡しする即日日払いに対応しています（天引き0円）。計算方法や支給のタイミング、事前の確認事項まで応募前にご覧いただけます。
          </p>
        </div>

        {/* Highlight Card */}
        <div className="bg-[#FCFBF8] rounded-2xl border border-[#EAE0D5] p-6 sm:p-8 mb-8 text-center">
          <p className="text-xs sm:text-sm font-bold text-[#9E5465] mb-2">
            基本報酬基準（お店直接募集・即日全額現金日払い）
          </p>
          <p className="font-display font-bold text-3xl sm:text-5xl text-[#3D3431] tracking-tight tabular-nums mb-3">
            15分 <span className="text-[#884353]">3,800円〜</span>
          </p>
          <p className="text-xs sm:text-sm text-[#5A4F4B] max-w-2xl mx-auto leading-relaxed">
            その日の勤務終了時（退勤時）に、当日分を全額現金でお渡しする<strong>即日全額現金日払い</strong>です。
          </p>
        </div>

        {/* Course Table + Core Salary Mechanics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-start">
          {/* Course Table (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE0D5] overflow-hidden">
            <div className="bg-[#F5EFE8] px-5 py-3.5 border-b border-[#EAE0D5]">
              <h3 className="font-display font-bold text-base text-[#3D3431] flex items-center gap-2">
                <LucideIcon name="Coins" size={18} className="text-[#9E5465]" />
                <span>給与体系（コース別 報酬表）</span>
              </h3>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0D5] text-[11px] sm:text-xs text-[#786B66] bg-[#FCFBF8]">
                  <th className="py-2.5 px-4 sm:px-5 font-bold">コース</th>
                  <th className="py-2.5 px-4 sm:px-5 font-bold text-right">報酬基準</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E9E0]">
                {courseRates.map((rate) => (
                  <tr key={rate.duration}>
                    <td className="py-3.5 px-4 sm:px-5">
                      <span className="block font-bold text-sm text-[#3D3431]">
                        {rate.duration}
                      </span>
                      <span className="block text-[11px] text-[#786B66]">{rate.note}</span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right font-display font-bold text-lg sm:text-xl text-[#884353] tabular-nums whitespace-nowrap">
                      {rate.pay}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3 Rule Cards (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            <div className="rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5] p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <LucideIcon name="Calculator" size={18} className="text-[#9E5465]" />
                <h3 className="font-display font-bold text-base text-[#3D3431]">
                  計算方法
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
                15分3,800円〜を基準単位とし、30分7,600円〜、45分11,400円〜、60分15,200円〜のように時間に応じて明確に設定されています。延長時も15分単位で加算され、当日のご案内コース合計が報酬となります。
              </p>
            </div>

            <div className="rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5] p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <LucideIcon name="Banknote" size={18} className="text-[#9E5465]" />
                <h3 className="font-display font-bold text-base text-[#3D3431]">
                  支払い方法とタイミング
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
                勤務終了時（退勤時）に、当日分のお給料を全額現金でお渡しする即日全額現金日払いです。お試し勤務（体験入店）をご希望いただいた場合も、同様に当日現金でお受け取りいただけます。
              </p>
            </div>

            <div className="rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5] p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <LucideIcon name="Receipt" size={18} className="text-[#9E5465]" />
                <h3 className="font-display font-bold text-base text-[#3D3431]">
                  控除や天引きの有無
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed">
                外部スカウト・紹介仲介業者を介さないお店直接募集のため紹介手数料の中抜きはなく、衣装レンタル代・待機料・雑費などの店舗側からの天引きも0円です。（※税務手続き等はご自身の収入状況に応じた確認が必要です）
              </p>
            </div>
          </div>
        </div>

        {/* Guarantee Confirmation & Pre-Application Verification */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="rounded-2xl bg-[#F8EFF1]/55 border border-[#EAE0D5] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <LucideIcon name="ShieldCheck" size={19} className="text-[#9E5465]" />
              <h3 className="font-display font-bold text-base sm:text-lg text-[#3D3431]">
                報酬計算の基本と保証についての注意点
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-3">
              基本は15分3,800円〜の明確なコース別報酬（歩合制）です。時給保証や待機日給保証の制度有無・金額・適用可否については時期や勤務形態によって異なり、現在詳細確認中のため一律の断定表記は行っていません。
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-[#3D3431]">
              <li className="flex items-start gap-2">
                <LucideIcon name="Check" size={15} className="text-[#9E5465] shrink-0 mt-0.5" />
                <span><strong>コース別歩合基準：</strong>15分3,800円〜・手取り100%（雑費・紹介料天引き0円）</span>
              </li>
              <li className="flex items-start gap-2">
                <LucideIcon name="Check" size={15} className="text-[#9E5465] shrink-0 mt-0.5" />
                <span><strong>時給保証・日給保証の有無：</strong>実施状況や適用条件は事前確認事項（要LINE確認）</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[#F5EFE8]/75 border border-[#EAE0D5] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <LucideIcon name="ClipboardList" size={19} className="text-[#9E5465]" />
              <h3 className="font-display font-bold text-base sm:text-lg text-[#3D3431]">
                応募前・面談時の事前確認事項
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-3">
              保証制度や特別手当はすべての出勤に無条件適用されるものではありません。応募前・面接時にご希望シフトで何が適用されるかを書面と口頭でご確認ください。
            </p>
            <ul className="space-y-1.5 text-xs text-[#5A4F4B]">
              <li>・<strong>保証制度の要否確認：</strong>現在の時給保証・待機日給保証の有無と対象区分</li>
              <li>・<strong>勤務条件：</strong>対象となるシフト時間帯・連続待機時間・出勤日数の要件</li>
              <li>・<strong>お祝い金条件：</strong>対象期間（2026/12/1〜2027/1/5）と規定出勤日数の確認</li>
              <li>・<strong>精算方法：</strong>当日の日払い手渡し範囲と後日精算分の区別</li>
            </ul>
          </div>
        </div>

        {/* Income Examples (Explicitly Marked as Reference Estimates) */}
        <div className="rounded-2xl bg-[#FCFBF8] border border-[#EAE0D5] p-5 sm:p-7 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h3 className="font-display font-bold text-base sm:text-lg text-[#3D3431] flex items-center gap-2">
              <LucideIcon name="BarChart3" size={18} className="text-[#9E5465]" />
              <span>勤務日数・時間別の収入目安（試算例）</span>
            </h3>
            <span className="text-xs font-bold text-[#884353]">
              ※実際の収入を保証するものではありません
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {incomeExamples.map((ex) => (
              <div
                key={ex.label}
                className="bg-white rounded-xl border border-[#EAE0D5] p-4 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#9E5465] mb-1">
                    {ex.label}
                  </p>
                  <p className="text-xs font-medium text-[#5A4F4B] mb-2">
                    条件：{ex.condition}
                  </p>
                  <p className="text-[11px] text-[#786B66] leading-relaxed mb-2.5 tabular-nums">
                    試算内訳：{ex.breakdown}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-[#F1E9E0]">
                  <p className="font-display font-bold text-base text-[#3D3431] tabular-nums">
                    {ex.estimate}
                  </p>
                  <p className="text-xs font-medium text-[#884353] tabular-nums">
                    {ex.note}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] sm:text-xs text-[#786B66] mt-4 leading-relaxed">
            ※上記はコース時間と本数を仮定した試算例です。実際の支給額は当日の来客状況・時間帯・ご自身のシフト条件によって変動します。
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <a
            href="/salary"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSalaryDetail();
            }}
            id="salary-overview-detail-btn"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>お給料・待遇の詳しいページを見る</span>
            <LucideIcon name="ArrowRight" size={16} />
          </a>
          <button
            type="button"
            onClick={onCtaclick}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold text-sm shadow-[0_3px_12px_rgba(6,199,85,0.22)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={16} className="fill-white" />
            <span>報酬や保証条件をLINEで確認する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
