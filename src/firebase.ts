/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
  doc,
  getDocFromServer,
  Firestore,
  Timestamp,
} from 'firebase/firestore';
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

// Locked exclusively to shinodayamashinchi as required by project specification
export const FIRESTORE_DATABASE_ID = 'shinodayamashinchi';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore strictly targeting the shinodayamashinchi database
export const db: Firestore = getFirestore(app, FIRESTORE_DATABASE_ID);
export const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Schema volumetric constants matching firebase-blueprint.json & firestore.rules verbatim
export const SCHEMA_LIMITS = {
  consultation: {
    name: 80,
    age: 32,
    contact: 120,
    message: 2000,
    source: 64,
    refCode: 24,
    landingPath: 200,
    pagePath: 200,
    previousPath: 200,
    routeGroup: 40,
    intentSegment: 40,
    utmSource: 64,
    utmMedium: 64,
    utmCampaign: 64,
    staffNote: 500,
  },
  lineLead: {
    refCode: 24,
    ctaPosition: 48,
    ctaLabel: 80,
    landingPath: 200,
    pagePath: 200,
    previousPath: 200,
    routeGroup: 40,
    intentSegment: 40,
    referrerHost: 120,
    utmSource: 64,
    utmMedium: 64,
    utmCampaign: 64,
    topicCategory: 64,
    staffNote: 500,
  },
} as const;

const REF_CODE_REGEX = /^SG-[A-Z0-9]{4,12}$/;

function clampString(value: unknown, maxLen: number, fallback = ''): string {
  const str = typeof value === 'string' ? value.trim() : fallback;
  return str.slice(0, maxLen);
}

export function normalizeRefCode(code?: string): string {
  const cleaned = (code || '').trim().toUpperCase();
  if (REF_CODE_REGEX.test(cleaned)) {
    return cleaned.slice(0, SCHEMA_LIMITS.consultation.refCode);
  }
  return 'SG-WEB1';
}

export type ConsultationStatus =
  | 'unread'
  | 'contacted'
  | 'interview_booked'
  | 'hired'
  | 'archived';

export type LineLeadStatus =
  | 'clicked'
  | 'template_copied'
  | 'line_replied'
  | 'interview_booked'
  | 'hired'
  | 'archived';

export interface ConsultationRecord {
  id: string;
  name: string;
  age: string;
  contact: string;
  message: string;
  source: string;
  status: ConsultationStatus;
  refCode?: string;
  landingPath?: string;
  pagePath?: string;
  previousPath?: string;
  routeGroup?: string;
  intentSegment?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  staffNote?: string;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

export interface LineLeadRecord {
  id: string;
  refCode: string;
  eventType: 'line_click' | 'template_copy';
  ctaPosition: string;
  ctaLabel: string;
  landingPath: string;
  pagePath: string;
  previousPath: string;
  routeGroup: string;
  intentSegment: string;
  referrerHost: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  pagesViewedCount: number;
  topicCategory: string;
  status: LineLeadStatus;
  staffNote?: string;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
}

let connectionTested = false;

/**
 * Validates connection to the shinodayamashinchi Firestore database on app boot
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    // Permission denied / not found still confirms live network reachability to shinodayamashinchi
    return true;
  }
}

export function ensureBootConnectionCheck(): void {
  if (typeof window === 'undefined' || connectionTested) return;
  connectionTested = true;
  void testFirestoreConnection();
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Submits an applicant inquiry to the consultations collection in Firestore
 */
export async function submitConsultation(data: {
  name: string;
  contact: string;
  age?: string;
  message?: string;
  source?: string;
  refCode?: string;
  landingPath?: string;
  pagePath?: string;
  previousPath?: string;
  routeGroup?: string;
  intentSegment?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}): Promise<{ success: boolean; id?: string; error?: unknown }> {
  const path = 'consultations';
  try {
    const payload = {
      name: clampString(data.name, SCHEMA_LIMITS.consultation.name, '匿名希望') || '匿名希望',
      age: clampString(data.age, SCHEMA_LIMITS.consultation.age, '未回答') || '未回答',
      contact: clampString(data.contact, SCHEMA_LIMITS.consultation.contact, '公式LINE') || '公式LINE',
      message: clampString(data.message, SCHEMA_LIMITS.consultation.message, ''),
      source: clampString(data.source, SCHEMA_LIMITS.consultation.source, 'web_form') || 'web_form',
      status: 'unread' as const,
      refCode: normalizeRefCode(data.refCode),
      landingPath: clampString(data.landingPath, SCHEMA_LIMITS.consultation.landingPath, '/'),
      pagePath: clampString(data.pagePath, SCHEMA_LIMITS.consultation.pagePath, '/'),
      previousPath: clampString(data.previousPath, SCHEMA_LIMITS.consultation.previousPath, ''),
      routeGroup: clampString(data.routeGroup, SCHEMA_LIMITS.consultation.routeGroup, 'top'),
      intentSegment: clampString(data.intentSegment, SCHEMA_LIMITS.consultation.intentSegment, 'recruit_core'),
      utmSource: clampString(data.utmSource, SCHEMA_LIMITS.consultation.utmSource, ''),
      utmMedium: clampString(data.utmMedium, SCHEMA_LIMITS.consultation.utmMedium, ''),
      utmCampaign: clampString(data.utmCampaign, SCHEMA_LIMITS.consultation.utmCampaign, ''),
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, path), payload);
    return { success: true, id: docRef.id };
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.CREATE, path);
    } catch (wrappedErr) {
      return { success: false, error: wrappedErr };
    }
  }
}

