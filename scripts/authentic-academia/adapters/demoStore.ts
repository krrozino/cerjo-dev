/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Build-time isolated in-memory demo store for AcademiaApp (web-trainer + mobile-student).
 * - 100% fictional seed data, ZERO PII, ZERO client branding, ZERO production calls.
 * - Persisted per browser tab in sessionStorage (isolated across users/tabs).
 * - Syncs mutations between Trainer and Student iframes in the same browser via BroadcastChannel.
 */

export const STORAGE_KEY = 'cerjo_academia_demo_v1';
export const CHANNEL_NAME = 'cerjo_academia_demo_sync';

export const DEMO_TRAINER_UID = 'demo-trainer-01';
export const DEMO_TRAINER_EMAIL = 'treinador@demo.academia.local';
export const DEMO_STUDENT_UID = 'demo-student-clara';
export const DEMO_STUDENT_EMAIL = 'clara.vale@demo.academia.local';

export class DemoTimestamp {
  seconds: number;
  nanoseconds: number;
  constructor(seconds: number, nanoseconds = 0) {
    this.seconds = Math.floor(seconds);
    this.nanoseconds = Math.floor(nanoseconds);
  }
  toDate(): Date {
    return new Date(this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6));
  }
  toMillis(): number {
    return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6);
  }
  valueOf(): string {
    return this.toDate().toISOString();
  }
  isEqual(other: DemoTimestamp): boolean {
    return this.seconds === other?.seconds && this.nanoseconds === other?.nanoseconds;
  }
  toJSON() {
    return { __demoTimestamp: true, seconds: this.seconds, nanoseconds: this.nanoseconds };
  }
  static now(): DemoTimestamp {
    return DemoTimestamp.fromMillis(Date.now());
  }
  static fromDate(d: Date): DemoTimestamp {
    return DemoTimestamp.fromMillis(d.getTime());
  }
  static fromMillis(ms: number): DemoTimestamp {
    const sec = Math.floor(ms / 1000);
    const ns = Math.floor((ms - sec * 1000) * 1e6);
    return new DemoTimestamp(sec, ns);
  }
}

function isoDateOffset(days: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function tsOffset(days: number, hour = 10, min = 0): DemoTimestamp {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, min, 0, 0);
  return DemoTimestamp.fromDate(d);
}

export type DemoCollections = Record<string, Record<string, any>>;

