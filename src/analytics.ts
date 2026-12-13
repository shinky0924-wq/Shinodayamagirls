/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();

const STORAGE_KEYS = {
  landingPath: 'shino_attr_landing_path',
  previousPath: 'shino_attr_previous_path',
  currentPath: 'shino_attr_current_path',
  referrerHost: 'shino_attr_referrer_host',
  viewedPaths: 'shino_attr_viewed_paths',
  utmSource: 'shino_attr_utm_source',
  utmMedium: 'shino_attr_utm_medium',
  utmCampaign: 'shino_attr_utm_campaign',
  refCode: 'shino_attr_ref_code',
} as const;

let listenersAttached = false;
let gaInitialized = false;
let lastTrackedPath = '';
const reachedDepths = new Set<number>();
let scrollTicking = false;

export type RouteGroup =
  | 'top'
  | 'basics'
  | 'topic_cluster'
  | 'workstyle'
  | 'blog_detail'
  | 'blog_index'
  | 'compare'
  | 'faq'
  | 'onayami_guide'
  | 'quick_guide'
  | 'interview'
  | 'about_policy'
  | 'other';

export function getRouteGroup(pathname: string = '/'): RouteGroup {
  const clean = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') return 'top';
  if (clean === '/basics') return 'basics';
  if (clean === '/compare') return 'compare';
  if (clean === '/faq') return 'faq';
  if (clean === '/onayami-guide') return 'onayami_guide';
  if (clean === '/quick-guide') return 'quick_guide';
  if (clean === '/interview') return 'interview';
  if (clean === '/about' || clean === '/policy') return 'about_policy';
  if (clean.startsWith('/types') || clean.startsWith('/workstyles')) return 'workstyle';
  if (clean === '/blog' || clean.startsWith('/blog/category')) return 'blog_index';
  if (clean.startsWith('/blog/')) return 'blog_detail';
  const topics = [
    '/job',
    '/salary',
    '/benefits',
    '/beginner',
    '/experienced',
    '/requirements',
    '/flow',
    '/workstyle',
    '/shops',
    '/dorm',
    '/safety',
  ];
  if (topics.includes(clean)) return 'topic_cluster';
  return 'other';
}

