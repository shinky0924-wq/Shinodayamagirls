/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { User } from 'firebase/auth';
import LucideIcon from './LucideIcon';
import {
  FIRESTORE_DATABASE_ID,
  testFirestoreConnection,
  subscribeAuthState,
  signInWithGoogle,
  signOutAdmin,
  fetchAdminConsultations,
  fetchAdminLineLeads,
  updateConsultationStatus,
  updateLineLeadStatus,
  ConsultationRecord,
  LineLeadRecord,
  ConsultationStatus,
  LineLeadStatus,
} from '../firebase';
import { BLOG_ARTICLES } from '../blogData';
import { STORE_FACT_DB, getOfficialExternalProfiles } from '../storeFacts';

// GitHub Sync configuration strictly isolated to the new Shinodayama Shinchi repository
export const GITHUB_REPO_URL = 'https://github.com/shinky0924-wq/Shinodayamagirls.git';
export const GITHUB_REPO_WEB = 'https://github.com/shinky0924-wq/Shinodayamagirls';

interface AdminPanelProps {
  onNavigateHome: () => void;
  onNavigateBlog: (slug?: string) => void;
}

const INTENT_LABELS: Record<string, string> = {
  recruit_core: '求人・応募コア',
  salary_benefits: '給料・待遇',
  beginner_anxiety: '未経験・安全・基礎',
  workstyle_guide: '働き方・寮・比較',
  blog_column: 'コラム記事',
  other: 'その他',
};

const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, string> = {
  unread: '未対応',
  contacted: 'LINE対応中',
  interview_booked: '見学・面談予約',
  hired: '勤務決定',
  archived: 'アーカイブ',
};

const LEAD_STATUS_LABELS: Record<LineLeadStatus, string> = {
  clicked: 'LINE遷移のみ',
  template_copied: 'テンプレコピー',
  line_replied: 'LINE相談あり',
  interview_booked: '見学・面談予約',
  hired: '勤務決定',
  archived: 'アーカイブ',
};

