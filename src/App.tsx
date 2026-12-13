/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, lazy, Suspense, Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import NewYearBonusBanner from './components/NewYearBonusBanner';
import AboutStoreSection from './components/AboutStoreSection';
import ReasonsSection from './components/ReasonsSection';
import JobIntroSection from './components/JobIntroSection';
import SalaryOverviewSection from './components/SalaryOverviewSection';
import BenefitsOverviewSection from './components/BenefitsOverviewSection';
import WorkstyleFinderSection from './components/WorkstyleFinderSection';
import EnvironmentSection from './components/EnvironmentSection';
import Testimonials from './components/Testimonials';
import SupportSystemSection from './components/SupportSystemSection';
import WorkFlowSection from './components/WorkFlowSection';
import JobRequirementsSection from './components/JobRequirementsSection';
import TopFaqSection from './components/TopFaqSection';
import ConsultationForm from './components/ConsultationForm';
import RecruitHub from './components/RecruitHub';
import AiSearchQueryGuideSection from './components/AiSearchQueryGuideSection';
import { QUERY_SUMMARY_CARDS } from './quickGuideData';
import { ONAYAMI_PAGE_META, ONAYAMI_QUESTIONS } from './onayamiGuideData';
import Footer from './components/Footer';
import LucideIcon from './components/LucideIcon';

function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  retries = 3
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await importer();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  });
}