function readSessionValue(key: string): string {
  try {
    return window.sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function writeSessionValue(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // ignore storage quota / privacy mode restrictions
  }
}

export function getOrCreateSessionRefCode(): string {
  if (typeof window === 'undefined') return 'SG-WEB1';
  const existing = readSessionValue(STORAGE_KEYS.refCode);
  if (existing && /^SG-[A-Z0-9]{4,12}$/.test(existing)) {
    return existing;
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const code = `SG-${suffix}`;
  writeSessionValue(STORAGE_KEYS.refCode, code);
  return code;
}

function getSafeReferrerHost(): string {
  try {
    if (!document.referrer) return 'direct';
    const url = new URL(document.referrer);
    if (url.host === window.location.host) return 'internal';
    return url.host || 'direct';
  } catch {
    return 'direct';
  }
}

export function getIntentSegment(pathname: string = '/'): string {
  const clean = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html' || clean === '/requirements' || clean === '/flow') {
    return 'recruit_core';
  }
  if (clean === '/salary' || clean === '/benefits') return 'salary_benefits';
  if (
    clean === '/beginner' ||
    clean === '/basics' ||
    clean === '/onayami-guide' ||
    clean === '/safety' ||
    clean === '/interview'
  ) {
    return 'beginner_anxiety';
  }
  if (
    clean === '/workstyle' ||
    clean === '/dorm' ||
    clean === '/shops' ||
    clean === '/experienced' ||
    clean.startsWith('/types') ||
    clean === '/compare' ||
    clean === '/faq' ||
    clean === '/quick-guide'
  ) {
    return 'workstyle_guide';
  }
  if (clean.startsWith('/blog')) return 'blog_column';
  return 'other';
}

function updateSessionAttribution(normalizedPath: string): void {
  if (typeof window === 'undefined') return;
  getOrCreateSessionRefCode();
  const existingLanding = readSessionValue(STORAGE_KEYS.landingPath);
  if (!existingLanding) {
    writeSessionValue(STORAGE_KEYS.landingPath, normalizedPath);
  }
  const existingReferrer = readSessionValue(STORAGE_KEYS.referrerHost);
  if (!existingReferrer) {
    writeSessionValue(STORAGE_KEYS.referrerHost, getSafeReferrerHost());
  }
  if (!readSessionValue(STORAGE_KEYS.utmSource) && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const src = params.get('utm_source') || '';
    const med = params.get('utm_medium') || '';
    const cmp = params.get('utm_campaign') || '';
    if (src) writeSessionValue(STORAGE_KEYS.utmSource, src.slice(0, 64));
    if (med) writeSessionValue(STORAGE_KEYS.utmMedium, med.slice(0, 64));
    if (cmp) writeSessionValue(STORAGE_KEYS.utmCampaign, cmp.slice(0, 64));
  }
  const prevCurrent = readSessionValue(STORAGE_KEYS.currentPath);
  if (prevCurrent && prevCurrent !== normalizedPath) {
    writeSessionValue(STORAGE_KEYS.previousPath, prevCurrent);
  }
  writeSessionValue(STORAGE_KEYS.currentPath, normalizedPath);

  let viewedList: string[] = [];
  try {
    const raw = readSessionValue(STORAGE_KEYS.viewedPaths);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) viewedList = parsed;
  } catch {
    viewedList = [];
  }
  if (!viewedList.includes(normalizedPath)) {
    viewedList.push(normalizedPath);
    writeSessionValue(STORAGE_KEYS.viewedPaths, JSON.stringify(viewedList.slice(-30)));
  }
}

export function getAttributionSnapshot(): {
  ref_code: string;
  landing_path: string;
  previous_path: string;
  current_path: string;
  route_group: RouteGroup;
  intent_segment: string;
  pages_viewed_count: number;
  referrer_host: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
} {
  if (typeof window === 'undefined') {
    return {
      ref_code: 'SG-WEB1',
      landing_path: '/',
      previous_path: '',
      current_path: '/',
      route_group: 'top',
      intent_segment: 'recruit_core',
      pages_viewed_count: 1,
      referrer_host: 'direct',
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
    };
  }
  const current = window.location.pathname || '/';
  const landing = readSessionValue(STORAGE_KEYS.landingPath) || current;
  const previous = readSessionValue(STORAGE_KEYS.previousPath) || '';
  const referrerHost = readSessionValue(STORAGE_KEYS.referrerHost) || getSafeReferrerHost();
  const refCode = getOrCreateSessionRefCode();
  let count = 1;
  try {
    const raw = readSessionValue(STORAGE_KEYS.viewedPaths);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && parsed.length > 0) count = parsed.length;
  } catch {
    count = 1;
  }
  return {
    ref_code: refCode,
    landing_path: landing,
    previous_path: previous,
    current_path: current,
    route_group: getRouteGroup(current),
    intent_segment: getIntentSegment(current),
    pages_viewed_count: count,
    referrer_host: referrerHost,
    utm_source: readSessionValue(STORAGE_KEYS.utmSource),
    utm_medium: readSessionValue(STORAGE_KEYS.utmMedium),
    utm_campaign: readSessionValue(STORAGE_KEYS.utmCampaign),
  };
}