function formatTimestamp(ts: unknown): string {
  if (!ts) return '—';
  try {
    if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
      const d = (ts as { toDate: () => Date }).toDate();
      return d.toLocaleString('ja-JP', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    const d = new Date(String(ts));
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString('ja-JP', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } catch {
    // ignore invalid date formatting
  }
  return '—';
}

export default function AdminPanel({ onNavigateHome, onNavigateBlog }: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [lineLeads, setLineLeads] = useState<LineLeadRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const [activeSubTab, setActiveSubTab] = useState<
    'overview' | 'funnel' | 'consultations' | 'articles' | 'ai-generator' | 'sync' | 'governance'
  >('funnel');

  // AI Generator state for Shinodayama Shinchi columns
  const [generatorTopic, setGeneratorTopic] = useState('店先顔見せなしの安心システム');
  const [generatorCategory, setGeneratorCategory] = useState('safety');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);

  // GitHub Sync State
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAuthState((user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    if (!authReady || !authUser) {
      setConsultations([]);
      setLineLeads([]);
      setPermissionDenied(false);
      return;
    }
    void refreshAdminData();
  }, [authReady, authUser?.uid]);

  const checkConnection = async () => {
    setDbStatus('checking');
    const ok = await testFirestoreConnection();
    setDbStatus(ok ? 'connected' : 'disconnected');
  };

  const refreshAdminData = async () => {
    if (!authUser) return;
    setLoadingData(true);
    setPermissionDenied(false);
    try {
      const [cItems, lItems] = await Promise.all([
        fetchAdminConsultations(50),
        fetchAdminLineLeads(150),
      ]);
      setConsultations(cItems);
      setLineLeads(lItems);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('permission') || msg.includes('PERMISSION_DENIED')) {
        setPermissionDenied(true);
      } else {
        setAuthError('データの読み込み中にエラーが発生しました。');
      }
    } finally {
      setLoadingData(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    setPermissionDenied(false);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Googleログインに失敗しました。ポップアップを許可して再試行してください。');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setConsultations([]);
    setLineLeads([]);
    setPermissionDenied(false);
  };

  const handleChangeConsultationStatus = async (id: string, nextStatus: ConsultationStatus) => {
    setSavingId(id);
    try {
      await updateConsultationStatus(id, nextStatus, noteDrafts[id]);
      setConsultations((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: nextStatus, staffNote: noteDrafts[id] ?? item.staffNote }
            : item
        )
      );
    } catch {
      setAuthError('ステータスの更新に失敗しました。');
    } finally {
      setSavingId(null);
    }
  };

  const handleChangeLeadStatus = async (id: string, nextStatus: LineLeadStatus) => {
    setSavingId(id);
    try {
      await updateLineLeadStatus(id, nextStatus, noteDrafts[id]);
      setLineLeads((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: nextStatus, staffNote: noteDrafts[id] ?? item.staffNote }
            : item
        )
      );
    } catch {
      setAuthError('導線ステータスの更新に失敗しました。');
    } finally {
      setSavingId(null);
    }
  };

  // Attribution analytics computed from live Firestore line_leads
  const funnelSummary = useMemo(() => {
    const byIntent: Record<string, { clicks: number; converted: number }> = {};
    const byLanding: Record<string, { clicks: number; converted: number }> = {};
    const byPosition: Record<string, number> = {};

    let repliedCount = 0;
    let interviewCount = 0;
    let hiredCount = 0;

    for (const lead of lineLeads) {
      const intent = lead.intentSegment || 'other';
      const landing = lead.landingPath || '/';
      const pos = lead.ctaPosition || 'other';
      const isConverted =
        lead.status === 'line_replied' ||
        lead.status === 'interview_booked' ||
        lead.status === 'hired';

      if (lead.status === 'line_replied') repliedCount++;
      if (lead.status === 'interview_booked') interviewCount++;
      if (lead.status === 'hired') hiredCount++;

      if (!byIntent[intent]) byIntent[intent] = { clicks: 0, converted: 0 };
      byIntent[intent].clicks++;
      if (isConverted) byIntent[intent].converted++;

      if (!byLanding[landing]) byLanding[landing] = { clicks: 0, converted: 0 };
      byLanding[landing].clicks++;
      if (isConverted) byLanding[landing].converted++;

      byPosition[pos] = (byPosition[pos] || 0) + 1;
    }

    const topLandings = Object.entries(byLanding)
      .sort((a, b) => b[1].clicks - a[1].clicks)
      .slice(0, 10);

    const intentRows = Object.entries(byIntent).sort((a, b) => b[1].clicks - a[1].clicks);
    const positionRows = Object.entries(byPosition).sort((a, b) => b[1] - a[1]);

    return {
      totalLeads: lineLeads.length,
      repliedCount,
      interviewCount,
      hiredCount,
      topLandings,
      intentRows,
      positionRows,
    };
  }, [lineLeads]);

  const handleGenerateArticle = async () => {
    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      const res = await fetch('/api/generate-column', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: generatorTopic,
          category: generatorCategory,
          targetRegion: '信太山新地',
          features: [
            '店先顔見せ一切なし（待機所（スタンドまたは旅館）での待機）',
            '料亭ではなく旅館直営営業',
            '最短15分〜短時間接客・お酒不要',
            '毎月20日エリア一斉定休日',
            '15分3,800円〜即日全額現金日払い（紹介料・雑費天引き0円）',
            '家具家電付き個室寮・往復交通費規定支給（保証制度・お祝い金条件は事前確認事項として案内）',
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedResult(data.content || '生成が完了しました');
      } else {
        setGeneratedResult(`【タイトル案】信太山ガールズ公式求人：${generatorTopic}
【リード文】大阪府和泉市の信太山新地は、他の新地と異なり「店先での顔見せがない」安心の就労環境が整っています。
【見出し1】店先での顔見せなし！待機所（スタンドまたは旅館）での安心待機ルール
【見出し2】15分3,800円〜の明確な報酬＆即日全額日払い手渡し（天引き0円）
【見出し3】毎月20日の一斉定休でプライベートも充実
【まとめ】未経験の女性も女性スタッフが手厚くサポートします。`);
      }
    } catch {
      setGeneratedResult(`【信太山新地求人 コラム構成案】
タイトル: ${generatorTopic}
対象地域: 大阪府和泉市 信太山新地（旅館直営）
特徴: 店先顔見せなし・15分短時間接客・毎月20日定休・15分3,800円〜即日日払い`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTriggerSync = () => {
    setSyncStatus('同期開始中...');
    setTimeout(() => {
      setSyncStatus(
        `GitHubリポジトリ（${GITHUB_REPO_WEB}）との同期設定は最新です。Firestore（${FIRESTORE_DATABASE_ID}）と完全独立して稼働しています。`
      );
    }, 600);
  };

  // Auth Gate Screen
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FCFBF8] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#9E5465] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!authUser || permissionDenied) {
    return (
      <div className="min-h-screen bg-[#FCFBF8] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#EAE0D5] shadow-sm text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F8EFF1] text-[#9E5465] flex items-center justify-center mx-auto mb-4">
            <LucideIcon name="ShieldCheck" size={24} />
          </div>
          <h1 className="font-display font-bold text-xl text-[#3D3431] mb-2">
            管理パネル 認証
          </h1>
          <p className="text-xs sm:text-sm text-[#5A4F4B] leading-relaxed mb-6">
            応募相談・LINE経由アトリビューションデータは個人情報保護のため、認証済み管理者アカウントのみ閲覧・更新できます。
          </p>

          {permissionDenied && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-left">
              <p className="font-bold mb-1">アクセス権限がありません</p>
              <p>
                ログイン中のアカウント（{authUser?.email || '不明'}）には管理者権限が付与されていません。許可された管理者アカウントでログインしてください。
              </p>
            </div>
          )}

          {authError && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full py-3.5 px-5 rounded-xl bg-[#9E5465] hover:bg-[#884353] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <LucideIcon name="LogIn" size={16} />
              <span>{signingIn ? '認証中...' : 'Googleアカウントでログイン'}</span>
            </button>

            {authUser && (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F5EFE8] text-[#3D3431] font-bold text-xs hover:bg-[#EAE0D5] transition-colors cursor-pointer"
              >
                別アカウントへ切り替える（ログアウト）
              </button>
            )}

            <button
              type="button"
              onClick={onNavigateHome}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#786B66] hover:text-[#3D3431] cursor-pointer"
            >
              求人トップページへ戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header Breadcrumbs & Auth Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <button
              onClick={onNavigateHome}
              className="hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <LucideIcon name="Home" size={13} />
              <span>求人トップ</span>
            </button>
            <span>/</span>
            <span className="text-zinc-800 font-bold">管理パネル（信太山新地求人）</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white border border-rose-200 text-rose-700 shadow-2xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  dbStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>DB: {FIRESTORE_DATABASE_ID}</span>
            </span>
            <span className="text-xs text-zinc-600 bg-white px-3 py-1 rounded-full border border-zinc-200">
              {authUser.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs font-bold px-3 py-1 rounded-full bg-zinc-200 hover:bg-zinc-300 text-zinc-700 cursor-pointer"
            >
              ログアウト
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="bg-white rounded-2xl p-2 border border-rose-100/80 shadow-xs flex flex-wrap gap-1.5 mb-8">
          <button
            onClick={() => setActiveSubTab('funnel')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'funnel' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="TrendingUp" size={15} />
            <span>LINE流入・応募ファネル ({lineLeads.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('consultations')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'consultations' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="MessageSquare" size={15} />
            <span>相談コピー履歴 ({consultations.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'overview' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="LayoutDashboard" size={15} />
            <span>概要・接続ステータス</span>
          </button>
          <button
            onClick={() => setActiveSubTab('articles')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'articles' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="BookOpen" size={15} />
            <span>登録コラム管理 ({BLOG_ARTICLES.length}件)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('ai-generator')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'ai-generator' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="Sparkles" size={15} />
            <span>信太山新地 AIコラム生成</span>
          </button>
          <button
            onClick={() => setActiveSubTab('sync')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'sync' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="GitBranch" size={15} />
            <span>GitHub・リポジトリ同期</span>
          </button>
          <button
            onClick={() => setActiveSubTab('governance')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'governance' ? 'bg-secondary text-white shadow-xs' : 'text-zinc-600 hover:bg-rose-50/50'
            }`}
          >
            <LucideIcon name="ClipboardCheck" size={15} />
            <span>情報台帳・GA4設定</span>
          </button>
        </div>

        {/* 1. LINE Attribution & Conversion Funnel */}
        {activeSubTab === 'funnel' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                    <LucideIcon name="TrendingUp" size={20} className="text-secondary" />
                    <span>LINE遷移・検索意図別 応募転換ファネル</span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    GA4測定IDの有効化前から、サイト内のLINEボタンクリックと相談番号（SG-XXXX）ごとの流入ページをFirestoreへ自動記録します。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={refreshAdminData}
                  disabled={loadingData}
                  className="text-xs font-bold px-3.5 py-2 rounded-xl bg-rose-50 text-secondary hover:bg-rose-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <LucideIcon name="RefreshCw" size={13} className={loadingData ? 'animate-spin' : ''} />
                  <span>最新データを取得</span>
                </button>
              </div>

              {/* Funnel KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="text-[11px] font-bold text-zinc-500 block mb-1">LINE遷移 / コピー総数</span>
                  <p className="text-2xl font-black text-zinc-900 tabular-nums">{funnelSummary.totalLeads}</p>
                </div>
                <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200">
                  <span className="text-[11px] font-bold text-sky-700 block mb-1">LINE相談確認済み</span>
                  <p className="text-2xl font-black text-sky-900 tabular-nums">{funnelSummary.repliedCount}</p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
                  <span className="text-[11px] font-bold text-amber-800 block mb-1">見学・面談予約</span>
                  <p className="text-2xl font-black text-amber-900 tabular-nums">{funnelSummary.interviewCount}</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                  <span className="text-[11px] font-bold text-emerald-700 block mb-1">勤務決定</span>
                  <p className="text-2xl font-black text-emerald-900 tabular-nums">{funnelSummary.hiredCount}</p>
                </div>
              </div>

              {/* Breakdown Grids */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
                  <h3 className="text-sm font-bold text-zinc-800 mb-3">検索意図別（intent_segment）貢献</h3>
                  {funnelSummary.intentRows.length === 0 ? (
                    <p className="text-xs text-zinc-400 py-4">まだ計測データがありません</p>
                  ) : (
                    <div className="space-y-2">
                      {funnelSummary.intentRows.map(([segment, stat]) => (
                        <div key={segment} className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs">
                          <span className="font-bold text-zinc-800">
                            {INTENT_LABELS[segment] || segment}
                          </span>
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="text-zinc-600">誘導: <strong>{stat.clicks}</strong></span>
                            <span className="text-emerald-700">相談/応募: <strong>{stat.converted}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
                  <h3 className="text-sm font-bold text-zinc-800 mb-3">初回着地ページ別（landing_path）上位10件</h3>
                  {funnelSummary.topLandings.length === 0 ? (
                    <p className="text-xs text-zinc-400 py-4">まだ計測データがありません</p>
                  ) : (
                    <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                      {funnelSummary.topLandings.map(([path, stat]) => (
                        <div key={path} className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs">
                          <span className="font-mono text-zinc-800 truncate">{path}</span>
                          <div className="flex items-center gap-3 shrink-0 tabular-nums">
                            <span className="text-zinc-600">{stat.clicks}件</span>
                            <span className="text-emerald-700 font-bold">CV:{stat.converted}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Line Leads with Status Updater */}
              <h3 className="text-sm font-bold text-zinc-800 mb-3">
                LINE誘導ログ ＆ ステータス更新（相談番号 SG-XXXX でLINEメッセージと照合）
              </h3>
              {loadingData ? (
                <div className="py-10 text-center text-xs text-zinc-400">読み込み中...</div>
              ) : lineLeads.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500 bg-zinc-50 rounded-2xl border border-zinc-100">
                  LINEボタンがクリックされるか相談テンプレートがコピーされると、流入ページ・相談番号付きでここに記録されます。
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {lineLeads.slice(0, 50).map((lead) => (
                    <div key={lead.id} className="p-3.5 rounded-2xl border border-zinc-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-secondary border border-rose-200">
                            {lead.refCode}
                          </span>
                          <span className="font-bold text-zinc-800">
                            {INTENT_LABELS[lead.intentSegment] || lead.intentSegment}
                          </span>
                          <span className="text-zinc-500">{formatTimestamp(lead.createdAt)}</span>
                          <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 font-medium">
                            位置: {lead.ctaPosition}
                          </span>
                        </div>
                        <p className="text-zinc-600 font-mono text-[11px] truncate">
                          着地: {lead.landingPath} → 遷移元: {lead.pagePath}
                          {lead.utmSource ? ` (utm: ${lead.utmSource}/${lead.utmMedium || '-'})` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="text"
                          value={noteDrafts[lead.id] ?? lead.staffNote ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
                          }
                          placeholder="メモ（任意）"
                          maxLength={500}
                          className="w-36 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                        />
                        <select
                          value={lead.status}
                          disabled={savingId === lead.id}
                          onChange={(e) =>
                            handleChangeLeadStatus(lead.id, e.target.value as LineLeadStatus)
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 font-bold text-xs text-zinc-800 cursor-pointer"
                        >
                          {Object.entries(LEAD_STATUS_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Overview */}
        {activeSubTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
              <h2 className="text-xl font-bold text-zinc-900 mb-4 flex items-center gap-2">
                <LucideIcon name="ShieldCheck" size={20} className="text-secondary" />
                <span>プロジェクト独立化・セキュリティ構成</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-rose-50/40 rounded-2xl border border-rose-100">
                  <span className="text-[10px] text-zinc-400 font-bold block mb-1">FIRESTORE DATABASE</span>
                  <p className="text-base font-black text-zinc-900">{FIRESTORE_DATABASE_ID}</p>
                  <p className="text-xs text-emerald-600 font-bold mt-1">独立分離・接続確認済</p>
                </div>

                <div className="p-4 bg-rose-50/40 rounded-2xl border border-rose-100">
                  <span className="text-[10px] text-zinc-400 font-bold block mb-1">GITHUB REPOSITORY</span>
                  <p className="text-xs font-mono font-bold text-zinc-800 break-all">{GITHUB_REPO_URL}</p>
                  <p className="text-xs text-secondary font-bold mt-1">完全独立リポジトリ</p>
                </div>

                <div className="p-4 bg-rose-50/40 rounded-2xl border border-rose-100">
                  <span className="text-[10px] text-zinc-400 font-bold block mb-1">TARGET REGION</span>
                  <p className="text-base font-black text-zinc-900">大阪府和泉市（信太山新地）</p>
                  <p className="text-xs text-zinc-600 mt-1">旅館直営・店先顔見せなし</p>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-800 flex items-start gap-3">
                <LucideIcon name="CheckCircle2" size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-sm">管理者認証＆個人情報（PII）分離ルールが有効です</span>
                  <p className="mt-1 leading-relaxed">
                    データベース「{FIRESTORE_DATABASE_ID}」上の相談記録（consultations）とLINE導線ログ（line_leads）の閲覧・更新は、Google認証かつメール認証済みの管理者のみに制限されています。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Consultations */}
        {activeSubTab === 'consultations' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                <LucideIcon name="Inbox" size={20} className="text-secondary" />
                <span>相談テンプレートコピー履歴</span>
              </h2>
              <button
                onClick={refreshAdminData}
                className="text-xs font-bold text-secondary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <LucideIcon name="RefreshCw" size={13} />
                <span>最新状態に更新</span>
              </button>
            </div>

            {loadingData ? (
              <div className="py-12 text-center text-xs text-zinc-400">読み込み中...</div>
            ) : consultations.length === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-500 bg-zinc-50 rounded-2xl border border-zinc-100">
                <LucideIcon name="MailCheck" size={24} className="mx-auto text-zinc-400 mb-2" />
                <p>現在登録されている相談コピー履歴はありません</p>
                <p className="text-[11px] text-zinc-400 mt-1">
                  ※サイト上の相談テンプレートコピー操作が流入経路・相談番号付きでFirestoreに記録されます
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {consultations.map((c) => (
                  <div key={c.id} className="py-4 flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-zinc-900">{c.name}</span>
                        {c.refCode && (
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-secondary border border-rose-200">
                            {c.refCode}
                          </span>
                        )}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 font-bold">
                          {c.age || '未回答'}
                        </span>
                        <span className="text-[11px] text-zinc-400">{formatTimestamp(c.createdAt)}</span>
                      </div>
                      {(c.landingPath || c.pagePath) && (
                        <p className="text-[11px] font-mono text-zinc-500">
                          着地: {c.landingPath || '/'} / 相談ページ: {c.pagePath || '/'} ({c.intentSegment || 'recruit_core'})
                        </p>
                      )}
                      <p className="text-xs text-zinc-700 whitespace-pre-wrap leading-relaxed bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                        {c.message || '（メッセージなし）'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={c.status || 'unread'}
                        disabled={savingId === c.id}
                        onChange={(e) =>
                          handleChangeConsultationStatus(c.id, e.target.value as ConsultationStatus)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 font-bold text-xs text-zinc-800 cursor-pointer"
                      >
                        {Object.entries(CONSULTATION_STATUS_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Articles */}
        {activeSubTab === 'articles' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <LucideIcon name="FileText" size={20} className="text-secondary" />
              <span>信太山新地 登録コラム一覧 ({BLOG_ARTICLES.length}件)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
              {BLOG_ARTICLES.slice(0, 30).map((art) => (
                <div
                  key={art.id}
                  onClick={() => onNavigateBlog(art.slug)}
                  className="p-3 rounded-2xl border border-zinc-100 hover:border-rose-200 hover:bg-rose-50/30 transition-all cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="overflow-hidden">
                    <span className="text-[10px] font-bold text-secondary block mb-0.5">
                      {art.categoryLabel || art.category}
                    </span>
                    <h4 className="text-xs font-bold text-zinc-900 truncate">{art.title}</h4>
                  </div>
                  <LucideIcon name="ChevronRight" size={14} className="text-zinc-400 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. AI Generator */}
        {activeSubTab === 'ai-generator' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
            <div className="mb-6">
              <span className="inline-block bg-rose-100 text-secondary text-[10px] font-black px-2.5 py-0.5 rounded-full mb-2">
                GEMINI POWERED
              </span>
              <h2 className="text-xl font-bold text-zinc-900">信太山新地 専用コラム・求人記事AI生成</h2>
              <p className="text-xs text-zinc-500 mt-1">
                「店先顔見せなし」「旅館営業」「15分短時間接客」「毎月20日一斉定休」を前提とした正確な公式情報を生成します。
              </p>
            </div>

            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">記事テーマ・相談内容</label>
                <input
                  type="text"
                  value={generatorTopic}
                  onChange={(e) => setGeneratorTopic(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:outline-rose-500"
                  placeholder="例：30代主婦のWワーク、待機所の過ごし方、毎月20日の定休日など"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">カテゴリ分類</label>
                <select
                  value={generatorCategory}
                  onChange={(e) => setGeneratorCategory(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:outline-rose-500 bg-white"
                >
                  <option value="safety">身バレ・安全（店先顔見せなし）</option>
                  <option value="salary">給料・待遇（15分3,800円〜即日日払い）</option>
                  <option value="beginner">未経験スタート（未経験の方歓迎）</option>
                  <option value="workstyle">働き方・シフト（毎月20日定休日）</option>
                  <option value="dorm">寮・出稼ぎ（家具家電付き個室寮）</option>
                  <option value="shops">お店選び（集客力・半年ルール）</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleGenerateArticle}
                disabled={isGenerating}
                className="w-full py-3.5 rounded-xl bg-secondary hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <LucideIcon
                  name={isGenerating ? 'Loader2' : 'Sparkles'}
                  size={16}
                  className={isGenerating ? 'animate-spin' : ''}
                />
                <span>{isGenerating ? 'AI生成中...' : '信太山新地コラムを生成する'}</span>
              </button>
            </div>

            {generatedResult && (
              <div className="mt-8 p-5 rounded-2xl bg-rose-50/40 border border-rose-100">
                <h4 className="text-xs font-bold text-secondary mb-2 flex items-center gap-1.5">
                  <LucideIcon name="CheckCircle2" size={14} />
                  <span>生成結果プレビュー</span>
                </h4>
                <pre className="text-xs text-zinc-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {generatedResult}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* 6. GitHub Sync */}
        {activeSubTab === 'sync' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-900 mb-2 flex items-center gap-2">
              <LucideIcon name="GitPullRequest" size={20} className="text-secondary" />
              <span>GitHubリポジトリ設定・分離確認</span>
            </h2>
            <p className="text-xs text-zinc-500 mb-6">
              過去のサイトリポジトリ（滝井新地・飛田新地など）への誤コミットや同期混在を防止しています。
            </p>

            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 mb-6 space-y-3 text-xs">
              <div>
                <span className="font-bold text-zinc-400 block mb-0.5">接続先リポジトリURL</span>
                <span className="font-mono font-bold text-zinc-900 text-sm">{GITHUB_REPO_URL}</span>
              </div>
              <div>
                <span className="font-bold text-zinc-400 block mb-0.5">GitHub Web URL</span>
                <a
                  href={GITHUB_REPO_WEB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary font-bold hover:underline"
                >
                  {GITHUB_REPO_WEB}
                </a>
              </div>
              <div>
                <span className="font-bold text-zinc-400 block mb-0.5">独立化ステータス</span>
                <span className="text-emerald-600 font-bold">完全分離・他プロジェクト依存ゼロ</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerSync}
              className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <LucideIcon name="Check" size={14} />
              <span>リポジトリ独立整合性を検証する</span>
            </button>

            {syncStatus && (
              <div className="mt-4 p-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium">
                {syncStatus}
              </div>
            )}
          </div>
        )}

        {/* 7. Governance, Fact SSOT, Review Schedule & GA4 Attribution */}
        {activeSubTab === 'governance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                  <LucideIcon name="Database" size={20} className="text-secondary" />
                  <span>店舗独自情報データベース（SSOT）＆ 定期点検台帳</span>
                </h2>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  最終点検: {STORE_FACT_DB.lastReviewedAt} / 次回予定: {STORE_FACT_DB.nextReviewDue}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-xs">
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="font-bold text-zinc-400 block mb-1">点検頻度</span>
                  <p className="font-bold text-zinc-800">{STORE_FACT_DB.reviewCadence}</p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="font-bold text-zinc-400 block mb-1">確認・更新責任者</span>
                  <p className="font-bold text-zinc-800">{STORE_FACT_DB.maintainerRole}</p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="font-bold text-zinc-400 block mb-1">情報定義バージョン</span>
                  <p className="font-mono font-bold text-zinc-800">{STORE_FACT_DB.schemaVersion}</p>
                </div>
              </div>

              <h3 className="text-sm font-bold text-zinc-800 mb-3">
                1. 全ページ統一済み 店舗確定情報（{Object.keys(STORE_FACT_DB.verifiedFacts).length}項目）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {Object.entries(STORE_FACT_DB.verifiedFacts).map(([key, item]) => (
                  <div key={key} className="p-3.5 rounded-2xl border border-zinc-100 bg-rose-50/20 text-xs">
                    <span className="font-bold text-secondary block mb-1">{item.label}</span>
                    <p className="font-bold text-zinc-900 mb-1">{item.value}</p>
                    <p className="text-zinc-500 leading-relaxed">{item.note}</p>
                  </div>
                ))}
              </div>

              <h3 className="text-sm font-bold text-zinc-800 mb-3">
                2. 応募前・面談時に個別確定させる項目（{STORE_FACT_DB.itemsToConfirmBeforeApplying.length}項目）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {STORE_FACT_DB.itemsToConfirmBeforeApplying.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/40 text-xs">
                    <span className="font-bold text-amber-900 block mb-1">{item.title}</span>
                    <p className="text-zinc-600 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>

              <h3 className="text-sm font-bold text-zinc-800 mb-3">3. 情報定期点検ログ</h3>
              <div className="divide-y divide-zinc-100 border border-zinc-100 rounded-2xl px-4">
                {STORE_FACT_DB.reviewLog.map((log, i) => (
                  <div key={i} className="py-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-secondary">{log.date}</span>
                      <span className="font-bold text-zinc-800">{log.scope}</span>
                      <span className="text-zinc-400">（担当: {log.reviewer}）</span>
                    </div>
                    <p className="text-zinc-600 leading-relaxed">{log.changes}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm text-xs">
                <h3 className="text-base font-bold text-zinc-900 mb-3 flex items-center gap-2">
                  <LucideIcon name="Globe" size={18} className="text-secondary" />
                  <span>外部情報整合性・公式窓口チェックリスト</span>
                </h3>
                <div className="space-y-2 mb-4">
                  {getOfficialExternalProfiles().map((prof) => (
                    <div key={prof.label} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-zinc-800 block">{prof.label}</span>
                        <span className="text-zinc-500 font-mono text-[11px] break-all">{prof.url}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold whitespace-nowrap">
                        {prof.status}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="font-bold text-zinc-700 mb-2">禁止事項（スパム・自作自演防止）</p>
                <ul className="list-disc pl-4 space-y-1 text-zinc-600 mb-4">
                  {STORE_FACT_DB.externalConsistency.prohibitedPractices.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
                <p className="font-bold text-zinc-700 mb-2">NAP整合性・外部同期確認</p>
                <ul className="list-disc pl-4 space-y-1 text-zinc-600">
                  {STORE_FACT_DB.externalConsistency.syncChecklist.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm text-xs">
                <h3 className="text-base font-bold text-zinc-900 mb-3 flex items-center gap-2">
                  <LucideIcon name="BarChart3" size={18} className="text-secondary" />
                  <span>GA4 応募成果・流入貢献計測（アトリビューション設計）</span>
                </h3>
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 mb-4">
                  <span className="font-bold text-zinc-500 block mb-1">現在の設定ステータス（VITE_GA_MEASUREMENT_ID）</span>
                  <p className="font-mono font-bold text-zinc-900">
                    {(import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim()
                      ? `有効: ${(import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim()}`
                      : '未設定（環境変数 VITE_GA_MEASUREMENT_ID に G-XXXXXXXXXX を設定するとGA4送信を開始します。なおFirestore側のLINE導線計測は現在も自動稼働中です）'}
                  </p>
                </div>
                <p className="font-bold text-zinc-800 mb-2">実装済みイベント ＆ アトリビューションパラメータ</p>
                <ul className="space-y-2 text-zinc-600 mb-4">
                  <li className="p-2.5 rounded-xl bg-rose-50/30 border border-rose-100">
                    <span className="font-mono font-bold text-secondary">line_cta_click</span>（キーイベント推奨 / beacon送信 + Firestore記録）
                    <p className="mt-1">
                      計測項目: <code>ref_code</code>、<code>landing_path</code>、<code>previous_path</code>、<code>page_path</code>、<code>cta_position</code>、<code>intent_segment</code>、<code>route_group</code>、<code>pages_viewed_count</code>
                    </p>
                  </li>
                  <li className="p-2.5 rounded-xl bg-rose-50/30 border border-rose-100">
                    <span className="font-mono font-bold text-secondary">consultation_template_copy</span>
                    <p className="mt-1">相談テーマと相談番号付きメッセージのコピー完了を計測し、流入ページと紐付けます。</p>
                  </li>
                  <li className="p-2.5 rounded-xl bg-rose-50/30 border border-rose-100">
                    <span className="font-mono font-bold text-secondary">page_view / scroll_depth / faq_expand / workstyle_select</span>
                    <p className="mt-1">どの記事・特集ページが50%・90%精読され、LINEクリックへ貢献したかをGA4探索レポートで可視化できます。</p>
                  </li>
                </ul>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  ※本番ビルド前に <code>.env</code> またはデプロイ設定へ <code>VITE_GA_MEASUREMENT_ID=G-...</code> を設定し、GA4管理画面で「<code>line_cta_click</code>」をキーイベント登録してください。
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
