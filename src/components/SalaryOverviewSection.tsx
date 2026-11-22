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
    <section
      id="salary-overview"
      className="py-16 sm:py-20 bg-white"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-lg sm:max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
            SALARY SYSTEM
          </p>
          <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug mb-3 text-balance">
            信太山新地のお給料・報酬について
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed text-pretty">
            報酬の基準・受け取り方法・控除の有無・保証制度まで、応募前に知っておきたいポイントをまとめました。
          </p>
        </div>

        {/* Highlight Banner: 15分 3,800円〜 */}
        <div className="bg-gradient-to-r from-[#FFF6F8] via-[#FAF6F8] to-[#F7F2EC] rounded-3xl border border-[#EFE2E7] p-6 sm:p-8 mb-8 text-center">
          <p className="text-xs sm:text-sm font-bold text-[#A65D79] mb-2">
            基本報酬基準（お店直接募集・即日全額現金日払い）
          </p>
          <p className="font-display font-bold text-3xl sm:text-5xl text-[#333333] tracking-tight tabular-nums mb-3">
            15分 <span className="text-[#E85B91]">3,800円〜</span>
          </p>
          <p className="text-xs sm:text-sm text-[#4A4A4A] max-w-2xl mx-auto leading-relaxed">
            お給料は当日の勤務終了時に、その日分を全額現金でお渡しする<strong>即日全額現金日払い</strong>です。
          </p>
        </div>

        {/* Course Comparison Table + Core Salary Mechanics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-start">
          {/* Course Table (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EFE2E7] shadow-[0_2px_12px_rgba(166,93,121,0.04)] overflow-hidden">
            <div className="bg-[#FFF6F8] px-5 py-3.5 border-b border-[#EFE2E7]">
              <h3 className="font-display font-bold text-base text-[#333333] flex items-center gap-2">
                <LucideIcon name="Coins" size={18} className="text-[#E85B91]" />
                <span>コース別 報酬表</span>
              </h3>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F3E7EC] text-[11px] sm:text-xs text-[#7A5463] bg-[#FFFAFC]">
                  <th className="py-2.5 px-4 sm:px-5 font-bold">コース</th>
                  <th className="py-2.5 px-4 sm:px-5 font-bold text-right">報酬基準</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EBEE]">
                {courseRates.map((rate) => (
                  <tr key={rate.duration}>
                    <td className="py-3.5 px-4 sm:px-5">
                      <span className="block font-bold text-sm text-[#333333]">
                        {rate.duration}
                      </span>
                      <span className="block text-[11px] text-[#666666]">{rate.note}</span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right font-display font-bold text-lg sm:text-xl text-[#A65D79] tabular-nums whitespace-nowrap">
                      {rate.pay}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3 Structured Rule Cards (7 cols): Calculation, Payout Timing, Deductions */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            <div className="rounded-2xl bg-[#FAF6F8] border border-[#EFE2E7] p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <LucideIcon name="Calculator" size={18} className="text-[#A65D79]" />
                <h3 className="font-display font-bold text-base text-[#333333]">
                  報酬の計算方法
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                15分3,800円〜を基本単位として、30分7,600円〜、45分11,400円〜、60分15,200円〜のようにコース時間に応じて明確に設定されています。延長時も15分単位で加算されます。
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF6F8] border border-[#EFE2E7] p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <LucideIcon name="Banknote" size={18} className="text-[#A65D79]" />
                <h3 className="font-display font-bold text-base text-[#333333]">
                  報酬の受取タイミング（即日全額現金日払い）
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                その日に勤務した分の報酬は、当日の終業時（退勤時）に現金で全額手渡しします。お試し勤務（体験入店）の報酬も同様に、当日退勤時にお渡ししています。
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF6F8] border border-[#EFE2E7] p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <LucideIcon name="Receipt" size={18} className="text-[#A65D79]" />
                <h3 className="font-display font-bold text-base text-[#333333]">
                  天引き・控除の有無
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                仲介業者を介さないお店直接募集のため紹介手数料の中抜きはなく、衣装代・待機料・雑費などの店舗側天引きも0円です。（※確定申告など税務手続きはご自身の収入状況に応じて必要となります）
              </p>
            </div>
          </div>
        </div>

        {/* Guarantee Content & Transparent Conditions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="rounded-2xl bg-[#FFF6F8] border border-[#EFE2E7] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <LucideIcon name="ShieldCheck" size={19} className="text-[#A65D79]" />
              <h3 className="font-display font-bold text-base sm:text-lg text-[#333333]">
                保証制度の内容
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed mb-3">
              信太山ガールズでは、通常のコース歩合とは別に、出勤時の安心につながるサポートとして次の保証制度を設けています。
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-[#333333]">
              <li className="flex items-start gap-2">
                <LucideIcon name="Check" size={15} className="text-[#E85B91] shrink-0 mt-0.5" />
                <span><strong>最低時給保証制度</strong>（時給10,000円基準の保証制度）</span>
              </li>
              <li className="flex items-start gap-2">
                <LucideIcon name="Check" size={15} className="text-[#E85B91] shrink-0 mt-0.5" />
                <span><strong>待機日給保証制度</strong>（待機時間に応じた日給保証の仕組み）</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[#F7F2EC]/80 border border-[#E9DFD4] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <LucideIcon name="ClipboardList" size={19} className="text-[#A65D79]" />
              <h3 className="font-display font-bold text-base sm:text-lg text-[#333333]">
                保証の適用条件・事前確認事項
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed mb-3">
              最低時給保証・待機日給保証は、適用となる条件を曖昧にせず事前にご説明しています。詳細な基準はご希望の勤務スタイルや時期によって異なるため、下記の項目は<strong>応募前・面接時の確認事項</strong>として書面・口頭でご案内します。
            </p>
            <ul className="space-y-1.5 text-xs text-[#4A4A4A]">
              <li>・<strong>対象者：</strong>新規入店・レギュラー勤務・体験入店等の対象区分</li>
              <li>・<strong>勤務条件：</strong>最低出勤日数、連続勤務時間、遅刻・早退有無などの適用要件</li>
              <li>・<strong>対象時間：</strong>保証対象となる時間帯・曜日の規定</li>
              <li>・<strong>他の報酬との関係：</strong>コース歩合合計が保証額を超えた場合は歩合支給、下回った場合に保証適用となる精算ルール等</li>
            </ul>
          </div>
        </div>

        {/* Income Examples (Explicitly Marked as Estimates) */}
        <div className="rounded-2xl bg-[#FAF6F8] border border-[#EFE2E7] p-5 sm:p-7 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h3 className="font-display font-bold text-base sm:text-lg text-[#333333] flex items-center gap-2">
              <LucideIcon name="BarChart3" size={18} className="text-[#E85B91]" />
              <span>勤務例・収入目安（※条件別の試算例）</span>
            </h3>
            <span className="text-xs font-bold text-[#85465F]">
              ※実際の収入を保証するものではありません
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {incomeExamples.map((ex) => (
              <div
                key={ex.label}
                className="bg-white rounded-xl border border-[#EFE2E7] p-4 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#A65D79] mb-1">
                    {ex.label}
                  </p>
                  <p className="text-xs font-medium text-[#555555] mb-2">
                    条件：{ex.condition}
                  </p>
                  <p className="text-[11px] text-[#666666] leading-relaxed mb-2.5 tabular-nums">
                    試算内訳：{ex.breakdown}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-[#F5EBEE]">
                  <p className="font-display font-bold text-base text-[#333333] tabular-nums">
                    {ex.estimate}
                  </p>
                  <p className="text-xs font-medium text-[#85465F] tabular-nums">
                    {ex.note}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] sm:text-xs text-[#666666] mt-4 leading-relaxed">
            ※上記はコース時間と本数を仮定した「目安」です。当日の来客状況や勤務時間・シフト条件によって支給額は変動します。ご希望の出勤ペースでの現実的な収入目安や保証適用可否については、LINE相談・面接時に個別にご説明しています。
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
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#A65D79] hover:bg-[#8E4C66] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-[0_2px_10px_rgba(166,93,121,0.2)]"
          >
            <span>お給料・待遇の詳しいページを見る</span>
            <LucideIcon name="ArrowRight" size={16} />
          </a>
          <button
            type="button"
            onClick={onCtaclick}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-bold text-sm border border-[#E2CED6] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={16} className="text-[#06C755]" />
            <span>報酬や保証条件をLINEで確認する</span>
          </button>
        </div>
      </div>
    </section>
  );
}