class RouteErrorBoundary extends Component<
  { children: ReactNode; onBackHome: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onBackHome: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error boundary prevents uncaught blank-screen crashes on transient chunk fetch errors
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-[#FCFBF8]">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#EAE0D5] shadow-sm text-center">
            <h2 className="font-display font-bold text-lg text-[#3D3431] mb-2">
              ページの読み込みに失敗しました
            </h2>
            <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-6">
              通信環境をご確認のうえ、再読み込みするかトップページへお戻りください。
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 rounded-xl bg-[#9E5465] text-white text-xs font-bold hover:bg-[#884353] transition-colors cursor-pointer"
              >
                再読み込み
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onBackHome();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#F5EFE8] text-[#3D3431] text-xs font-bold hover:bg-[#EAE0D5] transition-colors cursor-pointer"
              >
                トップへ戻る
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const RecruiterInterviewPage = lazyWithRetry(() => import('./components/RecruiterInterviewPage'));
const AboutPage = lazyWithRetry(() => import('./components/AboutPage'));
const ComparisonPage = lazyWithRetry(() => import('./components/ComparisonPage'));
const ComparisonGuidePage = lazyWithRetry(() => import('./components/ComparisonGuidePage'));
const FAQPage = lazyWithRetry(() => import('./components/FAQPage'));
const TopicClusterPage = lazyWithRetry(() => import('./components/TopicClusterPage'));
const OnayamiGuidePage = lazyWithRetry(() => import('./components/OnayamiGuidePage'));
const BasicsGuidePage = lazyWithRetry(() => import('./components/BasicsGuidePage'));
const AdminPanel = lazyWithRetry(() => import('./components/AdminPanel'));
const BlogView = lazyWithRetry(() => import('./components/BlogView'));

import { getStoredSiteContent, SiteContent } from './siteContent';
import { LINE_OFFICIAL_URL } from './data';
import { updatePageSeo, getIsoLastUpdated } from './seo';
import { getRootStructuredData } from './rootStructuredData';
import { initAnalytics, trackPageView, trackLineCtaClick, getRouteGroup } from './analytics';
import { ensureBootConnectionCheck } from './firebase';

type AppTab = 'recruit' | 'blog' | 'admin' | 'about' | 'policy' | 'compare' | 'workstyle' | 'faq' | 'cluster' | 'interview' | 'quick-guide' | 'onayami-guide' | 'basics' | 'notfound';

export default function App() {
  const [siteContent] = useState<SiteContent>(getStoredSiteContent());
  const [currentTab, setCurrentTab] = useState<AppTab>('recruit');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('job');
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(null);
  const [blogSearchQuery, setBlogSearchQuery] = useState<string>('');
  const [blogCategoryFilter, setBlogCategoryFilter] = useState<string>('all');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [initialFaqCategory, setInitialFaqCategory] = useState<string | null>(null);
  const [consultationMessage, setConsultationMessage] = useState<string>('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Sync route on mount and back/forward navigation
  useEffect(() => {
    const parseLocation = () => {
      const pathname = window.location.pathname;
      const search = window.location.search;
      const params = new URLSearchParams(search);

      if (pathname === '/' || pathname === '' || pathname === '/index.html') {
        setCurrentTab('recruit');
      } else if (pathname.startsWith('/about')) {
        setCurrentTab('about');
      } else if (pathname.startsWith('/policy') || pathname.startsWith('/privacy')) {
        setCurrentTab('policy');
      } else if (pathname === '/compare' || pathname === '/compare/' || pathname.startsWith('/comparison')) {
        setCurrentTab('compare');
      } else if (pathname.startsWith('/compare/')) {
        setCurrentTab('workstyle');
        const parts = pathname.split('/').filter(Boolean);
        if (parts.length > 1) {
          setSelectedCategorySlug(parts[1]);
        }
      } else if (pathname.startsWith('/types') || pathname.startsWith('/workstyles')) {
        setCurrentTab('workstyle');
        const parts = pathname.split('/').filter(Boolean);
        if (parts.length > 1) {
          setSelectedCategorySlug(parts[1]);
        } else if (params.get('category')) {
          setSelectedCategorySlug(params.get('category'));
        } else {
          setSelectedCategorySlug('all');
        }
      } else if (pathname.startsWith('/faq')) {
        setCurrentTab('faq');
        if (params.get('category')) {
          setInitialFaqCategory(params.get('category'));
        }
      } else if (pathname === '/interview' || pathname === '/interview/' || pathname.startsWith('/staff-interview') || pathname.startsWith('/recruiter-interview')) {
        setCurrentTab('interview');
      } else if (pathname === '/quick-guide' || pathname === '/quick-guide/') {
        setCurrentTab('quick-guide');
      } else if (pathname === '/onayami-guide' || pathname === '/onayami-guide/') {
        setCurrentTab('onayami-guide');
      } else if (pathname === '/basics' || pathname === '/basics/') {
        setCurrentTab('basics');
      } else if (pathname.startsWith('/admin')) {
        setCurrentTab('admin');
      } else if (pathname.startsWith('/blog')) {
        setCurrentTab('blog');
        const parts = pathname.split('/').filter(Boolean);
        if (parts.length >= 3 && parts[1] === 'category') {
          setSelectedBlogSlug(null);
          setBlogCategoryFilter(decodeURIComponent(parts[2]));
          setBlogSearchQuery(params.get('q') || '');
        } else if (parts.length > 1) {
          setSelectedBlogSlug(parts[1]);
        } else {
          setSelectedBlogSlug(null);
          setBlogSearchQuery(params.get('q') || '');
          setBlogCategoryFilter(params.get('category') || 'all');
        }
      } else {
        const clusterTopics = [
          'job',
          'salary',
          'benefits',
          'beginner',
          'experienced',
          'requirements',
          'flow',
          'workstyle',
          'shops',
          'dorm',
          'safety'
        ];
        const matchCluster = clusterTopics.find((t) => pathname === `/${t}` || pathname === `/${t}/`);
        if (matchCluster) {
          setCurrentTab('cluster');
          setSelectedTopicId(matchCluster);
        } else {
          setCurrentTab('notfound');
        }
      }
    };

    parseLocation();
    window.addEventListener('popstate', parseLocation);
    return () => window.removeEventListener('popstate', parseLocation);
  }, []);

  // Initialize analytics and verify Firestore connectivity on startup
  useEffect(() => {
    ensureBootConnectionCheck();
    initAnalytics();
    trackPageView(window.location.pathname, document.title);
  }, []);

  // Show scroll-to-top button on scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Navigation helpers that push browser history
  const navigateTo = (tab: AppTab, path: string = '/') => {
    setCurrentTab(tab);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: AppTab) => {
    if (tab === 'recruit') {
      navigateTo('recruit', '/');
    } else if (tab === 'about') {
      navigateTo('about', '/about');
    } else if (tab === 'policy') {
      navigateTo('policy', '/policy');
    } else if (tab === 'compare') {
      navigateTo('compare', '/compare');
    } else if (tab === 'workstyle') {
      setSelectedCategorySlug('all');
      navigateTo('workstyle', '/types');
    } else if (tab === 'faq') {
      navigateTo('faq', '/faq');
    } else if (tab === 'blog') {
      setSelectedBlogSlug(null);
      navigateTo('blog', '/blog');
    } else if (tab === 'interview') {
      navigateTo('interview', '/interview');
    } else if (tab === 'quick-guide') {
      navigateTo('quick-guide', '/quick-guide');
    } else if (tab === 'onayami-guide') {
      navigateTo('onayami-guide', '/onayami-guide');
    } else if (tab === 'basics') {
      navigateTo('basics', '/basics');
    } else if (tab === 'admin') {
      navigateTo('admin', '/admin');
    } else if (tab === 'cluster') {
      navigateTo('cluster', `/${selectedTopicId}`);
    } else if (tab === 'notfound') {
      navigateTo('notfound', window.location.pathname);
    }
  };

  const handleNavigateTopic = (topicId: string) => {
    if (topicId === 'interview') {
      navigateTo('interview', '/interview');
      return;
    }
    setSelectedTopicId(topicId);
    navigateTo('cluster', `/${topicId}`);
  };

  const handleNavigateCompare = () => {
    navigateTo('compare', '/compare');
  };

  const handleNavigateWorkstyles = (categorySlug?: string) => {
    setSelectedCategorySlug(categorySlug || null);
    const path = categorySlug ? `/types/${categorySlug}` : '/types';
    navigateTo('workstyle', path);
  };

  const handleNavigateFaq = (category?: string) => {
    setInitialFaqCategory(category || null);
    const path = category ? `/faq?category=${category}` : '/faq';
    navigateTo('faq', path);
  };

  const handleNavigateBlog = (slug?: string) => {
    if (slug) {
      setSelectedBlogSlug(slug);
      navigateTo('blog', `/blog/${slug}`);
    } else {
      setSelectedBlogSlug(null);
      setBlogCategoryFilter('all');
      navigateTo('blog', '/blog');
    }
  };

  const handleNavigateBlogCategory = (catId: string) => {
    setSelectedBlogSlug(null);
    setBlogCategoryFilter(catId || 'all');
    const q = blogSearchQuery.trim();
    const basePath = catId && catId !== 'all' ? `/blog/category/${encodeURIComponent(catId)}` : '/blog';
    const nextUrl = q ? `${basePath}?q=${encodeURIComponent(q)}` : basePath;
    navigateTo('blog', nextUrl);
  };

  const handleNavigatePath = (rawPath: string) => {
    const clean = rawPath.split('?')[0].replace(/\/+$/, '') || '/';
    if (clean === '/') {
      navigateTo('recruit', '/');
    } else if (clean === '/about') {
      handleTabChange('about');
    } else if (clean === '/policy') {
      handleTabChange('policy');
    } else if (clean === '/compare') {
      handleNavigateCompare();
    } else if (clean === '/interview') {
      handleTabChange('interview');
    } else if (clean === '/quick-guide') {
      handleTabChange('quick-guide');
    } else if (clean === '/onayami-guide') {
      handleTabChange('onayami-guide');
    } else if (clean === '/basics') {
      handleTabChange('basics');
    } else if (clean === '/faq') {
      handleNavigateFaq();
    } else if (clean.startsWith('/types/')) {
      handleNavigateWorkstyles(clean.replace('/types/', ''));
    } else if (clean === '/types') {
      handleNavigateWorkstyles('all');
    } else if (clean.startsWith('/blog/')) {
      handleNavigateBlog(clean.replace('/blog/', ''));
    } else if (clean === '/blog') {
      handleNavigateBlog();
    } else {
      handleNavigateTopic(clean.slice(1));
    }
  };

  const scrollToElementWithOffset = (id: string) => {
    const elem = document.getElementById(id);
    if (!elem) return;
    const header = document.getElementById('app-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 72;
    const targetTop = elem.getBoundingClientRect().top + window.scrollY - headerHeight;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  };

  const handleScrollToSection = (sectionId: string) => {
    const id = sectionId.startsWith('#') ? sectionId.slice(1) : sectionId;
    if (currentTab !== 'recruit') {
      setCurrentTab('recruit');
      window.history.pushState({}, '', '/');
      setTimeout(() => {
        scrollToElementWithOffset(id);
      }, 120);
    } else {
      scrollToElementWithOffset(id);
    }
  };

  const handleCtaclick = () => {
    trackLineCtaClick('cta_button', getRouteGroup(window.location.pathname || '/'));
    window.open(LINE_OFFICIAL_URL, '_blank', 'noopener,noreferrer');
  };

  const handleInjectedScroll = (message: string) => {
    setConsultationMessage(message);
    if (currentTab !== 'recruit') {
      setCurrentTab('recruit');
      window.history.pushState({}, '', '/');
    }
    setTimeout(() => {
      const elem = document.getElementById('consultation');
      if (elem) elem.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  // Synchronize dynamic SEO metadata and JSON-LD structured data for top-level routes
  useEffect(() => {
    if (currentTab === 'recruit') {
      updatePageSeo({
        title: '信太山新地 求人・バイト・未経験｜信太山ガールズ【お店直接募集】15分3,800円〜日払い',
        description: '大阪府和泉市・信太山新地の老舗旅館直営「信太山ガールズ」公式直接募集サイトです。未経験のバイトも安心の店先顔出しなし・待機所待機で15分3,800円〜即日全額現金日払い（天引き0円）。仕事内容・給料・週1勤務・個室寮・身バレ対策まで丁寧にご案内します。',
        canonicalUrl: 'https://osaka-shinodayamashinchi-recruit.com/',
        ogImage: '/images/hero_woman_search_pc.jpg',
        ogType: 'website',
        modifiedTime: `${getIsoLastUpdated()}T00:00:00+09:00`,
        markdownUrl: '/index.html.md',
        jsonLd: getRootStructuredData(getIsoLastUpdated())
      });
    } else if (currentTab === 'quick-guide') {
      updatePageSeo({
        title: '信太山新地 お仕事キーワード別要点まとめ｜バイト・未経験・給料【公式】',
        description: '信太山新地の求人・バイト・未経験・給料・日払い・仕事内容・顔出しなし身バレ対策・週1日・年齢（30代・40代）・怖いや危険の安全性・お店選び（半年ルール）・寮や出稼ぎまで、女性が検索しやすいキーワード別に公式結論をまとめました。LINE相談歓迎。',
        canonicalUrl: 'https://osaka-shinodayamashinchi-recruit.com/quick-guide',
        ogImage: '/images/hero_woman_search_pc.webp',
        ogType: 'website',
        modifiedTime: `${getIsoLastUpdated()}T00:00:00+09:00`,
        markdownUrl: '/quick-guide.md',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': 'https://osaka-shinodayamashinchi-recruit.com/quick-guide#webpage',
              'isPartOf': { '@id': 'https://osaka-shinodayamashinchi-recruit.com/#website' },
              'name': '信太山新地 お仕事キーワード別｜公式要点まとめ',
              'description': '信太山新地の求人・給料・未経験・仕事内容・待機方法・働き方・寮出稼ぎ・他業種比較について公式結論をまとめたページ',
              'url': 'https://osaka-shinodayamashinchi-recruit.com/quick-guide',
              'dateModified': `${getIsoLastUpdated()}T00:00:00+09:00`,
              'inLanguage': 'ja-JP',
              'speakable': {
                '@type': 'SpeakableSpecification',
                'cssSelector': ['h1', 'h2', '.ai-direct-answer']
              },
              'mainEntity': {
                '@type': 'ItemList',
                'name': '信太山新地 キーワード別要点リスト',
                'numberOfItems': QUERY_SUMMARY_CARDS.length,
                'itemListElement': QUERY_SUMMARY_CARDS.map((card, idx) => ({
                  '@type': 'ListItem',
                  'position': idx + 1,
                  'name': card.questionHeading,
                  'url': `https://osaka-shinodayamashinchi-recruit.com${card.targetPath}`
                }))
              }
            },
            {
              '@type': 'FAQPage',
              '@id': 'https://osaka-shinodayamashinchi-recruit.com/quick-guide#faq',
              'mainEntity': QUERY_SUMMARY_CARDS.map((card) => ({
                '@type': 'Question',
                'name': card.questionHeading,
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': card.directAnswer
                }
              }))
            },
            {
              '@type': 'BreadcrumbList',
              'itemListElement': [
                {
                  '@type': 'ListItem',
                  'position': 1,
                  'name': '信太山新地 求人',
                  'item': 'https://osaka-shinodayamashinchi-recruit.com/'
                },
                {
                  '@type': 'ListItem',
                  'position': 2,
                  'name': '気になるキーワード別 公式要点まとめ',
                  'item': 'https://osaka-shinodayamashinchi-recruit.com/quick-guide'
                }
              ]
            }
          ]
        }
      });
    } else if (currentTab === 'onayami-guide') {
      updatePageSeo({
        title: ONAYAMI_PAGE_META.seoTitle,
        description: ONAYAMI_PAGE_META.metaDescription,
        canonicalUrl: ONAYAMI_PAGE_META.canonicalUrl,
        ogImage: ONAYAMI_PAGE_META.heroImage,
        ogType: 'website',
        modifiedTime: `${getIsoLastUpdated()}T00:00:00+09:00`,
        markdownUrl: '/onayami-guide.md',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${ONAYAMI_PAGE_META.canonicalUrl}#webpage`,
              'isPartOf': { '@id': 'https://osaka-shinodayamashinchi-recruit.com/#website' },
              'name': ONAYAMI_PAGE_META.pageTitle,
              'description': ONAYAMI_PAGE_META.metaDescription,
              'url': ONAYAMI_PAGE_META.canonicalUrl,
              'dateModified': `${getIsoLastUpdated()}T00:00:00+09:00`,
              'inLanguage': 'ja-JP',
              'speakable': {
                '@type': 'SpeakableSpecification',
                'cssSelector': ['h1', 'h2', '.ai-direct-answer']
              },
              'mainEntity': {
                '@type': 'ItemList',
                'name': '信太山新地で働く前の疑問・不安リスト',
                'numberOfItems': ONAYAMI_QUESTIONS.length,
                'itemListElement': ONAYAMI_QUESTIONS.map((q, idx) => ({
                  '@type': 'ListItem',
                  'position': idx + 1,
                  'name': q.questionHeading.replace(/^\d+｜/, ''),
                  'url': `${ONAYAMI_PAGE_META.canonicalUrl}#${q.id}`
                }))
              }
            },
            {
              '@type': 'FAQPage',
              '@id': `${ONAYAMI_PAGE_META.canonicalUrl}#faq`,
              'mainEntity': ONAYAMI_QUESTIONS.map((q) => ({
                '@type': 'Question',
                'name': q.questionHeading,
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': `${q.directAnswer} ${q.bodyParagraphs.join(' ')}`
                }
              }))
            },
            {
              '@type': 'BreadcrumbList',
              'itemListElement': [
                {
                  '@type': 'ListItem',
                  'position': 1,
                  'name': '信太山新地 求人',
                  'item': 'https://osaka-shinodayamashinchi-recruit.com/'
                },
                {
                  '@type': 'ListItem',
                  'position': 2,
                  'name': ONAYAMI_PAGE_META.pageTitle,
                  'item': ONAYAMI_PAGE_META.canonicalUrl
                }
              ]
            }
          ]
        }
      });
    } else if (currentTab === 'admin') {
      updatePageSeo({
        title: '管理者画面｜信太山ガールズ',
        description: '信太山ガールズ管理用ページ',
        canonicalUrl: 'https://osaka-shinodayamashinchi-recruit.com/admin',
        robots: 'noindex, nofollow'
      });
    } else if (currentTab === 'notfound') {
      updatePageSeo({
        title: 'ページが見つかりません（404）｜信太山ガールズ',
        description: 'お探しのページは移動または削除された可能性があります。信太山新地求人公式サイトの主要ガイドからご覧ください。',
        canonicalUrl: `https://osaka-shinodayamashinchi-recruit.com${window.location.pathname}`,
        robots: 'noindex, nofollow'
      });
    }
  }, [currentTab]);

  // Fallback virtual SPA page_view check after route SEO metadata finishes updating (deduplicated inside analytics.ts)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      trackPageView(window.location.pathname, document.title);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [currentTab, selectedBlogSlug, blogCategoryFilter, selectedTopicId, selectedCategorySlug]);

  return (
    <div className="min-h-screen bg-[#FCFBF8] flex flex-col font-sans text-[#3D3431] antialiased selection:bg-[#F8EFF1] selection:text-[#884353]">
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onChangeTab={handleTabChange}
        onCtaclick={handleCtaclick}
        onScrollToSection={handleScrollToSection}
        onNavigateTopic={handleNavigateTopic}
      />

      {/* Main Content Router */}
      <main className="flex-1 pt-14 sm:pt-16 pb-20 sm:pb-0">
        {currentTab === 'recruit' && (
          <div>
            {/* 01. ファーストビュー */}
            <Hero
              content={siteContent.hero}
              lastUpdated={siteContent.lastUpdated}
              onCtaclick={handleCtaclick}
              onScrollToRequirements={() => handleScrollToSection('jobs')}
            />

            {/* 年末年始お祝い金キャンペーン（ファーストビュー直下・1か所） */}
            <NewYearBonusBanner onCtaclick={handleCtaclick} />

            {/* 02. 信太山ガールズとは？ */}
            <AboutStoreSection onCtaclick={handleCtaclick} />

            {/* 03. 信太山ガールズが選ばれる6つの理由 */}
            <ReasonsSection reasons={siteContent.reasons} />

            {/* 04. 仕事内容・1日の流れ */}
            <JobIntroSection
              onNavigateJobDetail={() => handleNavigateTopic('job')}
              onCtaclick={handleCtaclick}
            />

            {/* 05. 給与・報酬システム */}
            <SalaryOverviewSection
              onNavigateSalaryDetail={() => handleNavigateTopic('salary')}
              onCtaclick={handleCtaclick}
            />

            {/* 06. 待遇・福利厚生 */}
            <BenefitsOverviewSection
              onCtaclick={handleCtaclick}
              onNavigateBenefits={() => handleNavigateTopic('benefits')}
            />

            {/* 07. タイプ別・働き方ガイド */}
            <WorkstyleFinderSection
              onSelectWorkstyle={(slug) => handleNavigateWorkstyles(slug)}
              onViewAllWorkstyles={() => handleNavigateWorkstyles('all')}
            />

            {/* 08. 設備・施設紹介 */}
            <EnvironmentSection onCtaclick={handleCtaclick} />

            {/* 09. 実際に働く女性の声・体験談 */}
            <Testimonials onCtaclick={handleCtaclick} />

            {/* 10. 女性へのサポート体制 */}
            <SupportSystemSection onCtaclick={handleCtaclick} />

            {/* 11. 応募から勤務開始まで */}
            <WorkFlowSection
              onCtaclick={handleCtaclick}
              onNavigateDetail={() => handleNavigateTopic('flow')}
            />

            {/* 12. 募集要項 */}
            <JobRequirementsSection
              onCtaclick={handleCtaclick}
              onNavigateDetail={() => handleNavigateTopic('requirements')}
              onNavigatePath={handleNavigatePath}
            />

            {/* 13. よくある質問 */}
            <TopFaqSection
              onNavigateFullFaq={() => handleNavigateFaq()}
              onCtaclick={handleCtaclick}
              items={siteContent.faq.items}
            />

            {/* 14. 最後のLINE相談案内 */}
            <ConsultationForm
              content={siteContent.consultation}
              initialMessage={consultationMessage}
              onClearInitialMessage={() => setConsultationMessage('')}
              onScrollToRequirements={() => handleScrollToSection('jobs')}
            />

            {/* 15. 信太山新地 求人募集｜テーマ別の詳細ガイド */}
            <div id="hub">
              <RecruitHub
                onScrollToSection={handleScrollToSection}
                onNavigateToArticle={(slug) => handleNavigateBlog(slug)}
                onNavigateToBlog={() => handleNavigateBlog()}
                onNavigateCompare={handleNavigateWorkstyles}
                onNavigateTopic={handleNavigateTopic}
                onNavigateFaq={() => handleNavigateFaq()}
                onNavigatePath={handleNavigatePath}
              />
            </div>
          </div>
        )}

        {currentTab === 'quick-guide' && (
          <AiSearchQueryGuideSection
            onNavigateHome={() => navigateTo('recruit', '/')}
            onNavigateTopic={handleNavigateTopic}
            onNavigateCompare={handleNavigateCompare}
            onNavigateAbout={() => handleTabChange('about')}
            onNavigateFaq={() => handleNavigateFaq()}
            onNavigateWorkstyle={(slug) => handleNavigateWorkstyles(slug)}
            onCtaclick={handleCtaclick}
          />
        )}

        <RouteErrorBoundary onBackHome={() => navigateTo('recruit', '/')}>
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-[#9E5465] border-t-transparent rounded-full animate-spin" aria-label="読み込み中" />
            </div>
          }
        >
          {(currentTab === 'about' || currentTab === 'policy') && (
            <AboutPage
              mode={currentTab === 'policy' ? 'policy' : 'about'}
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateBlog={() => handleNavigateBlog()}
              onCtaclick={handleCtaclick}
            />
          )}

          {currentTab === 'compare' && (
            <ComparisonGuidePage
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateWorkstyleGuide={(slug) => handleNavigateWorkstyles(slug)}
              onNavigatePath={handleNavigatePath}
              onCtaclick={handleCtaclick}
              onInjectedScroll={handleInjectedScroll}
            />
          )}

          {currentTab === 'workstyle' && (
            <ComparisonPage
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateBlog={() => handleNavigateBlog()}
              onNavigateTopic={handleNavigateTopic}
              onNavigateFaq={(cat) => handleNavigateFaq(cat)}
              onCtaclick={handleCtaclick}
              onInjectedScroll={handleInjectedScroll}
              initialCategorySlug={selectedCategorySlug}
              onSelectCategorySlug={(slug) => {
                setSelectedCategorySlug(slug);
                window.history.pushState({}, '', slug === 'all' ? '/types' : `/types/${slug}`);
              }}
              onNavigateComparisonGuide={() => handleNavigateCompare()}
              onNavigatePath={handleNavigatePath}
            />
          )}

          {currentTab === 'faq' && (
            <FAQPage
              initialCategory={initialFaqCategory}
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateTopic={handleNavigateTopic}
              onCtaclick={handleCtaclick}
              onNavigateBlog={handleNavigateBlog}
              onNavigateBlogCategory={handleNavigateBlogCategory}
              onNavigatePath={handleNavigatePath}
            />
          )}

          {currentTab === 'cluster' && (
            <TopicClusterPage
              topicId={selectedTopicId}
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateTopic={handleNavigateTopic}
              onNavigateBlog={handleNavigateBlog}
              onNavigateBlogCategory={handleNavigateBlogCategory}
              onNavigateFaq={() => handleNavigateFaq()}
              onNavigatePath={handleNavigatePath}
              onCtaclick={handleCtaclick}
              onInjectedScroll={handleInjectedScroll}
              onNavigateCompare={() => handleNavigateCompare()}
            />
          )}

          {currentTab === 'interview' && (
            <RecruiterInterviewPage
              onNavigateHome={() => navigateTo('recruit', '/')}
              onCtaclick={handleCtaclick}
              onNavigateBlog={() => handleNavigateBlog()}
              onNavigateFaq={() => handleNavigateFaq()}
            />
          )}

          {currentTab === 'onayami-guide' && (
            <OnayamiGuidePage
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateTopic={handleNavigateTopic}
              onNavigateWorkstyles={handleNavigateWorkstyles}
              onNavigateAbout={() => handleTabChange('about')}
              onNavigateInterview={() => handleTabChange('interview')}
              onNavigateQuickGuide={() => handleTabChange('quick-guide')}
              onNavigateFaq={() => handleNavigateFaq()}
              onScrollToHomeSection={handleScrollToSection}
              onCtaclick={handleCtaclick}
            />
          )}

          {currentTab === 'basics' && (
            <BasicsGuidePage
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigatePath={handleNavigatePath}
              onCtaclick={handleCtaclick}
            />
          )}

          {currentTab === 'admin' && (
            <AdminPanel
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateBlog={(slug) => handleNavigateBlog(slug)}
            />
          )}
        </Suspense>
        </RouteErrorBoundary>

        {/* 404 Not Found View */}
        {currentTab === 'notfound' && (
          <div className="bg-[#FCFBF8] min-h-[70vh] py-16 px-4 flex items-center justify-center">
            <div className="max-w-xl w-full bg-white rounded-3xl p-8 sm:p-10 border border-[#EAE0D5] shadow-sm text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center mx-auto mb-4">
                <LucideIcon name="AlertCircle" size={28} />
              </div>
              <p className="text-xs font-mono font-bold text-[#9E5465] tracking-widest mb-1">404 NOT FOUND</p>
              <h1 className="font-display font-bold text-[22px] sm:text-3xl text-[#3D3431] leading-snug mb-3 text-balance max-w-md sm:max-w-xl mx-auto">
                お探しのページが見つかりません
              </h1>
              <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-6">
                URLが変更されたか、ページが削除された可能性があります。下記の公式メニューから目的の情報をご覧ください。
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-bold mb-6">
                <a href="/" onClick={(e) => { e.preventDefault(); navigateTo('recruit', '/'); }} className="p-3 rounded-xl bg-[#F8EFF1] text-[#884353] hover:bg-[#EFE0E4] transition-colors">トップページ</a>
                <a href="/basics" onClick={(e) => { e.preventDefault(); handleTabChange('basics'); }} className="p-3 rounded-xl bg-[#F5EFE8] text-[#3D3431] hover:bg-[#F8EFF1] transition-colors">基礎知識ガイド</a>
                <a href="/job" onClick={(e) => { e.preventDefault(); handleNavigateTopic('job'); }} className="p-3 rounded-xl bg-[#F5EFE8] text-[#3D3431] hover:bg-[#F8EFF1] transition-colors">仕事内容</a>
                <a href="/salary" onClick={(e) => { e.preventDefault(); handleNavigateTopic('salary'); }} className="p-3 rounded-xl bg-[#F5EFE8] text-[#3D3431] hover:bg-[#F8EFF1] transition-colors">給料・待遇</a>
                <a href="/types" onClick={(e) => { e.preventDefault(); handleNavigateWorkstyles(); }} className="p-3 rounded-xl bg-[#F5EFE8] text-[#3D3431] hover:bg-[#F8EFF1] transition-colors">働き方ガイド</a>
                <a href="/faq" onClick={(e) => { e.preventDefault(); handleNavigateFaq(); }} className="p-3 rounded-xl bg-[#F5EFE8] text-[#3D3431] hover:bg-[#F8EFF1] transition-colors">よくある質問</a>
              </div>
              <a
                href="/blog"
                onClick={(e) => { e.preventDefault(); handleNavigateBlog(); }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E5465] hover:underline"
              >
                <LucideIcon name="BookOpen" size={14} />
                <span>お仕事コラム一覧を見る</span>
              </a>
            </div>
          </div>
        )}

        {/* Blog / Column View */}
        {currentTab === 'blog' && (
          <RouteErrorBoundary onBackHome={() => navigateTo('recruit', '/')}>
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#9E5465] border-t-transparent rounded-full animate-spin" aria-label="コラムを読み込み中" />
              </div>
            }
          >
            <BlogView
              selectedBlogSlug={selectedBlogSlug}
              categoryFilter={blogCategoryFilter}
              searchQuery={blogSearchQuery}
              onNavigateHome={() => navigateTo('recruit', '/')}
              onNavigateBlog={handleNavigateBlog}
              onNavigateBlogCategory={handleNavigateBlogCategory}
              onSearchQueryChange={setBlogSearchQuery}
              onNavigateTopic={handleNavigateTopic}
              onNavigateWorkstyles={handleNavigateWorkstyles}
              onNavigateCompare={handleNavigateCompare}
              onNavigateFaq={() => handleNavigateFaq()}
              onNavigateTab={(tab) => handleTabChange(tab)}
              onNavigateConsultation={() => {
                navigateTo('recruit', '/');
                setTimeout(() => {
                  const el = document.getElementById('consultation');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              onCtaclick={handleCtaclick}
            />
          </Suspense>
          </RouteErrorBoundary>
        )}
      </main>

      {/* Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-24 sm:bottom-24 right-4 sm:right-6 z-40 w-10 h-10 rounded-full bg-white text-[#5A4F4B] shadow-md border border-[#EAE0D5] flex items-center justify-center hover:bg-[#F5EFE8] transition-all duration-200 cursor-pointer"
          title="ページ上部へ戻る"
          aria-label="ページ上部へ戻る"
        >
          <LucideIcon name="ArrowUp" size={18} />
        </button>
      )}

      {/* Mobile Sticky Bottom Dock Bar (Compact, Calm Dusty Pink CTA) */}
      <div className="block sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FCFBF8]/95 backdrop-blur-md border-t border-[#EAE0D5] shadow-[0_-4px_16px_rgba(61,52,49,0.06)] px-3 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-12 gap-2.5 items-center">
          <a
            href="/#jobs"
            onClick={(e) => {
              e.preventDefault();
              handleScrollToSection('jobs');
            }}
            id="mobile-sticky-requirements-btn"
            className="col-span-5 py-2.5 px-3 rounded-xl bg-white hover:bg-[#F5EFE8] text-[#3D3431] border border-[#DFD2C5] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LucideIcon name="ClipboardList" size={15} className="text-[#9E5465] shrink-0" />
            <span>募集要項</span>
          </a>

          <a
            href={LINE_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-7 bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_3px_10px_rgba(6,199,85,0.24)] cursor-pointer"
            id="mobile-sticky-line-cta"
          >
            <LucideIcon name="MessageCircle" size={16} className="shrink-0 fill-white" />
            <span>LINEで相談する</span>
          </a>
        </div>
      </div>

      {/* Desktop / Tablet Floating CTA */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-1.5">
        <a
          href={LINE_OFFICIAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex items-center gap-3 bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-bold px-5 py-3 rounded-2xl shadow-[0_6px_18px_rgba(6,199,85,0.28)] transition-colors cursor-pointer"
          id="desktop-floating-line-cta"
        >
          <div className="w-7 h-7 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <LucideIcon name="MessageCircle" size={17} className="fill-white" />
          </div>
          <div className="text-left">
            <div className="text-[11px] font-bold text-white/90 leading-tight">
              質問のみOK・お店直接募集
            </div>
            <div className="text-xs sm:text-sm font-bold tracking-tight leading-tight">
              LINEで相談する
            </div>
          </div>
        </a>
      </div>

      {/* 16. フッター */}
      <Footer
        currentTab={currentTab}
        onChangeTab={handleTabChange}
        onScrollToSection={handleScrollToSection}
        onOpenAdmin={() => handleTabChange('admin')}
        onNavigateCompare={handleNavigateCompare}
        onNavigateWorkstyle={handleNavigateWorkstyles}
        onNavigateTopic={handleNavigateTopic}
      />
    </div>
  );
}