function resolveCtaPosition(anchor: HTMLAnchorElement | null): string {
  if (!anchor) return 'other';
  const explicit = anchor.getAttribute('data-cta-position');
  if (explicit) return explicit;
  const id = (anchor.id || '').toLowerCase();
  if (id.includes('header')) return 'header';
  if (id.includes('hero')) return 'hero';
  if (id.includes('sticky')) return 'sticky_mobile';
  if (id.includes('floating')) return 'floating_desktop';
  if (id.includes('consultation')) return 'consultation_card';
  if (id.includes('footer')) return 'footer';
  if (id.includes('basics')) return 'basics_guide';
  if (id.includes('onayami')) return 'onayami_guide';
  if (id.includes('interview')) return 'interview_page';
  if (id.includes('faq')) return 'faq_page';
  if (id.includes('requirements')) return 'requirements_page';
  if (id.includes('salary')) return 'salary_page';
  if (anchor.closest('header')) return 'header';
  if (anchor.closest('footer')) return 'footer';
  if (anchor.closest('#consultation')) return 'consultation_card';
  if (anchor.closest('#hero')) return 'hero';
  if (anchor.closest('article')) return 'article_inline';
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  const rg = getRouteGroup(path);
  if (rg === 'basics') return 'basics_guide';
  if (rg === 'topic_cluster') return 'topic_page';
  if (rg === 'faq') return 'faq_page';
  if (rg === 'onayami_guide') return 'onayami_guide';
  if (rg === 'interview') return 'interview_page';
  if (rg === 'compare') return 'compare_page';
  if (rg === 'blog_detail') return 'blog_detail';
  return 'other';
}

let lastLineCtaAt = 0;

function persistAttributionLead(
  eventType: 'line_click' | 'template_copy',
  ctaPosition: string,
  ctaLabel: string,
  topicCategory = ''
): void {
  const snap = getAttributionSnapshot();
  // Skip admin clicks from funnel telemetry
  if (snap.current_path.startsWith('/admin')) return;
  import('./firebase')
    .then(({ recordLineLead }) =>
      recordLineLead({
        refCode: snap.ref_code,
        eventType,
        ctaPosition,
        ctaLabel,
        landingPath: snap.landing_path,
        pagePath: snap.current_path,
        previousPath: snap.previous_path,
        routeGroup: snap.route_group,
        intentSegment: snap.intent_segment,
        referrerHost: snap.referrer_host,
        utmSource: snap.utm_source,
        utmMedium: snap.utm_medium,
        utmCampaign: snap.utm_campaign,
        pagesViewedCount: snap.pages_viewed_count,
        topicCategory,
      })
    )
    .catch(() => {
      // Never block user LINE navigation on telemetry errors
    });
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  updateSessionAttribution(window.location.pathname || '/');

  // Always attach SPA & LINE click attribution listeners (works even before GA4 ID is set)
  if (!listenersAttached) {
    listenersAttached = true;

    document.addEventListener(
      'click',
      (event) => {
        if (event.defaultPrevented) return;
        const target = event.target as HTMLElement | null;
        const anchor = target?.closest?.('a[href*="lin.ee"]') as HTMLAnchorElement | null;
        if (anchor) {
          const position = resolveCtaPosition(anchor);
          const label = anchor.id || anchor.textContent?.trim().slice(0, 40) || 'line_link';
          trackLineCtaClick(label, position);
        }
      },
      { passive: true }
    );

    window.addEventListener('shino:seo-updated', (event: Event) => {
      const customEvent = event as CustomEvent<{ title?: string }>;
      trackPageView(window.location.pathname, customEvent.detail?.title || document.title);
    });

    window.addEventListener(
      'scroll',
      () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          scrollTicking = false;
          const doc = document.documentElement;
          const maxScroll = doc.scrollHeight - window.innerHeight;
          if (maxScroll <= 120) return;
          const pct = Math.round((window.scrollY / maxScroll) * 100);
          const snap = getAttributionSnapshot();
          for (const threshold of [50, 90]) {
            if (pct >= threshold && !reachedDepths.has(threshold)) {
              reachedDepths.add(threshold);
              trackEvent('scroll_depth', {
                event_category: 'engagement',
                percent_scrolled: threshold,
                page_path: snap.current_path,
                route_group: snap.route_group,
                intent_segment: snap.intent_segment,
                landing_path: snap.landing_path,
              });
            }
          }
        });
      },
      { passive: true }
    );
  }

  if (gaInitialized || !GA_MEASUREMENT_ID) return;
  gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
  });

  if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }
}