function buildInitialSeed(): DemoCollections {
  const workoutsABC = [
    {
      name: 'Treino A • Pernas',
      exercises: [
        { id: 'ex-agachamento', exerciseId: 'ex-agachamento', name: 'Agachamento livre', muscleGroup: 'Pernas', sets: 4, reps: '10', rest: '90s', executionMode: 'load', notes: 'Aqueça antes da primeira série.' },
        { id: 'ex-legpress', exerciseId: 'ex-legpress', name: 'Leg press 45°', muscleGroup: 'Pernas', sets: 3, reps: '10', rest: '60s', executionMode: 'load', notes: 'Controle a descida.' },
        { id: 'ex-elevacao', exerciseId: 'ex-elevacao', name: 'Elevação pélvica', muscleGroup: 'Pernas', sets: 3, reps: '12', rest: '60s', executionMode: 'load', notes: 'Pausa breve no topo.' },
        { id: 'ex-extensora', exerciseId: 'ex-extensora', name: 'Cadeira extensora', muscleGroup: 'Pernas', sets: 3, reps: '12', rest: '60s', executionMode: 'load', notes: 'Extensão completa controlada.' },
      ],
    },
    {
      name: 'Treino B • Peito e ombros',
      exercises: [
        { id: 'ex-supino', exerciseId: 'ex-supino', name: 'Supino reto', muscleGroup: 'Peito', sets: 4, reps: '8', rest: '90s', executionMode: 'load', notes: 'Escápulas firmes no banco.' },
        { id: 'ex-crucifixo', exerciseId: 'ex-crucifixo', name: 'Crucifixo inclinado', muscleGroup: 'Peito', sets: 3, reps: '12', rest: '60s', executionMode: 'load', notes: 'Cotovelos levemente flexionados.' },
        { id: 'ex-desenv', exerciseId: 'ex-desenv', name: 'Desenvolvimento halteres', muscleGroup: 'Ombros', sets: 3, reps: '10', rest: '60s', executionMode: 'load', notes: 'Não arqueie a lombar.' },
        { id: 'ex-facepull', exerciseId: 'ex-facepull', name: 'Face Pull com Elástico', muscleGroup: 'Ombros', sets: 3, reps: '15', rest: '45s', executionMode: 'load', notes: 'Rotação externa ao final.' },
      ],
    },
    {
      name: 'Treino C • Costas e braços',
      exercises: [
        { id: 'ex-remada', exerciseId: 'ex-remada', name: 'Remada baixa', muscleGroup: 'Costas', sets: 4, reps: '10', rest: '75s', executionMode: 'load', notes: 'Mantenha o tronco estável.' },
        { id: 'ex-puxada', exerciseId: 'ex-puxada', name: 'Puxada frontal', muscleGroup: 'Costas', sets: 3, reps: '12', rest: '60s', executionMode: 'load', notes: 'Puxe em direção ao peito alto.' },
        { id: 'ex-rosca', exerciseId: 'ex-rosca', name: 'Rosca alternada', muscleGroup: 'Braços', sets: 3, reps: '12', rest: '45s', executionMode: 'load', notes: 'Sem balanço do tronco.' },
        { id: 'ex-triceps', exerciseId: 'ex-triceps', name: 'Tríceps na polia', muscleGroup: 'Braços', sets: 3, reps: '12', rest: '45s', executionMode: 'load', notes: 'Cotovelos fixos ao lado.' },
      ],
    },
  ];

  const users: Record<string, any> = {
    [DEMO_TRAINER_UID]: {
      uid: DEMO_TRAINER_UID,
      email: DEMO_TRAINER_EMAIL,
      name: 'Treinador Demo',
      role: 'trainer',
      createdAt: tsOffset(-120),
    },
    [DEMO_STUDENT_UID]: {
      uid: DEMO_STUDENT_UID,
      email: DEMO_STUDENT_EMAIL,
      name: 'Clara Vale',
      role: 'student',
      trainerId: DEMO_TRAINER_UID,
      status: 'Ativo',
      planName: 'Trimestral',
      planStartDate: isoDateOffset(-62),
      planEndDate: isoDateOffset(28),
      phone: '',
      lastActiveAt: tsOffset(0, 9, 15),
      authLinked: true,
      createdAt: tsOffset(-90),
    },
  };

  const extraStudents = [
    ['lucas-vidal', 'Lucas Vidal', 'Ativo', 'Semestral', -118, 62, -1],
    ['ana-luz', 'Ana Luz', 'Ativo', 'Mensal', -26, 4, -5],
    ['matheus-lira', 'Matheus Lira', 'Ativo', 'Trimestral', -38, 52, -7],
    ['bruna-maia', 'Bruna Maia', 'Ativo', 'Semestral', -161, 19, -2],
    ['hugo-pires', 'Hugo Pires', 'Ativo', 'Mensal', -7, 23, -1],
    ['helena-moraes', 'Helena Moraes', 'Ativo', 'Trimestral', -84, 6, -3],
    ['theo-sales', 'Theo Sales', 'Ativo', 'Semestral', -85, 95, 0],
    ['diana-prado', 'Diana Prado', 'Inativo', 'Mensal', -42, -12, -16],
    ['davi-sena', 'Davi Sena', 'Ativo', 'Trimestral', -45, 45, -2],
    ['julia-lima', 'Júlia Lima', 'Ativo', 'Semestral', -118, 62, -1],
    ['ravi-silva', 'Ravi Silva', 'Ativo', 'Mensal', -15, 15, -6],
  ] as const;

  for (const [slug, name, status, planName, startOff, endOff, lastOff] of extraStudents) {
    const uid = `demo-student-${slug}`;
    users[uid] = {
      uid,
      email: `${slug}@demo.academia.local`,
      name,
      role: 'student',
      trainerId: DEMO_TRAINER_UID,
      status,
      planName,
      planStartDate: isoDateOffset(startOff),
      planEndDate: isoDateOffset(endOff),
      phone: '',
      lastActiveAt: tsOffset(lastOff, 18, 30),
      authLinked: true,
      createdAt: tsOffset(startOff - 5),
    };
  }

  const exercisesList = [
    ['ex-agachamento', 'Agachamento livre', 'Pernas', 'Mantenha a barra apoiada e os pés firmes no chão. Desça com controle mantendo o tronco neutro.'],
    ['ex-legpress', 'Leg press 45°', 'Pernas', 'Controle a descida e mantenha o quadril apoiado no encosto durante todo o movimento.'],
    ['ex-elevacao', 'Elevação pélvica', 'Pernas', 'Faça uma pausa breve no topo do movimento contraindo glúteos e mantendo o core ativo.'],
    ['ex-extensora', 'Cadeira extensora', 'Pernas', 'Ajuste o encosto antes da primeira série e estenda os joelhos sem impulso.'],
    ['ex-supino', 'Supino reto', 'Peito', 'Apoie os pés no chão, estabilize os ombros e controle a descida até a linha do peito.'],
    ['ex-crucifixo', 'Crucifixo inclinado', 'Peito', 'Mantenha os cotovelos levemente flexionados e foque na abertura controlada.'],
    ['ex-remada', 'Remada baixa', 'Costas', 'Puxe a barra em direção ao abdômen aproximando as escápulas sem balançar o tronco.'],
    ['ex-puxada', 'Puxada frontal', 'Costas', 'Segure firme na barra e puxe em direção à parte alta do peito com ombros baixos.'],
    ['ex-desenv', 'Desenvolvimento halteres', 'Ombros', 'Suba os halteres alinhados aos ombros mantendo o abdômen contraído.'],
    ['ex-facepull', 'Face Pull com Elástico', 'Ombros', 'Puxe o elástico em direção à testa com rotação externa ao final do movimento.'],
    ['ex-rosca', 'Rosca alternada', 'Braços', 'Suba um braço de cada vez mantendo os cotovelos próximos ao corpo.'],
    ['ex-triceps', 'Tríceps na polia', 'Braços', 'Estenda completamente os cotovelos mantendo os braços fixos ao lado do tronco.'],
  ] as const;

  const exercises: Record<string, any> = {};
  for (const [id, name, muscleGroup, description] of exercisesList) {
    exercises[id] = {
      id,
      trainerId: DEMO_TRAINER_UID,
      name,
      muscleGroup,
      description,
      mediaUrl: '',
      createdAt: tsOffset(-90),
    };
  }

  const workout_templates: Record<string, any> = {
    'tpl-forca-hipertrofia': {
      id: 'tpl-forca-hipertrofia',
      trainerId: DEMO_TRAINER_UID,
      name: 'Força e hipertrofia',
      description: 'Três divisões com progressão de carga semanal.',
      trainingType: 'standard',
      workouts: workoutsABC,
      createdAt: tsOffset(-60),
    },
    'tpl-corpo-inteiro': {
      id: 'tpl-corpo-inteiro',
      trainerId: DEMO_TRAINER_UID,
      name: 'Corpo inteiro',
      description: 'Adaptação equilibrada para os primeiros treinos.',
      trainingType: 'standard',
      workouts: [workoutsABC[0]],
      createdAt: tsOffset(-50),
    },
    'tpl-forca-funcional': {
      id: 'tpl-forca-funcional',
      trainerId: DEMO_TRAINER_UID,
      name: 'Força funcional',
      description: 'Estabilidade, coordenação e controle dos movimentos.',
      trainingType: 'standard',
      workouts: [workoutsABC[0], workoutsABC[1]],
      createdAt: tsOffset(-45),
    },
    'tpl-resistencia': {
      id: 'tpl-resistencia',
      trainerId: DEMO_TRAINER_UID,
      name: 'Resistência muscular',
      description: 'Séries com intervalos curtos e ritmo contínuo.',
      trainingType: 'standard',
      workouts: workoutsABC,
      createdAt: tsOffset(-40),
    },
    'tpl-enfase-inferiores': {
      id: 'tpl-enfase-inferiores',
      trainerId: DEMO_TRAINER_UID,
      name: 'Ênfase em inferiores',
      description: 'Progressão direcionada para pernas e glúteos.',
      trainingType: 'standard',
      workouts: [workoutsABC[0]],
      createdAt: tsOffset(-30),
    },
    'tpl-retorno': {
      id: 'tpl-retorno',
      trainerId: DEMO_TRAINER_UID,
      name: 'Retorno ao treino',
      description: 'Rotina progressiva para retomar a frequência.',
      trainingType: 'standard',
      workouts: [workoutsABC[0], workoutsABC[1]],
      createdAt: tsOffset(-20),
    },
  };

  const student_workouts: Record<string, any> = {
    'sw-clara-01': {
      id: 'sw-clara-01',
      trainerId: DEMO_TRAINER_UID,
      studentId: DEMO_STUDENT_EMAIL,
      studentUid: DEMO_STUDENT_UID,
      ownerUid: DEMO_STUDENT_UID,
      studentName: 'Clara Vale',
      name: 'Força e hipertrofia',
      trainingType: 'standard',
      workouts: workoutsABC,
      isCurrent: true,
      active: true,
      version: 'v1',
      updatedAt: tsOffset(-14),
      createdAt: tsOffset(-30),
    },
    'sw-lucas-01': {
      id: 'sw-lucas-01',
      trainerId: DEMO_TRAINER_UID,
      studentId: 'lucas-vidal@demo.academia.local',
      studentUid: 'demo-student-lucas-vidal',
      ownerUid: 'demo-student-lucas-vidal',
      studentName: 'Lucas Vidal',
      name: 'Força e hipertrofia',
      trainingType: 'standard',
      workouts: workoutsABC,
      isCurrent: true,
      active: true,
      version: 'v1',
      updatedAt: tsOffset(-10),
      createdAt: tsOffset(-25),
    },
    'sw-ana-01': {
      id: 'sw-ana-01',
      trainerId: DEMO_TRAINER_UID,
      studentId: 'ana-luz@demo.academia.local',
      studentUid: 'demo-student-ana-luz',
      ownerUid: 'demo-student-ana-luz',
      studentName: 'Ana Luz',
      name: 'Força funcional',
      trainingType: 'standard',
      workouts: [workoutsABC[0], workoutsABC[1]],
      isCurrent: true,
      active: true,
      version: 'v1',
      updatedAt: tsOffset(-8),
      createdAt: tsOffset(-22),
    },
  };

  const workout_logs: Record<string, any> = {
    'log-1': {
      id: 'log-1',
      trainerId: DEMO_TRAINER_UID,
      studentId: DEMO_STUDENT_EMAIL,
      studentUid: DEMO_STUDENT_UID,
      ownerUid: DEMO_STUDENT_UID,
      studentName: 'Clara Vale',
      workoutId: 'sw-clara-01',
      workoutName: 'Força e hipertrofia',
      dayName: 'Treino A • Pernas',
      date: tsOffset(-1, 13, 3),
      completedExercises: workoutsABC[0].exercises.map((e) => ({ exerciseId: e.id, completedSets: e.sets, completed: true })),
      studentFeedback: 'Consegui aumentar a carga hoje!',
      moodEmoji: '🔥',
      rpeTotal: 8,
    },
    'log-2': {
      id: 'log-2',
      trainerId: DEMO_TRAINER_UID,
      studentId: 'lucas-vidal@demo.academia.local',
      studentUid: 'demo-student-lucas-vidal',
      ownerUid: 'demo-student-lucas-vidal',
      studentName: 'Lucas Vidal',
      workoutId: 'sw-lucas-01',
      workoutName: 'Força e hipertrofia',
      dayName: 'Treino B • Peito e ombros',
      date: tsOffset(-2, 7, 15),
      completedExercises: workoutsABC[1].exercises.map((e) => ({ exerciseId: e.id, completedSets: e.sets, completed: true })),
      studentFeedback: 'Boa sequência de exercícios.',
      moodEmoji: '💪',
      rpeTotal: 7,
    },
    'log-3': {
      id: 'log-3',
      trainerId: DEMO_TRAINER_UID,
      studentId: 'ana-luz@demo.academia.local',
      studentUid: 'demo-student-ana-luz',
      ownerUid: 'demo-student-ana-luz',
      studentName: 'Ana Luz',
      workoutId: 'sw-ana-01',
      workoutName: 'Força e hipertrofia',
      dayName: 'Treino C • Costas e braços',
      date: tsOffset(-5, 19, 10),
      completedExercises: workoutsABC[2].exercises.map((e) => ({ exerciseId: e.id, completedSets: e.sets, completed: true })),
      studentFeedback: 'Mantive o ritmo até o fim.',
      moodEmoji: '🔥',
      rpeTotal: 9,
    },
    'log-4': {
      id: 'log-4',
      trainerId: DEMO_TRAINER_UID,
      studentId: 'matheus-lira@demo.academia.local',
      studentUid: 'demo-student-matheus-lira',
      ownerUid: 'demo-student-matheus-lira',
      studentName: 'Matheus Lira',
      workoutId: 'sw-clara-01',
      workoutName: 'Força e hipertrofia',
      dayName: 'Treino A • Pernas',
      date: tsOffset(-7, 18, 45),
      completedExercises: workoutsABC[0].exercises.map((e) => ({ exerciseId: e.id, completedSets: e.sets, completed: true })),
      studentFeedback: 'Treino forte, descanso ajudou bastante.',
      moodEmoji: '😀',
      rpeTotal: 8,
    },
  };

  const loadEntries = [
    ['ll-1', 'ex-agachamento', 'Agachamento livre', 'Pernas', 62, 8, -1, 8],
    ['ll-2', 'ex-agachamento', 'Agachamento livre', 'Pernas', 56, 10, -8, 8],
    ['ll-3', 'ex-agachamento', 'Agachamento livre', 'Pernas', 52, 10, -15, 7],
    ['ll-4', 'ex-legpress', 'Leg press 45°', 'Pernas', 118, 10, -1, 8],
    ['ll-5', 'ex-legpress', 'Leg press 45°', 'Pernas', 112, 10, -8, 7],
    ['ll-6', 'ex-elevacao', 'Elevação pélvica', 'Pernas', 64, 12, -2, 8],
    ['ll-7', 'ex-supino', 'Supino reto', 'Peito', 44, 8, -3, 8],
    ['ll-8', 'ex-supino', 'Supino reto', 'Peito', 40, 10, -10, 7],
    ['ll-9', 'ex-remada', 'Remada baixa', 'Costas', 38, 10, -5, 7],
    ['ll-10', 'ex-puxada', 'Puxada frontal', 'Costas', 36, 12, -5, 7],
    ['ll-11', 'ex-desenv', 'Desenvolvimento halteres', 'Ombros', 14, 10, -3, 8],
    ['ll-12', 'ex-extensora', 'Cadeira extensora', 'Pernas', 45, 12, -1, 7],
  ] as const;

  const exercise_load_logs: Record<string, any> = {};
  for (const [id, exerciseId, exerciseName, muscleGroup, weight, reps, dayOff, rpe] of loadEntries) {
    const dt = tsOffset(dayOff, 12, 30);
    exercise_load_logs[id] = {
      id,
      sessionId: `demo-sess-${id}`,
      trainerId: DEMO_TRAINER_UID,
      studentId: DEMO_STUDENT_EMAIL,
      studentUid: DEMO_STUDENT_UID,
      ownerUid: DEMO_STUDENT_UID,
      workoutId: 'sw-clara-01',
      workoutName: 'Força e hipertrofia',
      dayName: muscleGroup === 'Peito' || muscleGroup === 'Ombros' ? 'Treino B • Peito e ombros' : muscleGroup === 'Costas' ? 'Treino C • Costas e braços' : 'Treino A • Pernas',
      exerciseId,
      exerciseName,
      muscleGroup,
      weight,
      maxWeight: weight,
      bestWeight: weight,
      bestSet: { weight, reps, setIndex: 0, mode: 'external_load' },
      reps,
      rpe,
      sets: [
        { setNumber: 1, weight, reps, completed: true, executionMode: 'load' },
        { setNumber: 2, weight, reps, completed: true, executionMode: 'load' },
        { setNumber: 3, weight, reps: Math.max(6, reps - 1), completed: true, executionMode: 'load' },
      ],
      executionMode: 'load',
      date: dt,
      startedAt: dt,
      completedAt: dt,
      createdAt: dt,
      updatedAt: dt,
      origin: 'student_workout',
    };
  }

  const evals = [
    ['eval-1', -40, 68.0, 22.8, 52.5, 'trainer'],
    ['eval-2', -30, 68.3, 22.4, 53.0, 'student'],
    ['eval-3', -20, 67.5, 21.9, 52.7, 'student'],
    ['eval-4', -10, 67.0, 21.5, 52.6, 'student'],
    ['eval-5', -1, 66.5, 21.0, 52.5, 'trainer'],
  ] as const;

  const physical_evaluations: Record<string, any> = {};
  for (const [id, dayOff, weight, bf, lean, createdBy] of evals) {
    physical_evaluations[id] = {
      id,
      trainerId: DEMO_TRAINER_UID,
      studentId: DEMO_STUDENT_EMAIL,
      studentUid: DEMO_STUDENT_UID,
      ownerUid: DEMO_STUDENT_UID,
      createdBy,
      weight,
      height: 168,
      bodyFatPercentage: bf,
      leanMassKg: lean,
      fatMassKg: Number((weight - lean).toFixed(1)),
      createdAt: tsOffset(dayOff, 9, 0),
    };
  }

  const academy_plans: Record<string, any> = {
    'plan-mensal': { id: 'plan-mensal', trainerId: DEMO_TRAINER_UID, name: 'Mensal', durationDays: 30, price: 0, active: true },
    'plan-trimestral': { id: 'plan-trimestral', trainerId: DEMO_TRAINER_UID, name: 'Trimestral', durationDays: 90, price: 0, active: true },
    'plan-semestral': { id: 'plan-semestral', trainerId: DEMO_TRAINER_UID, name: 'Semestral', durationDays: 180, price: 0, active: true },
  };

  const trainer_authorizations: Record<string, any> = {
    [DEMO_TRAINER_UID]: {
      active: true,
      role: 'trainer',
      updatedAt: tsOffset(-120),
    },
  };

  return {
    users,
    trainer_authorizations,
    exercises,
    workout_templates,
    student_workouts,
    workout_logs,
    exercise_load_logs,
    physical_evaluations,
    evolution_photos: {},
    academy_plans,
  };
}

