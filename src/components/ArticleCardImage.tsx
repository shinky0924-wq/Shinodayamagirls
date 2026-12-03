/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import LucideIcon from './LucideIcon';

export interface ArticleCardImageProps {
  src?: string;
  alt?: string;
  title?: string;
  articleId?: string;
  slug?: string;
  category?: string;
  categoryLabel?: string;
  className?: string;
  compact?: boolean;
  showBadge?: boolean;
  priority?: boolean;
}

function getArticleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const RESPONSIVE_BANNER_SRCSETS: Record<string, string> = {
  '/images/shinodayama_hero_banner_1792225964954.webp':
    '/images/shinodayama_hero_banner_640w.webp 640w, /images/shinodayama_hero_banner_960w.webp 960w, /images/shinodayama_hero_banner_1792225964954.webp 1200w',
  '/images/hero_ryokan_exterior_new.webp':
    '/images/hero_ryokan_exterior_new_640w.webp 640w, /images/hero_ryokan_exterior_new_960w.webp 960w, /images/hero_ryokan_exterior_new.webp 1200w',
};

export function ArticleCardImage({
  src,
  alt = '',
  title = '',
  articleId = '',
  slug = '',
  category = 'beginner',
  categoryLabel,
  className = '',
  compact = false,
  showBadge = false,
  priority = false,
}: ArticleCardImageProps) {
  const [hasError, setHasError] = useState(false);
  const seedString = articleId || slug || title || alt || category;
  const hash = getArticleHash(seedString);

  if (hasError || !src) {
    const palettes = [
      'from-[#FDF1F5] via-[#FAF3EE] to-[#F5EFE8]',
      'from-[#FAF3EE] via-[#FDF1F5] to-[#F8EFF1]',
      'from-[#F8EFF1] via-[#FCFBF8] to-[#F5EFE8]',
    ];
    const palette = palettes[hash % palettes.length];
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${palette} flex flex-col items-center justify-center p-4 text-center select-none ${className}`}
      >
        <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#E7CFD7] flex items-center justify-center text-[#9E5465] mb-2">
          <LucideIcon name="BookOpen" size={18} />
        </div>
        <span className="text-xs font-bold text-[#884353] line-clamp-1">
          {categoryLabel || '信太山新地 お仕事コラム'}
        </span>
      </div>
    );
  }

  const responsiveSrcSet = RESPONSIVE_BANNER_SRCSETS[src];

  if (compact) {
    return (
      <div className={`w-full h-full relative overflow-hidden bg-[#FDF1F5] select-none ${className}`}>
        <img
          src={src}
          srcSet={responsiveSrcSet}
          sizes={responsiveSrcSet ? '(max-width: 640px) 160px, 240px' : undefined}
          alt={alt || title}
          width={800}
          height={600}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#FDF1F5] select-none ${className}`}>
      <img
        src={src}
        srcSet={responsiveSrcSet}
        sizes={
          responsiveSrcSet
            ? priority
              ? '(max-width: 768px) 94vw, 840px'
              : '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 350px'
            : undefined
        }
        alt={alt || title}
        width={800}
        height={600}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover"
      />
      {showBadge && categoryLabel && (
        <div className="absolute top-3 left-3 z-10">
          <span className="inline-block bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-md text-[11px] font-bold text-white">
            {categoryLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export default ArticleCardImage;
