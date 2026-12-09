/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import rawStoreFactDb from '../data/storeFactDatabase.json';

export interface VerifiedFactItem {
  label: string;
  value: string;
  note: string;
}

export interface ConfirmBeforeApplyItem {
  id: string;
  title: string;
  detail: string;
}

export interface ReviewLogEntry {
  date: string;
  reviewer: string;
  scope: string;
  changes: string;
}

export interface StoreFactDatabase {
  schemaVersion: string;
  storeName: string;
  siteUrl: string;
  lastReviewedAt: string;
  nextReviewDue: string;
  reviewCadence: string;
  maintainerRole: string;
  verifiedFacts: Record<string, VerifiedFactItem>;
  itemsToConfirmBeforeApplying: ConfirmBeforeApplyItem[];
  externalConsistency: {
    officialWebsite: string;
    officialLineUrl: string;
    officialXNote: string;
    napStandard: {
      brandName: string;
      area: string;
      hours: string;
    };
    prohibitedPractices: string[];
    syncChecklist: string[];
  };
  reviewLog: ReviewLogEntry[];
}

export const STORE_FACT_DB: StoreFactDatabase = rawStoreFactDb as StoreFactDatabase;

export const OFFICIAL_X_PROFILE_URL = (
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_OFFICIAL_X_URL || ''
).trim();

export function getOfficialExternalProfiles(): { label: string; url: string; status: string }[] {
  const list = [
    {
      label: '信太山ガールズ 公式求人サイト',
      url: STORE_FACT_DB.externalConsistency.officialWebsite,
      status: '稼働中（一次情報・SSOT）',
    },
    {
      label: '信太山ガールズ 公式LINE相談窓口',
      url: STORE_FACT_DB.externalConsistency.officialLineUrl,
      status: '稼働中（24時間相談・応募窓口）',
    },
  ];
  if (OFFICIAL_X_PROFILE_URL) {
    list.push({
      label: '公式SNSアカウント（X）',
      url: OFFICIAL_X_PROFILE_URL,
      status: '連携済み（sameAs出力中）',
    });
  }
  return list;
}