/**
 * Records an anonymized LINE CTA click or template copy with session attribution
 */
export async function recordLineLead(data: {
  refCode: string;
  eventType: 'line_click' | 'template_copy';
  ctaPosition: string;
  ctaLabel: string;
  landingPath: string;
  pagePath: string;
  previousPath: string;
  routeGroup: string;
  intentSegment: string;
  referrerHost: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  pagesViewedCount: number;
  topicCategory?: string;
}): Promise<{ success: boolean; id?: string }> {
  const path = 'line_leads';
  try {
    const pagesCount = Number.isFinite(data.pagesViewedCount)
      ? Math.min(500, Math.max(0, Math.round(data.pagesViewedCount)))
      : 1;
    const payload = {
      refCode: normalizeRefCode(data.refCode),
      eventType: data.eventType,
      ctaPosition: clampString(data.ctaPosition, SCHEMA_LIMITS.lineLead.ctaPosition, 'other') || 'other',
      ctaLabel: clampString(data.ctaLabel, SCHEMA_LIMITS.lineLead.ctaLabel, 'line_cta') || 'line_cta',
      landingPath: clampString(data.landingPath, SCHEMA_LIMITS.lineLead.landingPath, '/'),
      pagePath: clampString(data.pagePath, SCHEMA_LIMITS.lineLead.pagePath, '/'),
      previousPath: clampString(data.previousPath, SCHEMA_LIMITS.lineLead.previousPath, ''),
      routeGroup: clampString(data.routeGroup, SCHEMA_LIMITS.lineLead.routeGroup, 'top'),
      intentSegment: clampString(data.intentSegment, SCHEMA_LIMITS.lineLead.intentSegment, 'recruit_core'),
      referrerHost: clampString(data.referrerHost, SCHEMA_LIMITS.lineLead.referrerHost, 'direct'),
      utmSource: clampString(data.utmSource, SCHEMA_LIMITS.lineLead.utmSource, ''),
      utmMedium: clampString(data.utmMedium, SCHEMA_LIMITS.lineLead.utmMedium, ''),
      utmCampaign: clampString(data.utmCampaign, SCHEMA_LIMITS.lineLead.utmCampaign, ''),
      pagesViewedCount: pagesCount,
      topicCategory: clampString(data.topicCategory, SCHEMA_LIMITS.lineLead.topicCategory, ''),
      status: data.eventType === 'template_copy' ? ('template_copied' as const) : ('clicked' as const),
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, path), payload);
    return { success: true, id: docRef.id };
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.CREATE, path);
    } catch {
      return { success: false };
    }
  }
}

export async function fetchAdminConsultations(maxRows = 50): Promise<ConsultationRecord[]> {
  if (!auth.currentUser?.uid) return [];
  const path = 'consultations';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(Math.min(100, maxRows)));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ConsultationRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAdminLineLeads(maxRows = 150): Promise<LineLeadRecord[]> {
  if (!auth.currentUser?.uid) return [];
  const path = 'line_leads';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(Math.min(300, maxRows)));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LineLeadRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateConsultationStatus(
  consultationId: string,
  status: ConsultationStatus,
  staffNote?: string
): Promise<void> {
  if (!auth.currentUser?.uid) {
    throw new Error('Authentication required');
  }
  const path = `consultations/${consultationId}`;
  try {
    const updatePayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof staffNote === 'string') {
      updatePayload.staffNote = clampString(staffNote, SCHEMA_LIMITS.consultation.staffNote, '');
    }
    await updateDoc(doc(db, 'consultations', consultationId), updatePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateLineLeadStatus(
  leadId: string,
  status: LineLeadStatus,
  staffNote?: string
): Promise<void> {
  if (!auth.currentUser?.uid) {
    throw new Error('Authentication required');
  }
  const path = `line_leads/${leadId}`;
  try {
    const updatePayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof staffNote === 'string') {
      updatePayload.staffNote = clampString(staffNote, SCHEMA_LIMITS.lineLead.staffNote, '');
    }
    await updateDoc(doc(db, 'line_leads', leadId), updatePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export default { db, auth, FIRESTORE_DATABASE_ID };
