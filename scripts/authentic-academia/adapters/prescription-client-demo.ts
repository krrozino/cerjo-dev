/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Build-time replacement for web-trainer/src/lib/prescriptionClient.ts.
 * Reuses validation/formatting helpers and executes assign/edit/batch directly
 * against the isolated in-memory demoStore (zero /api/students/* HTTP calls).
 */
import type { PowerliftingProgram, WorkoutDay } from '@/components/students/types';
import {
  createDefaultPowerliftingProgram,
  resolvePowerliftingActiveWeek,
  sanitizePowerliftingProgramForSave,
  sanitizeWorkoutDaysForSave,
} from '@/lib/powerlifting';
import {
  estimateBatchPrescriptionTransactionBudget,
  stableDraftJson,
  validateReviewedPrescription,
  type BatchPrescriptionBudget,
  type ReviewedPrescription,
} from '@/lib/reviewedPrescription';
import { DemoTimestamp, genDemoId, getCol, persistStore } from './demoStore';

export { estimateBatchPrescriptionTransactionBudget, type BatchPrescriptionBudget };
export const MAX_BATCH_PRESCRIPTION_STUDENTS = 25;

export interface PrescriptionPrecondition {
  workoutId: string;
  version: string;
}
export interface CurrentPrescriptionState {
  workoutId: string;
  version: string;
  prescription: ReviewedPrescription;
}
export type PrescriptionOperation = 'assign' | 'edit';
export interface SubmitPrescriptionInput {
  operation: PrescriptionOperation;
  intentId: string;
  studentId: string;
  expectedOwnerUid: string;
  expectedCurrent: PrescriptionPrecondition | null;
  prescription: ReviewedPrescription | Record<string, unknown>;
  token: string;
}
export interface SubmitPrescriptionResult {
  workoutId: string;
  replayed?: boolean;
}
export interface BatchPrescriptionTargetInput {
  studentId: string;
  expectedOwnerUid: string;
  expectedCurrent: PrescriptionPrecondition | null;
}
export interface BatchStudentPrescriptionState {
  studentId: string;
  expectedOwnerUid: string;
  current: CurrentPrescriptionState | null;
}
export interface SubmitBatchPrescriptionInput {
  operation?: 'assign';
  intentId: string;
  targets: BatchPrescriptionTargetInput[];
  prescription: ReviewedPrescription | Record<string, unknown>;
  token: string;
}
export interface SubmitBatchPrescriptionResult {
  assignments: Array<{ studentId: string; workoutId: string }>;
  workoutIds: string[];
  replayed: boolean;
}
export interface IntentCacheEntry {
  signature: string;
  intentId: string;
}

export function formatPrescriptionApiError(status: number, serverError = ''): string {
  if (status === 409) return 'Conflito de versão simulado (409). Recarregue antes de salvar.';
  return serverError || `Não foi possível processar a prescrição (${status}).`;
}

export class PrescriptionApiError extends Error {
  readonly status: number;
  readonly serverError: string;
  readonly isConflict: boolean;
  readonly isUnauthorized: boolean;
  readonly isForbidden: boolean;
  readonly isRetryable: boolean;
  constructor(status: number, serverError = '', customMessage?: string) {
    super(customMessage || formatPrescriptionApiError(status, serverError));
    this.name = 'PrescriptionApiError';
    this.status = status;
    this.serverError = serverError;
    this.isConflict = status === 409;
    this.isUnauthorized = status === 401;
    this.isForbidden = status === 403;
    this.isRetryable = status === 503 || status === 0;
  }
}

export function createPrescriptionIntentId(): string {
  return genDemoId('intent');
}

export function computePrescriptionIntentSignature(input: {
  operation: PrescriptionOperation;
  studentId: string;
  expectedOwnerUid: string;
  expectedCurrent: PrescriptionPrecondition | null;
  prescription: unknown;
}): string {
  return stableDraftJson({
    operation: input.operation,
    studentId: input.studentId.trim().toLowerCase(),
    expectedOwnerUid: input.expectedOwnerUid,
    expectedCurrent: input.expectedCurrent,
    prescription: input.prescription,
  });
}

export function resolvePrescriptionIntent(previous: IntentCacheEntry | null, input: any): IntentCacheEntry {
  const signature = computePrescriptionIntentSignature(input);
  if (previous && previous.signature === signature && previous.intentId) return previous;
  return { signature, intentId: createPrescriptionIntentId() };
}

export function computeBatchPrescriptionIntentSignature(input: {
  operation?: 'assign';
  targets: BatchPrescriptionTargetInput[];
  prescription: unknown;
}): string {
  return stableDraftJson({
    operation: input.operation ?? 'assign',
    targets: [...input.targets].sort((a, b) => a.studentId.localeCompare(b.studentId)),
    prescription: input.prescription,
  });
}

export function resolveBatchPrescriptionIntent(previous: IntentCacheEntry | null, input: any): IntentCacheEntry {
  const signature = computeBatchPrescriptionIntentSignature(input);
  if (previous && previous.signature === signature && previous.intentId) return previous;
  return { signature, intentId: createPrescriptionIntentId() };
}

export function buildReviewedPrescriptionPayload(input: {
  name?: string;
  trainingType?: string;
  workouts?: WorkoutDay[];
  powerliftingProgram?: PowerliftingProgram;
  currentWeek?: number | null;
}): ReviewedPrescription {
  const isPowerlifting = input.trainingType === 'powerlifting';
  const sanitizedWorkouts = sanitizeWorkoutDaysForSave(input.workouts || [], isPowerlifting);
  const raw: Record<string, unknown> = {
    name: String(input.name || '').trim() || (isPowerlifting ? 'Programa de Powerlifting' : 'Treino Personalizado'),
    trainingType: isPowerlifting ? 'powerlifting' : 'standard',
    workouts: sanitizedWorkouts,
  };
  if (isPowerlifting) {
    const program = sanitizePowerliftingProgramForSave(input.powerliftingProgram ?? createDefaultPowerliftingProgram(6));
    if (program) {
      raw.powerliftingProgram = program;
      raw.currentWeek = resolvePowerliftingActiveWeek({ currentWeek: input.currentWeek, powerliftingProgram: program });
    }
  }
  return validateReviewedPrescription(raw);
}

export function hasPrescribedExercises(prescription?: {
  workouts?: WorkoutDay[];
  powerliftingProgram?: PowerliftingProgram;
} | null): boolean {
  if (!prescription) return false;
  const days = [
    ...(Array.isArray(prescription.workouts) ? prescription.workouts : []),
    ...(Array.isArray(prescription.powerliftingProgram?.weeks)
      ? prescription.powerliftingProgram.weeks.flatMap((w) => w.workouts ?? [])
      : []),
  ];
  return days.some((d) => Array.isArray(d.exercises) && d.exercises.length > 0);
}

function findCurrentWorkout(email: string): any | null {
  const col = getCol('student_workouts');
  const norm = email.trim().toLowerCase();
  return Object.values(col).find((w: any) => String(w.studentId || '').toLowerCase() === norm && w.isCurrent !== false && w.active !== false) || null;
}

export async function fetchCurrentStudentPrescription(studentId: string): Promise<CurrentPrescriptionState | null> {
  const w = findCurrentWorkout(studentId);
  if (!w) return null;
  const rx = validateReviewedPrescription({
    name: w.name || 'Treino Personalizado',
    trainingType: w.trainingType === 'powerlifting' ? 'powerlifting' : 'standard',
    workouts: w.workouts || [],
    ...(w.powerliftingProgram ? { powerliftingProgram: w.powerliftingProgram, currentWeek: w.currentWeek ?? 1 } : {}),
  });
  return { workoutId: w.id, version: w.version || 'v1', prescription: rx };
}

export async function submitStudentPrescription(input: SubmitPrescriptionInput): Promise<SubmitPrescriptionResult> {
  const col = getCol('student_workouts');
  const norm = input.studentId.trim().toLowerCase();
  const now = DemoTimestamp.now();
  const rx = validateReviewedPrescription(input.prescription);

  if (input.operation === 'edit' && input.expectedCurrent?.workoutId && col[input.expectedCurrent.workoutId]) {
    const id = input.expectedCurrent.workoutId;
    col[id] = {
      ...col[id],
      ...rx,
      version: `v-${Date.now().toString(36)}`,
      updatedAt: now,
    };
    persistStore();
    return { workoutId: id };
  }

  for (const w of Object.values(col)) {
    if (String((w as any).studentId || '').toLowerCase() === norm) {
      (w as any).isCurrent = false;
      (w as any).active = false;
    }
  }
  const id = genDemoId('sw');
  col[id] = {
    id,
    trainerId: 'demo-trainer-01',
    studentId: norm,
    ...rx,
    isCurrent: true,
    active: true,
    version: `v-${Date.now().toString(36)}`,
    createdAt: now,
    updatedAt: now,
  };
  persistStore();
  return { workoutId: id };
}

export function verifyConfirmedPrescriptionMatch(params: {
  submittedWorkoutId: string;
  refreshed: CurrentPrescriptionState | null;
}): PrescriptionPrecondition {
  return {
    workoutId: params.refreshed?.workoutId || params.submittedWorkoutId,
    version: params.refreshed?.version || `v-${Date.now().toString(36)}`,
  };
}

export async function submitAndRefreshPrescription(input: SubmitPrescriptionInput): Promise<PrescriptionPrecondition> {
  const res = await submitStudentPrescription(input);
  const refreshed = await fetchCurrentStudentPrescription(input.studentId);
  return verifyConfirmedPrescriptionMatch({ submittedWorkoutId: res.workoutId, refreshed });
}

export async function fetchBatchStudentPrescriptions(
  targets: Array<{ studentId: string; expectedOwnerUid: string }>
): Promise<BatchStudentPrescriptionState[]> {
  const out: BatchStudentPrescriptionState[] = [];
  for (const t of targets) {
    out.push({
      studentId: t.studentId,
      expectedOwnerUid: t.expectedOwnerUid,
      current: await fetchCurrentStudentPrescription(t.studentId),
    });
  }
  return out;
}

export async function submitBatchStudentPrescription(
  input: SubmitBatchPrescriptionInput
): Promise<SubmitBatchPrescriptionResult> {
  const assignments: Array<{ studentId: string; workoutId: string }> = [];
  for (const t of input.targets) {
    const r = await submitStudentPrescription({
      operation: 'assign',
      intentId: input.intentId,
      studentId: t.studentId,
      expectedOwnerUid: t.expectedOwnerUid,
      expectedCurrent: t.expectedCurrent,
      prescription: input.prescription,
      token: input.token,
    });
    assignments.push({ studentId: t.studentId, workoutId: r.workoutId });
  }
  return { assignments, workoutIds: assignments.map((a) => a.workoutId), replayed: false };
}
