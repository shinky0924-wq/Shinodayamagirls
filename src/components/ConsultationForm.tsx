/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { LINE_OFFICIAL_URL } from '../data';
import LucideIcon from './LucideIcon';
import { SiteContent } from '../siteContent';
import { trackTemplateCopy } from '../analytics';

interface ConsultationFormProps {
  content: SiteContent['consultation'];
  initialMessage?: string;
  onClearInitialMessage?: () => void;
  onScrollToRequirements?: () => void;
}

export default function ConsultationForm({
  content,
  initialMessage,
  onClearInitialMessage,
  onScrollToRequirements,
}: ConsultationFormProps) {
  const [copied, setCopied] = useState(false);
  const [showTemplateHelper, setShowTemplateHelper] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const defaultTemplate = `${content.templateText}${initialMessage ? '\n' + initialMessage : ''}`;

  useEffect(() => {
    if (initialMessage) {
      setShowTemplateHelper(true);
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [initialMessage]);

  const handleCopy = () => {
    navigator.clipboard.writeText(defaultTemplate).then(() => {
      setCopied(true);
      trackTemplateCopy('consultation_box');
      import('../firebase')
        .then(({ submitConsultation }) =>
          submitConsultation({
            name: 'LINE相談希望者（メッセージコピー）',
            contact: '公式LINE遷移',
            message: defaultTemplate,
            source: 'consultation_box',
          })
        )
        .catch(() => {});
      setTimeout(() => setCopied(false), 2000);
      if (onClearInitialMessage) {
        onClearInitialMessage();
      }
    });
  };

  const handleScrollJobs = () => {
    if (onScrollToRequirements) {
      onScrollToRequirements();
    } else {
      document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={containerRef}
      className="py-16 sm:py-20 bg-[#F5EFE8]/70 border-y border-[#EAE0D5]"
      id="consultation"
    >
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 text-center">
        <p className="text-xs font-bold tracking-[0.18em] text-[#9E5465] uppercase mb-2">
          LINE CONSULTATION
        </p>

        <h2 className="font-display font-bold text-[24px] sm:text-3xl text-[#3D3431] mb-4 leading-snug text-balance max-w-lg sm:max-w-2xl mx-auto">
          {content.title || 'まずは気になることを相談してみませんか？'}
        </h2>

        <div className="font-sans text-sm sm:text-base text-[#5A4F4B] leading-relaxed max-w-lg sm:max-w-2xl mx-auto mb-8 space-y-2.5 text-pretty">
          <p className="font-bold text-[#3D3431]">応募を決めていなくても大丈夫です。</p>
          <p>
            「仕事内容をもっと詳しく知りたい」「お給料や待遇について確認したい」「自分に合った働き方ができるか相談したい」など、まずはお気軽にお問い合わせください。
          </p>
          <p>無理に応募を勧めることはありませんので、納得できるまでご相談ください。</p>
        </div>

        {/* Primary CTA Card */}
        <div className="bg-white rounded-2xl border border-[#EAE0D5] shadow-[0_8px_28px_rgba(61,52,49,0.06)] p-6 sm:p-9 max-w-2xl mx-auto">
          <p className="text-xs sm:text-sm font-bold text-[#884353] mb-5 flex items-center justify-center gap-2 flex-wrap">
            <span>{content.badgeText || '24時間受付'}</span>
            <span aria-hidden="true">·</span>
            <span>{content.lineBadgeText || '質問のみ・匿名相談OK'}</span>
            <span aria-hidden="true">·</span>
            <span>女性サポート担当対応</span>
          </p>

          <div className="flex flex-col gap-3.5">
            <a
              href={LINE_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              id="consultation-line-cta-btn"
              className="w-full min-h-[58px] font-display font-bold py-4 sm:py-5 px-6 sm:px-8 rounded-xl shadow-[0_6px_20px_rgba(6,199,85,0.28)] hover:bg-[#05b34c] active:bg-[#049b42] transition-colors flex items-center justify-center gap-3 text-white bg-[#06C755] text-base sm:text-xl leading-tight"
            >
              <LucideIcon name="MessageCircle" className="shrink-0 fill-white" size={24} />
              <span>{content.lineButtonText || 'LINEで相談する'}</span>
              <LucideIcon name="ArrowRight" className="shrink-0" size={20} />
            </a>

            <button
              type="button"
              onClick={handleScrollJobs}
              id="consultation-requirements-btn"
              className="w-full min-h-[48px] font-display font-bold py-3.5 px-6 rounded-xl bg-[#FCFBF8] hover:bg-[#F5EFE8] text-[#3D3431] border border-[#DFD2C5] transition-colors flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
            >
              <LucideIcon name="ClipboardList" size={18} className="text-[#9E5465]" />
              <span>募集要項をもう一度確認する</span>
            </button>
          </div>

          <p className="text-xs text-[#786B66] mt-3.5 whitespace-pre-line">
            {content.lineSubtitle || '応募を決める前の質問や見学のご希望だけでも大丈夫です。'}
          </p>

          {/* Optional Copy Helper Toggle */}
          <div className="mt-5 pt-4 border-t border-[#F1E9E0]">
            <button
              type="button"
              onClick={() => setShowTemplateHelper(!showTemplateHelper)}
              className="text-xs font-bold text-[#9E5465] hover:text-[#884353] inline-flex items-center gap-1 cursor-pointer min-h-[44px]"
            >
              <LucideIcon name={showTemplateHelper ? 'ChevronUp' : 'Copy'} size={13} />
              <span>
                {showTemplateHelper ? '相談テンプレートを閉じる' : 'LINEで送る文章のテンプレートを見る'}
              </span>
            </button>

            {showTemplateHelper && (
              <div className="mt-2 bg-[#FCFBF8] border border-[#EAE0D5] rounded-xl p-4 text-left">
                <p className="text-xs text-[#5A4F4B] font-medium mb-2">
                  {content.copySubtitle}
                </p>
                <div className="w-full bg-white border border-[#EAE0D5] rounded-xl py-3 px-4 font-sans text-xs sm:text-sm text-[#3D3431] select-all mb-3 leading-relaxed whitespace-pre-wrap">
                  {defaultTemplate}
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    copied
                      ? 'bg-[#F8EFF1] text-[#884353] border border-[#9E5465]'
                      : 'bg-[#3D3431] text-white hover:bg-[#5A4F4B]'
                  }`}
                >
                  <LucideIcon name={copied ? 'Check' : 'Copy'} size={15} />
                  <span>{copied ? 'コピーしました' : content.copyButtonText}</span>
                </button>
              </div>
            )}
          </div>

          <p className="text-[11px] text-[#786B66] mt-3 whitespace-pre-line">
            {content.privacyNote}
          </p>
        </div>
      </div>
    </section>
  );
}
