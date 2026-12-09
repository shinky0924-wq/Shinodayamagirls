/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MouseEvent, useState, useEffect } from 'react';
import LucideIcon from './LucideIcon';
import { getStoredSiteContent, getEffectiveLastUpdated } from '../siteContent';
import { LINE_OFFICIAL_URL } from '../data';

interface FooterProps {
  currentTab: string;
  onChangeTab: (tab: 'recruit' | 'blog' | 'admin' | 'about' | 'policy' | 'compare' | 'workstyle' | 'faq' | 'cluster' | 'interview' | 'quick-guide' | 'onayami-guide' | 'basics') => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onNavigateCompare?: (categorySlug?: string) => void;
  onNavigateWorkstyle?: (categorySlug?: string) => void;
  onNavigateTopic?: (topicId: string) => void;
  isAdminMode?: boolean;
}

export default function Footer({
  currentTab,
  onChangeTab,
  onScrollToSection,
  onOpenAdmin,
  onNavigateCompare,
  onNavigateWorkstyle,
  onNavigateTopic,
}: FooterProps) {
  const [showAdminLink, setShowAdminLink] = useState(false);
  const siteContent = getStoredSiteContent();
  const lastUpdated = getEffectiveLastUpdated(siteContent.lastUpdated);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('creator') === 'shinodayama' || params.get('admin') === 'true') {
        localStorage.setItem('show_admin_portal', 'true');
        setShowAdminLink(true);
      } else if (localStorage.getItem('show_admin_portal') === 'true') {
        setShowAdminLink(true);
      }
    } catch {}
  }, []);

  const sectionLinks = [
    { name: 'トップ（求人概要）', action: 'section', target: '#hero' },
    { name: '年末年始お祝い金（一律10万円）', action: 'section', target: '#campaign' },
    { name: '信太山ガールズとは？', action: 'section', target: '#about-store' },
    { name: '選ばれる6つの理由', action: 'section', target: '#reasons' },
    { name: '仕事内容とお仕事の流れ', action: 'section', target: '#job-intro' },
    { name: 'お給料・報酬システム', action: 'section', target: '#salary-overview' },
    { name: '待遇・福利厚生', action: 'section', target: '#benefits' },
    { name: 'タイプ別・働き方ガイド', action: 'section', target: '#workstyle-finder' },
    { name: '働く場所・設備のご紹介', action: 'section', target: '#environment' },
    { name: '実際に働く女性の声', action: 'section', target: '#voice' },
    { name: '女性へのサポート体制', action: 'section', target: '#support' },
    { name: '応募から勤務開始まで', action: 'section', target: '#flow' },
    { name: '募集要項', action: 'section', target: '#jobs' },
    { name: '応募前によくある質問', action: 'section', target: '#top-faq' },
    { name: 'LINE相談案内', action: 'section', target: '#consultation' },
  ];

  const workstyleLinks = [
    { name: '未経験から始めたい', slug: 'inexperienced', target: '/types/inexperienced' },
    { name: '高収入を目指したい', slug: 'high-income', target: '/types/high-income' },
    { name: '週1日から働きたい', slug: 'weekly-1', target: '/types/weekly-1' },
    { name: '顔出しなし・身バレ対策', slug: 'privacy', target: '/types/privacy' },
    { name: '短時間・短期で働きたい', slug: 'short-term', target: '/types/short-term' },
    { name: '女性スタッフに相談したい', slug: 'female-staff', target: '/types/female-staff' },
    { name: '出稼ぎ・寮付き希望', slug: 'dormitory', target: '/types/dormitory' },
    { name: 'まずは話を聞きたい', slug: 'consultation', target: '/types/consultation' },
  ];

  const comprehensiveGuideLinks = [
    { id: 'job', name: '01 仕事内容', path: '/job' },
    { id: 'salary', name: '02 給料・日払い', path: '/salary' },
    { id: 'benefits', name: '03 待遇・福利厚生', path: '/benefits' },
    { id: 'beginner', name: '04 未経験ガイド', path: '/beginner' },
    { id: 'experienced', name: '05 経験者ガイド', path: '/experienced' },
    { id: 'requirements', name: '06 募集要項', path: '/requirements' },
    { id: 'flow', name: '07 面接・体験入店の流れ', path: '/flow' },
    { id: 'workstyle', name: '08 自由な働き方', path: '/workstyle' },
    { id: 'shops', name: '09 お店選び', path: '/shops' },
    { id: 'dorm', name: '10 寮・出稼ぎ', path: '/dorm' },
    { id: 'safety', name: '11 身バレ・安全対策', path: '/safety' },
    { id: 'faq', name: '12 よくある質問', path: '/faq' },
    { id: 'blog', name: '13 お仕事コラム', path: '/blog' },
  ];

  const handleSectionLink = (e: MouseEvent<HTMLAnchorElement>, target: string) => {
    e.preventDefault();
    const id = target.replace(/^#/, '');
    if (currentTab !== 'recruit') {
      onChangeTab('recruit');
      setTimeout(() => onScrollToSection(id), 100);
    } else {
      onScrollToSection(id);
    }
  };

  const handleWorkstyleLink = (e: MouseEvent<HTMLAnchorElement>, slug?: string) => {
    e.preventDefault();
    if (onNavigateWorkstyle) {
      onNavigateWorkstyle(slug);
    } else {
      onChangeTab('workstyle');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#F5EFE8] border-t border-[#EAE0D5] pt-14 pb-24 sm:pb-10" id="app-footer">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Upper Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand & Overview */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/shinodayama_brand_logo.webp"
                alt="信太山ガールズ 信太山新地求人"
                className="w-10 h-10 rounded-xl object-cover border border-[#DFC8CE] bg-[#F8EFF1]"
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col justify-center leading-none">
                <span className="font-brand-title font-normal text-[17px] text-[#884353] tracking-[0.03em] leading-none">
                  信太山ガールズ
                </span>
                <span className="font-brand-sub font-bold text-[11px] text-[#786B66] tracking-[0.14em] leading-none mt-1">
                  信太山新地 公式求人
                </span>
              </div>
            </div>
            <p className="text-xs text-[#5A4F4B] leading-relaxed">
              大阪府和泉市・信太山新地にある老舗旅館直営店が女性を直接募集する公式求人サイトです。仲介や紹介所を介さず、仕事内容・お給料・待遇・サポート体制を応募前に正直にお伝えしています。
            </p>
            <div className="text-xs text-[#5A4F4B] space-y-1">
              <p>勤務地：大阪府和泉市幸二丁目（信太山新地）</p>
              <p>アクセス：JR阪和線「信太山駅」徒歩約5分</p>
              <p className="text-[11px] text-[#786B66]">最終更新日：{lastUpdated}</p>
            </div>
            <div className="pt-1">
              <a
                href={LINE_OFFICIAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs transition-colors shadow-[0_2px_8px_rgba(6,199,85,0.22)]"
              >
                <LucideIcon name="MessageCircle" size={14} className="fill-white" />
                <span>LINEで相談する</span>
              </a>
            </div>
          </div>

          {/* Col 2: Top Page Sections */}
          <div className="space-y-3">
            <p className="font-display font-bold text-sm text-[#3D3431]">
              求人案内メニュー
            </p>
            <ul className="space-y-1.5 text-xs sm:text-[13px]">
              {sectionLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.target === '#hero' ? '/' : currentTab === 'recruit' ? link.target : `/${link.target}`}
                    onClick={(e) => handleSectionLink(e, link.target)}
                    className="text-[#5A4F4B] hover:text-[#884353] hover:underline transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Workstyle Links */}
          <div className="space-y-3">
            <p className="font-display font-bold text-sm text-[#3D3431]">
              <a
                href="/types"
                onClick={(e) => handleWorkstyleLink(e)}
                className="hover:text-[#884353] transition-colors inline-flex items-center gap-1"
              >
                <span>タイプ別・働き方ガイド</span>
                <LucideIcon name="ChevronRight" size={14} />
              </a>
            </p>
            <ul className="space-y-1.5 text-xs sm:text-[13px]">
              {workstyleLinks.map((cat) => (
                <li key={cat.slug}>
                  <a
                    href={cat.target}
                    onClick={(e) => handleWorkstyleLink(e, cat.slug)}
                    className="text-[#5A4F4B] hover:text-[#884353] hover:underline transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Store Info, Privacy Policy & Subpages */}
          <div className="space-y-3">
            <p className="font-display font-bold text-sm text-[#3D3431]">
              運営者情報・プライバシーポリシー
            </p>
            <ul className="space-y-2 text-xs sm:text-[13px]">
              <li>
                <a
                  href="/basics"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab('basics');
                  }}
                  className="text-[#884353] hover:underline font-bold"
                >
                  働く前に知っておきたい基礎知識
                </a>
              </li>
              <li>
                <a
                  href="/onayami-guide"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab('onayami-guide');
                  }}
                  className="text-[#884353] hover:underline font-bold"
                >
                  働く前の不安・疑問を解決｜お仕事ガイド
                </a>
              </li>
              <li>
                <a
                  href="/quick-guide"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab('quick-guide');
                  }}
                  className="text-[#5A4F4B] hover:text-[#884353] hover:underline font-medium"
                >
                  気になるキーワード別 要点まとめ
                </a>
              </li>
              <li>
                <a
                  href="/compare"
                  onClick={(e) => {
                    e.preventDefault();
                    if (onNavigateCompare) onNavigateCompare();
                    else onChangeTab('compare');
                  }}
                  className="text-[#5A4F4B] hover:text-[#884353] hover:underline"
                >
                  他業種・他エリアとの徹底比較
                </a>
              </li>
              <li>
                <a
                  href="/interview"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab('interview');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#5A4F4B] hover:text-[#884353] hover:underline"
                >
                  採用担当者・女性スタッフ対談
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#5A4F4B] hover:text-[#884353] hover:underline font-medium"
                >
                  運営者情報・店舗概要
                </a>
              </li>
              <li>
                <a
                  href="/policy"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab('policy');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#5A4F4B] hover:text-[#884353] hover:underline font-medium"
                >
                  プライバシーポリシー・掲載方針
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer 12-Theme Guide Directory */}
        <div className="bg-white rounded-2xl border border-[#EAE0D5] p-5 sm:p-6 mb-8">
          <div className="mb-3">
            <p className="font-display font-bold text-sm sm:text-base text-[#3D3431]">
              信太山新地 求人募集｜テーマ別の詳細ガイド一覧
            </p>
            <p className="text-xs text-[#786B66] mt-0.5">
              仕事内容・お給料・待遇・未経験向け・採用条件・働き方・寮情報など、テーマ別の専門ページをご覧いただけます。
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
            {comprehensiveGuideLinks.map((topic) => (
              <a
                key={topic.id}
                href={topic.path}
                onClick={(e) => {
                  e.preventDefault();
                  if (topic.id === 'faq') {
                    onChangeTab('faq');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else if (topic.id === 'blog') {
                    onChangeTab('blog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else if (onNavigateTopic) {
                    onNavigateTopic(topic.id);
                  }
                }}
                className="px-3 py-2 rounded-xl bg-[#FCFBF8] hover:bg-[#9E5465] text-[#3D3431] hover:text-white border border-[#EAE0D5] font-bold transition-colors text-center truncate"
              >
                {topic.name}
              </a>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-[#E1D4C6] flex flex-col sm:flex-row justify-between items-center gap-3 text-center">
          <p className="font-sans text-xs text-[#786B66]">
            © 信太山ガールズ All Rights Reserved. 信太山新地 お店直接公式女性求人サイト
          </p>
          {showAdminLink && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-xs text-[#786B66] hover:text-[#884353] transition-colors cursor-pointer flex items-center gap-1"
              id="footer-admin-btn"
            >
              <LucideIcon name="Lock" size={12} />
              <span>管理者画面</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