function revive(val: any): any {
  if (Array.isArray(val)) return val.map(revive);
  if (val && typeof val === 'object') {
    if (val.__demoTimestamp === true && typeof val.seconds === 'number') {
      return new DemoTimestamp(val.seconds, val.nanoseconds || 0);
    }
    const out: Record<string, any> = {};
    for (const k of Object.keys(val)) out[k] = revive(val[k]);
    return out;
  }
  return val;
}

function cloneDeep<T>(obj: T): T {
  return revive(JSON.parse(JSON.stringify(obj)));
}

let memoryStore: DemoCollections | null = null;
let autoIdCounter = 1;
let channel: BroadcastChannel | null = null;
const changeListeners = new Set<() => void>();

function ensureChannel() {
  if (typeof window === 'undefined' || channel) return;
  try {
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (ev) => {
        if (ev.data?.type === 'SYNC') {
          memoryStore = null;
          loadStore();
          changeListeners.forEach((fn) => fn());
        } else if (ev.data?.type === 'RESET') {
          resetDemoStore(false);
        }
      };
    }
  } catch {
    channel = null;
  }
}

export function loadStore(): DemoCollections {
  if (memoryStore) return memoryStore;
  if (typeof window !== 'undefined') {
    ensureChannel();
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        memoryStore = revive(JSON.parse(raw));
        return memoryStore!;
      }
    } catch {
      // ignore storage errors in restricted contexts
    }
  }
  memoryStore = buildInitialSeed();
  persistStore(false);
  return memoryStore;
}

