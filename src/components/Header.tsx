/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, MouseEvent } from 'react';
import LucideIcon from './LucideIcon';

interface HeaderProps {
  currentTab: 'recruit' | 'blog' | 'admin' | 'about' | 'policy' | 'compare' | 'workstyle' | 'faq' | 'cluster' | 'interview' | 'quick-guide' | 'onayami-guide' | 'notfound';
  onChangeTab: (tab: 'recruit' | 'blog' | 'admin' | 'about' | 'policy' | 'compare' | 'workstyle' | 'faq' | 'cluster' | 'interview' | 'quick-guide' | 'onayami-guide' | 'notfound') => void;
  onCtaclick: () => void;
  onScrollToSection: (sectionId: string) => void;
  onNavigateTopic?: (topicId: string) => void;
  isAdminMode?: boolean;
}

export default function Header({ currentTab, onChangeTab, onCtaclick, onScrollToSection, onNavigateTopic }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideDropdownOpen, setGuideDropdownOpen] = useState(false);
  const [mobileGuideExpanded, setMobileGuideExpanded] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const primaryDesktopLinks = [
    { id: 'about-store', desktopLabel: 'お店とは', href: '#about-store', action: 'section', target: '#about-store' },
    { id: 'job-intro', desktopLabel: '仕事内容', href: '#job-intro', action: 'section', target: '#job-intro' },
    { id: 'salary-overview', desktopLabel: 'お給料', href: '#salary-overview', action: 'section', target: '#salary-overview' },
    { id: 'benefits', desktopLabel: '待遇', href: '#benefits', action: 'section', target: '#benefits' },
    { id: 'environment', desktopLabel: '施設・設備', href: '#environment', action: 'section', target: '#environment' },
    { id: 'support', desktopLabel: 'サポート', href: '#support', action: 'section', target: '#support' },
    { id: 'jobs', desktopLabel: '募集要項', href: '#jobs', action: 'section', target: '#jobs' },
    { id: 'top-faq', desktopLabel: 'FAQ', href: '#top-faq', action: 'section', target: '#top-faq' },
  ];

  const allMobileSectionLinks = [
    { id: 'hero', label: 'トップ', href: '/', action: 'recruit', target: '#hero' },
    { id: 'about-store', label: '信太山ガールズとは？', href: '#about-store', action: 'section', target: '#about-store' },
    { id: 'reasons', label: '選ばれる6つの理由', href: '#reasons', action: 'section', target: '#reasons' },
    { id: 'job-intro', label: '仕事内容とお仕事の流れ', href: '#job-intro', action: 'section', target: '#job-intro' },
    { id: 'salary-overview', label: 'お給料・報酬システム', href: '#salary-overview', action: 'section', target: '#salary-overview' },
    { id: 'benefits', label: '待遇・福利厚生', href: '#benefits', action: 'section', target: '#benefits' },
    { id: 'workstyle-finder', label: 'タイプ別・働き方ガイド', href: '#workstyle-finder', action: 'section', target: '#workstyle-finder' },
    { id: 'environment', label: '働く場所・設備のご紹介', href: '#environment', action: 'section', target: '#environment' },
    { id: 'voice', label: '実際に働く女性の声', href: '#voice', action: 'section', target: '#voice' },
    { id: 'support', label: '女性へのサポート体制', href: '#support', action: 'section', target: '#support' },
    { id: 'flow', label: '応募から勤務開始まで', href: '#flow', action: 'section', target: '#flow' },
    { id: 'jobs', label: '募集要項', href: '#jobs', action: 'section', target: '#jobs' },
    { id: 'top-faq', label: '応募前によくある質問', href: '#top-faq', action: 'section', target: '#top-faq' },
    { id: 'consultation', label: 'LINE相談案内', href: '#consultation', action: 'section', target: '#consultation' },
    { id: 'recruit-hub', label: 'テーマ別の詳細ガイド', href: '#recruit-hub', action: 'section', target: '#recruit-hub' },
  ];

  useEffect(() => {
    const orderedIds = [
      'hero',
      'about-store',
      'reasons',
      'job-intro',
      'salary-overview',
      'benefits',
      'workstyle-finder',
      'environment',
      'voice',
      'support',
      'flow',
      'jobs',
      'top-faq',
      'consultation',
      'recruit-hub',
    ];

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
      if (currentTab !== 'recruit') return;

      const offset = 120;
      let current = 'hero';
      for (const id of orderedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = id;
        }
      }
      setActiveSectionId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentTab]);

  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setGuideDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const guideCategories = [
    { id: 'job', name: '仕事内容', icon: 'Coffee', desc: '待機所待機・短時間接客の基本的な流れ' },
    { id: 'salary', name: '給料・待遇', icon: 'Coins', desc: '15分3,800円〜・即日全額日払い・保証条件' },
    { id: 'beginner', name: '未経験', icon: 'Sparkles', desc: '初めての方の事前準備とサポート体制' },
    { id: 'experienced', name: '経験者', icon: 'Award', desc: '移籍前に確認したい待遇や環境の違い' },
    { id: 'requirements', name: '募集要項', icon: 'ClipboardList', desc: '応募資格・必要書類・勤務条件一覧' },
    { id: 'flow', name: '面接・体験入店の流れ', icon: 'Calendar', desc: '相談から見学・体験・開始までの手順' },
    { id: 'workstyle', name: '働き方', icon: 'Clock', desc: '週1日・短時間・毎月20日一斉定休日' },
    { id: 'shops', name: 'お店選び', icon: 'Store', desc: 'お店直接応募と半年ルール・当店の安心ポイント' },
    { id: 'dorm', name: '寮・出稼ぎ', icon: 'Home', desc: 'JR信太山駅周辺の個室寮・交通費案内' },
    { id: 'safety', name: '身バレ・安全', icon: 'EyeOff', desc: '顔出しなし・個人情報とプライバシー対策' },
    { id: 'faq', name: 'よくある質問 FAQ', icon: 'HelpCircle', desc: '応募前に多い疑問を一覧で確認' },
    { id: 'blog', name: 'お仕事コラム', icon: 'BookOpen', desc: '働き方や制度の解説記事一覧' },
  ];

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>, link: { action: string; target?: string }) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setGuideDropdownOpen(false);

    if (link.action === 'recruit') {
      onChangeTab('recruit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.action === 'faq') {
      onChangeTab('faq');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.action === 'compare') {
      onChangeTab('compare');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.action === 'workstyle') {
      onChangeTab('workstyle');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.action === 'blog') {
      onChangeTab('blog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.action === 'about') {
      onChangeTab('about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.action === 'section' && link.target) {
      const sectionId = link.target.startsWith('#') ? link.target.substring(1) : link.target;
      if (currentTab !== 'recruit') {
        onChangeTab('recruit');
        setTimeout(() => {
          onScrollToSection(sectionId);
        }, 120);
      } else {
        onScrollToSection(sectionId);
      }
    }
  };

  const handleGuideCategoryClick = (categoryId: string) => {
    setMobileMenuOpen(false);
    setGuideDropdownOpen(false);
    if (categoryId === 'faq') {
      onChangeTab('faq');
      window.scrollTo(0, 0);
      return;
    }
    if (categoryId === 'blog') {
      onChangeTab('blog');
      window.scrollTo(0, 0);
      return;
    }
    if (onNavigateTopic) {
      onNavigateTopic(categoryId);
    }
  };

  const handleMouseEnterDropdown = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setGuideDropdownOpen(true);
  };

  const handleMouseLeaveDropdown = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setGuideDropdownOpen(false);
    }, 150);
  };

  return (
    <>
      <header
        id="app-header"
        className={`fixed w-full top-0 left-0 z-50 transition-all duration-300 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#EAE0D5] ${
          isScrolled ? 'shadow-[0_2px_12px_rgba(61,52,49,0.06)] py-2 sm:py-2.5' : 'py-2.5 sm:py-3'
        }`}
      >
        <div className="flex justify-between items-center w-full px-4 sm:px-6 lg:px-8 max-w-[1240px] mx-auto gap-4">
          {/* Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onChangeTab('recruit');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0"
            id="header-brand-logo"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border border-[#E6D4D8] bg-[#F8EFF1] shrink-0">
              <img
                src="/images/shinodayama_brand_logo.webp"
                alt="信太山ガールズ 信太山新地求人"
                className="w-full h-full object-cover"
                width={40}
                height={40}
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col justify-center leading-none">
              <span className="font-brand-title font-normal text-[15px] sm:text-[17px] text-[#884353] group-hover:text-[#9E5465] transition-colors tracking-[0.03em] whitespace-nowrap leading-none">
                信太山ガールズ
              </span>
              <span className="font-brand-sub font-bold text-[10px] sm:text-[11px] text-[#786B66] tracking-[0.14em] whitespace-nowrap leading-none mt-1">
                信太山新地 公式求人
              </span>
            </div>
          </a>

          {/* Desktop Navigation (Concise Single-Row Top Bar) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" id="desktop-navigation">
            {primaryDesktopLinks.map((item) => {
              const isActive = currentTab === 'recruit' && activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item)}
                  className={`font-sans text-[12.5px] xl:text-[13px] px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F8EFF1] text-[#884353] font-bold'
                      : 'text-[#3D3431] hover:text-[#9E5465] hover:bg-[#F5EFE8]/70 font-medium'
                  }`}
                  id={`nav-link-${item.id}`}
                >
                  {item.desktopLabel}
                </a>
              );
            })}

            {/* 詳細ガイド Dropdown */}
            <div
              className="relative"
              ref={dropdownRef}
              onMouseEnter={handleMouseEnterDropdown}
              onMouseLeave={handleMouseLeaveDropdown}
            >
              <button
                type="button"
                onClick={() => setGuideDropdownOpen(!guideDropdownOpen)}
                className={`font-sans text-[12.5px] xl:text-[13px] px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                  guideDropdownOpen || (currentTab === 'recruit' && activeSectionId === 'recruit-hub') || currentTab === 'cluster'
                    ? 'bg-[#F8EFF1] text-[#884353] font-bold'
                    : 'text-[#3D3431] hover:text-[#9E5465] hover:bg-[#F5EFE8]/70 font-medium'
                }`}
                id="nav-link-guide"
                aria-expanded={guideDropdownOpen}
              >
                <span>詳細ガイド</span>
                <LucideIcon
                  name={guideDropdownOpen ? 'ChevronUp' : 'ChevronDown'}
                  size={13}
                  className="text-[#9E5465]"
                />
              </button>

              {guideDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-[520px] bg-white rounded-2xl shadow-xl border border-[#EAE0D5] p-3.5 z-50 transition-opacity duration-150">
                  <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[#F3ECE4]">
                    <span className="text-xs font-bold text-[#884353]">
                      テーマ別 詳細ガイドページ（全12カテゴリー）
                    </span>
                    <a
                      href="/#recruit-hub"
                      onClick={(e) => {
                        e.preventDefault();
                        setGuideDropdownOpen(false);
                        if (currentTab !== 'recruit') onChangeTab('recruit');
                        setTimeout(() => onScrollToSection('recruit-hub'), 100);
                      }}
                      className="text-xs font-bold text-[#9E5465] hover:underline flex items-center gap-1"
                    >
                      <span>ガイド一覧へ</span>
                      <LucideIcon name="ArrowRight" size={12} />
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {guideCategories.map((cat) => (
                      <a
                        key={cat.id}
                        href={`/${cat.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleGuideCategoryClick(cat.id);
                        }}
                        className="p-2 rounded-xl hover:bg-[#F8EFF1] transition-colors flex items-start gap-2.5 group"
                        id={`nav-guide-cat-${cat.id}`}
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#F5EFE8] text-[#9E5465] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#9E5465] group-hover:text-white transition-colors">
                          <LucideIcon name={cat.icon} size={14} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs text-[#3D3431] group-hover:text-[#884353] truncate">
                            {cat.name}
                          </div>
                          <div className="text-[10px] text-[#786B66] line-clamp-1">
                            {cat.desc}
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>

                  <div className="mt-2.5 pt-2.5 border-t border-[#F3ECE4] grid grid-cols-2 gap-2">
                    <a
                      href="/types"
                      onClick={(e) => handleLinkClick(e, { action: 'workstyle' })}
                      className="py-2 px-3 rounded-xl bg-[#F8EFF1] hover:bg-[#F2E2E6] text-[#884353] font-bold flex items-center justify-center gap-1.5 text-xs"
                    >
                      <LucideIcon name="Target" size={14} />
                      <span>タイプ別働き方ガイド</span>
                    </a>
                    <a
                      href="/compare"
                      onClick={(e) => handleLinkClick(e, { action: 'compare' })}
                      className="py-2 px-3 rounded-xl bg-[#F5EFE8] hover:bg-[#ECE2D6] text-[#3D3431] font-bold flex items-center justify-center gap-1.5 text-xs"
                    >
                      <LucideIcon name="Scale" size={14} className="text-[#9E5465]" />
                      <span>他業種との徹底比較</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Header CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCtaclick}
              id="header-cta"
              className="bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-sans font-bold text-xs sm:text-sm px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 shadow-[0_2px_8px_rgba(6,199,85,0.22)]"
            >
              <LucideIcon name="MessageCircle" size={15} className="fill-white" />
              <span>LINEで相談する</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              id="mobile-menu-toggle"
              className="w-10 h-10 flex items-center justify-center rounded-xl text-[#3D3431] hover:text-[#9E5465] hover:bg-[#F8EFF1] lg:hidden border border-[#EAE0D5] cursor-pointer"
              aria-label="メニューを開く"
            >
              <LucideIcon name={mobileMenuOpen ? 'X' : 'Menu'} size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-x-0 top-[56px] sm:top-[64px] bottom-0 z-50 bg-[#FCFBF8] border-b border-[#EAE0D5] shadow-2xl lg:hidden flex flex-col overflow-hidden transition-opacity duration-150"
          id="mobile-navigation-drawer"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-6 space-y-2.5">
            <div className="grid grid-cols-1 gap-1.5">
              {allMobileSectionLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item)}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-[#F8EFF1] border border-[#EAE0D5] font-bold text-sm text-[#3D3431] flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <LucideIcon name="ChevronRight" size={16} className="text-[#9E5465]" />
                </a>
              ))}
            </div>

            <div className="rounded-xl border border-[#E6D4D8] bg-white overflow-hidden mt-3">
              <button
                type="button"
                onClick={() => setMobileGuideExpanded(!mobileGuideExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between bg-[#F8EFF1]/50 font-bold text-sm text-[#884353] cursor-pointer"
                id="mobile-link-guide-toggle"
              >
                <span>テーマ別の詳細ガイド（12カテゴリー）</span>
                <LucideIcon name={mobileGuideExpanded ? 'ChevronUp' : 'ChevronDown'} size={16} />
              </button>
              {mobileGuideExpanded && (
                <div className="p-2 grid grid-cols-2 gap-1.5 border-t border-[#EAE0D5]">
                  {guideCategories.map((cat) => (
                    <a
                      key={cat.id}
                      href={`/${cat.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleGuideCategoryClick(cat.id);
                      }}
                      className="px-3 py-2 rounded-lg bg-[#FCFBF8] hover:bg-[#F8EFF1] text-xs font-bold text-[#3D3431] border border-[#EAE0D5] truncate"
                    >
                      {cat.name}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
              <a
                href="/types"
                onClick={(e) => handleLinkClick(e, { action: 'workstyle' })}
                className="py-2.5 px-2 rounded-xl bg-[#F5EFE8] text-[#3D3431] font-bold"
              >
                働き方ガイド
              </a>
              <a
                href="/compare"
                onClick={(e) => handleLinkClick(e, { action: 'compare' })}
                className="py-2.5 px-2 rounded-xl bg-[#F5EFE8] text-[#3D3431] font-bold"
              >
                他業種比較
              </a>
              <a
                href="/about"
                onClick={(e) => handleLinkClick(e, { action: 'about' })}
                className="py-2.5 px-2 rounded-xl bg-[#F5EFE8] text-[#3D3431] font-bold"
              >
                運営者情報
              </a>
            </div>
          </div>

          <div className="border-t border-[#EAE0D5] bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onCtaclick();
              }}
              className="w-full bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer text-sm shadow-[0_3px_10px_rgba(6,199,85,0.22)]"
              id="mobile-drawer-cta-btn"
            >
              <LucideIcon name="MessageCircle" className="shrink-0 fill-white" size={18} />
              <span>LINEで相談する</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
