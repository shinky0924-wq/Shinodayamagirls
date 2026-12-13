/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { LINE_OFFICIAL_URL } from '../data';
import LucideIcon from './LucideIcon';
import { SiteContent } from '../siteContent';
import {
  trackTemplateCopy,
  getAttributionSnapshot,
  getOrCreateSessionRefCode,
} from '../analytics';

interface ConsultationFormProps {
  content: SiteContent['consultation'];
  initialMessage?: string;
  onClearInitialMessage?: () => void;
  onScrollToRequirements?: () => void;
}

const CONSULTATION_TOPICS = [
  {
    id: 'general',
    label: 'まずは質問・条件確認',
    snippet: '',
  },
  {
    id: 'beginner',
    label: '未経験・見学について',
    snippet: '・未経験のため、まずは見学と詳しい説明だけお聞きしたいです。',
  },
  {
    id: 'salary',
    label: 'お給料・日払い・お祝い金',
    snippet: '・日払いの流れや、保証制度・お祝い金の適用条件を確認したいです。',
  },
  {
    id: 'shift',
    label: '週1・昼間・掛け持ち希望',
    snippet: '・週1日〜や昼間のみ／掛け持ちで無理なく働けるか相談したいです。',
  },
  {
    id: 'dorm',
    label: '個室寮・交通費・タトゥー確認',
    snippet: '・個室寮の空き状況や交通費規定／タトゥー基準など事前に確認したい点があります。',
  },
] as const;

export default function ConsultationForm({
  content,
  initialMessage,
  onClearInitialMessage,
  onScrollToRequirements,
}: ConsultationFormProps) {
  const [copied, setCopied] = useState(false);
  const [showTemplateHelper, setShowTemplateHelper] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('general');
  const [refCode, setRefCode] = useState<string>('SG-WEB1');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRefCode(getOrCreateSessionRefCode());
  }, []);

  const selectedTopic = useMemo(
    () => CONSULTATION_TOPICS.find((t) => t.id === selectedTopicId) || CONSULTATION_TOPICS[0],
    [selectedTopicId]
  );

  const defaultTemplate = useMemo(() => {
    const parts = [content.templateText];
    if (selectedTopic.snippet) {
      parts.push(selectedTopic.snippet);
    }
    if (initialMessage) {
      parts.push(initialMessage);
    }
    parts.push(`（相談番号: ${refCode}）`);
    return parts.join('\n');
  }, [content.templateText, selectedTopic.snippet, initialMessage, refCode]);

  useEffect(() => {
    if (initialMessage) {
      setShowTemplateHelper(true);
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [initialMessage]);

  const handleCopy = () => {
    navigator.clipboard.writeText(defaultTemplate).then(() => {
      setCopied(true);
      const snap = getAttributionSnapshot();
      trackTemplateCopy('consultation_box', selectedTopic.label);
      import('../firebase')
        .then(({ submitConsultation }) =>
          submitConsultation({
            name: 'LINE相談希望者（テンプレートコピー）',
            contact: '公式LINE遷移',
            age: '未回答',
            message: defaultTemplate,
            source: 'consultation_box',
            refCode: snap.ref_code,
            landingPath: snap.landing_path,
            pagePath: snap.current_path,
            previousPath: snap.previous_path,
            routeGroup: snap.route_group,
            intentSegment: snap.intent_segment,
            utmSource: snap.utm_source,
            utmMedium: snap.utm_medium,
            utmCampaign: snap.utm_campaign,
          })
        )
        .catch(() => {});
      setTimeout(() => setCopied(false), 2400);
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
            「仕事内容をもっと詳しく知りたい」「お給料や保証・お祝い金の条件を確認したい」「自分に合った働き方ができるか相談したい」など、まずはお気軽にお問い合わせください。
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

          {/* Compact 3-point reassurance for LINE flow */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-left bg-[#FCFBF8] border border-[#F1E9E0] rounded-xl p-3.5">
            <div className="flex items-start gap-2">
              <span className="text-[11px] font-bold text-[#9E5465] shrink-0 mt-0.5">01</span>
              <p className="text-[11px] text-[#5A4F4B] leading-relaxed">
                <span className="font-bold text-[#3D3431] block">女性担当が個別返信</span>
                ニックネーム・質問だけでも丁寧にお答えします
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[11px] font-bold text-[#9E5465] shrink-0 mt-0.5">02</span>
              <p className="text-[11px] text-[#5A4F4B] leading-relaxed">
                <span className="font-bold text-[#3D3431] block">確認事項もチャットで</span>
                保証条件・お祝い金・寮の空きも事前確認OK
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[11px] font-bold text-[#9E5465] shrink-0 mt-0.5">03</span>
              <p className="text-[11px] text-[#5A4F4B] leading-relaxed">
                <span className="font-bold text-[#3D3431] block">見学後の即決不要</span>
                雰囲気を見てからの検討・辞退も自由です
              </p>
            </div>
          </div>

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
                <p className="text-xs text-[#5A4F4B] font-medium mb-2.5">
                  聞きたい内容を選ぶとテンプレートが切り替わります（そのままコピーして送信できます）
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-3">
                  {CONSULTATION_TOPICS.map((topic) => {
                    const active = topic.id === selectedTopicId;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedTopicId(topic.id)}
                        className={`text-left px-3 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F8EFF1] text-[#884353] border-[#9E5465]'
                            : 'bg-white text-[#5A4F4B] border-[#EAE0D5] hover:border-[#DFC8CE]'
                        }`}
                      >
                        {topic.label}
                      </button>
                    );
                  })}
                </div>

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
                  <span>{copied ? 'コピーしました（LINEに貼り付けて送信できます）' : content.copyButtonText}</span>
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