export function persistStore(broadcast = true) {
  if (!memoryStore || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memoryStore));
  } catch {
    // ignore storage errors
  }
  if (broadcast) {
    ensureChannel();
    try {
      channel?.postMessage({ type: 'SYNC', at: Date.now() });
    } catch {
      // ignore
    }
  }
}

export function resetDemoStore(broadcast = true) {
  memoryStore = buildInitialSeed();
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memoryStore));
      // Also clear student local async storage cache keys if present
      const rmKeys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && (k.startsWith('@') || k.includes('workout') || k.includes('catalog') || k.includes('legacy'))) {
          rmKeys.push(k);
        }
      }
      rmKeys.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // ignore
    }
    if (broadcast) {
      ensureChannel();
      try {
        channel?.postMessage({ type: 'RESET', at: Date.now() });
      } catch {
        // ignore
      }
    }
  }
  changeListeners.forEach((fn) => fn());
}

export function genDemoId(prefix = 'demo'): string {
  autoIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${autoIdCounter}`;
}

export function getCol(name: string): Record<string, any> {
  const s = loadStore();
  if (!s[name]) s[name] = {};
  return s[name];
}

export function cloneValue<T>(v: T): T {
  return cloneDeep(v);
}

// Listen to parent Showcase reset postMessage (same-origin only)
if (typeof window !== 'undefined') {
  ensureChannel();
  window.addEventListener('message', (ev) => {
    if (ev.origin !== window.location.origin) return;
    if (ev.data?.type === 'CERJO_DEMO_RESET') {
      resetDemoStore(false);
      window.location.reload();
    }
  });
}
