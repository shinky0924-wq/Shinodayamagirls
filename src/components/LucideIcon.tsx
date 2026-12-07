/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Baby,
  Banknote,
  BookOpen,
  Calculator,
  Calendar,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Coffee,
  Coins,
  Copy,
  EyeOff,
  FileText,
  Gift,
  HeartHandshake,
  HelpCircle,
  Home,
  Lock,
  Menu,
  MessageCircle,
  MessagesSquare,
  Receipt,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Wallet,
  X,
  type LucideIcon as LucideIconComponent
} from 'lucide-react';

const HOME_ICON_MAP: Record<string, LucideIconComponent> = {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Baby,
  Banknote,
  BookOpen,
  Calculator,
  Calendar,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Coffee,
  Coins,
  Copy,
  EyeOff,
  FileText,
  Gift,
  HeartHandshake,
  HelpCircle,
  Home,
  Lock,
  Menu,
  MessageCircle,
  MessagesSquare,
  Receipt,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Wallet,
  X
};

const SubpageLucideIcon = lazy(async () => {
  let lastError: unknown;
  for (let attempt = 0; attempt <= 2; attempt++) {
    try {
      return await import('./SubpageLucideIcon');
    } catch (err) {
      lastError = err;
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
  }
  throw lastError;
});

interface LucideIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number;
  className?: string;
}

export default function LucideIcon({ name, size = 16, className = '', ...props }: LucideIconProps) {
  const formattedName = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  const resolvedKey = HOME_ICON_MAP[name] ? name : formattedName;
  const HomeIcon = HOME_ICON_MAP[resolvedKey];

  if (HomeIcon) {
    return <HomeIcon size={size} className={className} {...props} />;
  }

  return (
    <Suspense
      fallback={
        <span
          style={{ width: size, height: size }}
          className={`inline-block shrink-0 ${className}`}
          aria-hidden="true"
        />
      }
    >
      <SubpageLucideIcon name={resolvedKey} size={size} className={className} {...props} />
    </Suspense>
  );
}