export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID || !window.gtag) return;
  window.gtag('event', eventName, params);
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === 'undefined') return;
  const normalized = path || window.location.pathname || '/';
  updateSessionAttribution(normalized);
  if (normalized === lastTrackedPath) return;
  lastTrackedPath = normalized;
  reachedDepths.clear();

  if (!GA_MEASUREMENT_ID || !window.gtag) return;
  const snap = getAttributionSnapshot();
  window.gtag('event', 'page_view', {
    page_path: normalized,
    page_location: window.location.origin + normalized + window.location.search,
    page_title: title || document.title,
    route_group: snap.route_group,
    intent_segment: snap.intent_segment,
    landing_path: snap.landing_path,
    previous_path: snap.previous_path,
    pages_viewed_count: snap.pages_viewed_count,
    ...(snap.utm_source ? { utm_source: snap.utm_source } : {}),
    ...(snap.utm_medium ? { utm_medium: snap.utm_medium } : {}),
    ...(snap.utm_campaign ? { utm_campaign: snap.utm_campaign } : {}),
  });
}

export function trackLineCtaClick(source: string = 'cta', ctaPosition: string = 'other'): void {
  const now = Date.now();
  if (now - lastLineCtaAt < 500) return;
  lastLineCtaAt = now;

  const snap = getAttributionSnapshot();
  persistAttributionLead('line_click', ctaPosition, source);

  trackEvent('line_cta_click', {
    event_category: 'conversion',
    event_label: source,
    cta_position: ctaPosition,
    ref_code: snap.ref_code,
    page_path: snap.current_path,
    landing_path: snap.landing_path,
    previous_path: snap.previous_path,
    route_group: snap.route_group,
    intent_segment: snap.intent_segment,
    pages_viewed_count: snap.pages_viewed_count,
    referrer_host: snap.referrer_host,
    ...(snap.utm_source ? { utm_source: snap.utm_source } : {}),
    ...(snap.utm_medium ? { utm_medium: snap.utm_medium } : {}),
    ...(snap.utm_campaign ? { utm_campaign: snap.utm_campaign } : {}),
    transport_type: 'beacon',
  });
}

export function trackTemplateCopy(
  source: string = 'consultation_box',
  topicCategory: string = ''
): void {
  const snap = getAttributionSnapshot();
  persistAttributionLead('template_copy', source, topicCategory || source, topicCategory);

  trackEvent('consultation_template_copy', {
    event_category: 'conversion',
    event_label: source,
    topic_category: topicCategory,
    ref_code: snap.ref_code,
    page_path: snap.current_path,
    landing_path: snap.landing_path,
    previous_path: snap.previous_path,
    route_group: snap.route_group,
    intent_segment: snap.intent_segment,
    pages_viewed_count: snap.pages_viewed_count,
  });
}

export function trackGuideNavigation(targetPath: string, source: string = 'guide_link'): void {
  const snap = getAttributionSnapshot();
  trackEvent('guide_navigation', {
    event_category: 'engagement',
    target_path: targetPath,
    navigation_source: source,
    page_path: snap.current_path,
    landing_path: snap.landing_path,
    route_group: snap.route_group,
  });
}

export function trackFaqOpen(
  question: string,
  location: 'top' | 'faq_page' | 'topic' = 'top'
): void {
  const snap = getAttributionSnapshot();
  trackEvent('faq_expand', {
    event_category: 'engagement',
    event_label: question.slice(0, 80),
    faq_location: location,
    page_path: snap.current_path,
    route_group: snap.route_group,
  });
}

export function trackWorkstyleSelect(
  slug: string,
  source: 'home_finder' | 'types_page' = 'home_finder'
): void {
  const snap = getAttributionSnapshot();
  trackEvent('workstyle_select', {
    event_category: 'engagement',
    workstyle_slug: slug,
    selection_source: source,
    page_path: snap.current_path,
    route_group: snap.route_group,
  });
}
