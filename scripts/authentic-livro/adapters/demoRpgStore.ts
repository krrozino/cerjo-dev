/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Build-time isolated in-memory RPG store for O Livro Vermelho demo.
 * - 100% fictional characters, campaign, battle map, initiative & dice log.
 * - ZERO production Firebase, ZERO RTDB server, ZERO Gemini AI API calls.
 * - Persisted per tab in sessionStorage ('cerjo_livro_demo_v1').
 */

export const STORAGE_KEY = 'cerjo_livro_demo_v1';
export const DEMO_USER_UID = 'demo-rpg-user';
export const DEMO_USER_EMAIL = 'aventureiro@demo.livro.local';
export const DEMO_USER_NAME = 'Mestre Demo';
export const DEMO_CAMPAIGN_ID = 'camp-valen';
export const DEMO_CAMPAIGN_2_ID = 'camp-ruinas';

export class DemoTimestamp {
  seconds: number;
  nanoseconds: number;
  constructor(seconds: number, nanoseconds = 0) {
    this.seconds = Math.floor(seconds);
    this.nanoseconds = Math.floor(nanoseconds);
  }
  toDate() { return new Date(this.seconds * 1000); }
  toMillis() { return this.seconds * 1000; }
  valueOf() { return this.toDate().toISOString(); }
  isEqual(other: DemoTimestamp) { return this.seconds === other?.seconds && this.nanoseconds === other?.nanoseconds; }
  toJSON() { return { __demoTs: true, seconds: this.seconds, nanoseconds: this.nanoseconds }; }
  static now() { return DemoTimestamp.fromMillis(Date.now()); }
  static fromDate(d: Date) { return DemoTimestamp.fromMillis(d.getTime()); }
  static fromMillis(ms: number) { return new DemoTimestamp(Math.floor(ms / 1000), 0); }
}

function buildSeed() {
  const now = Date.now();
  const baseAbilitiesLyra = { STR: 10, DEX: 18, CON: 14, INT: 13, WIS: 12, CHA: 15 };
  const baseAbilitiesBram = { STR: 18, DEX: 12, CON: 16, INT: 10, WIS: 12, CHA: 11 };
  const baseAbilitiesVesper = { STR: 8, DEX: 14, CON: 13, INT: 18, WIS: 14, CHA: 12 };

  const lyra = {
    id: 'sheet-lyra',
    userId: DEMO_USER_UID,
    campaignId: DEMO_CAMPAIGN_ID,
    name: 'Lyra Voss',
    system: 'dnd5e',
    raceName: 'Meio-Elfa',
    className: 'Ladina',
    subclassName: 'Ladrão',
    backgroundName: 'Charlatã',
    alignment: 'Caótica e Boa',
    level: 5,
    xp: 6500,
    maxHp: 38,
    currentHp: 38,
    temporaryHp: 0,
    armorClass: 16,
    speed: 9,
    initiative: 4,
    proficiencyBonus: 3,
    abilityScores: baseAbilitiesLyra,
    proficiencies: ['Furtividade', 'Acrobacia', 'Enganação', 'Percepção', 'Prestidigitação', 'Investigação'],
    expertises: ['Furtividade', 'Prestidigitação'],
    weaponProficiencies: 'Armas simples, bestas de mão, espadas longas, rapieiras, espadas curtas',
    armorProficiencies: 'Armaduras leves',
    backstory: 'Cresceu entre guildas costeiras de Valen, especialista em infiltração e enigmas antigos.',
    equipment: 'Roupas escuras de viajante, capa com capuz e bolsa de couro.',
    personalityTraits: 'Sempre observa duas rotas de saída antes de sentar à mesa.',
    ideals: 'Liberdade acima de coroas e cofres.',
    bonds: 'Deve um favor antigo à Guilda da Neblina de Valen.',
    flaws: 'Não resiste a um enigma ou fechadura bem protegida.',
    inventory: [
      { id: 'inv-1', name: 'Rapieira de Aço Negro', damage: '1d8', damageType: 'Perfurante', cost: '25 po', weight: 1, quantity: 1, equipped: true, type: 'weapon', rarity: 'Incomum', properties: ['Acuidade'], description: 'Lâmina fina equilibrada para ataques furtivos (+1).' },
      { id: 'inv-2', name: 'Armadura de Couro Batido', armorClass: '12 + DES', cost: '45 po', weight: 6.5, quantity: 1, equipped: true, type: 'Leve', description: 'Couro escurecido com rebites discretos.' },
      { id: 'inv-3', name: 'Adaga de Prata (×2)', damage: '1d4', damageType: 'Perfurante', cost: '4 po', weight: 1, quantity: 2, equipped: false, type: 'weapon', properties: ['Acuidade', 'Leve', 'Arremesso'] },
      { id: 'inv-4', name: 'Ferramentas de Ladrão', cost: '25 po', weight: 0.5, quantity: 1, equipped: false, description: 'Gazuas, espelho pequeno e tesoura cirúrgica.' },
      { id: 'inv-5', name: 'Poção de Cura', cost: '50 po', weight: 0.25, quantity: 2, equipped: false, rarity: 'Comum', description: 'Recupera 2d4 + 2 pontos de vida.' },
      { id: 'inv-6', name: 'Corda de Seda (15m)', cost: '10 po', weight: 2.5, quantity: 1, equipped: false, description: 'Leve e resistente para escaladas.' },
    ],
    attacksAndSpellcasting: [
      { id: 'atk-1', name: 'Rapieira +1', toHit: '+8', damage: '1d8+5 perfurante', description: 'Adicione +3d6 de Ataque Furtivo quando tiver vantagem.' },
      { id: 'atk-2', name: 'Arco Curto', toHit: '+7', damage: '1d6+4 perfurante', description: 'Alcance 24/96 m.' },
    ],
    featuresAndTraits: 'Ataque Furtivo (3d6): causa dano extra com vantagem ou aliado adjacente.\nAção Ardilosa: Disparada, Desengajar ou Esconder-se como ação bônus.\nEsquiva Sobrenatural: reduz à metade o dano de um ataque visível (reação).',
    spells: '',
    preparedSpells: [],
    currency: { pc: 20, pp: 45, po: 138, pl: 2, dm: 0 },
    hitDice: '5d8',
    deathSaves: { successes: 0, failures: 0 },
    conditions: [],
    exhaustion: 0,
    updatedAt: now,
    createdAt: now - 86400_000 * 14,
  };

  const bram = {
    id: 'sheet-bram',
    userId: DEMO_USER_UID,
    campaignId: DEMO_CAMPAIGN_ID,
    name: 'Bram Ferro',
    system: 'dnd5e',
    raceName: 'Anão da Montanha',
    className: 'Guerreiro',
    subclassName: 'Mestre de Batalha',
    backgroundName: 'Soldado',
    alignment: 'Leal e Bom',
    level: 5,
    xp: 6500,
    maxHp: 49,
    currentHp: 44,
    temporaryHp: 0,
    armorClass: 18,
    speed: 7.5,
    initiative: 1,
    proficiencyBonus: 3,
    abilityScores: baseAbilitiesBram,
    proficiencies: ['Atletismo', 'Intimidação', 'Percepção', 'Sobrevivência'],
    backstory: 'Veterano da guarda de pedra das montanhas do norte.',
    equipment: 'Insígnia da guarda e mochila de campanha.',
    personalityTraits: 'Direto e protetor com seus aliados.',
    ideals: 'Honra acima do ouro.',
    bonds: 'Juramento de proteger Valen.',
    flaws: 'Teimoso diante de estratégias arriscadas.',
    inventory: [
      { id: 'b-1', name: 'Machado de Guerra', damage: '1d8', damageType: 'Cortante', cost: '10 po', weight: 2, quantity: 1, equipped: true, type: 'weapon', properties: ['Versátil'] },
      { id: 'b-2', name: 'Cota de Malha + Escudo', armorClass: '16 (+2 escudo)', cost: '85 po', weight: 28, quantity: 1, equipped: true, type: 'Pesada' },
      { id: 'b-3', name: 'Rações de Viagem', cost: '2 po', weight: 4, quantity: 4, equipped: false },
    ],
    attacksAndSpellcasting: [
      { id: 'batk-1', name: 'Machado de Guerra', toHit: '+7', damage: '1d8+4 cortante', description: 'Dois ataques por ação (Ataque Extra).' },
    ],
    featuresAndTraits: 'Ataque Extra: ataca duas vezes na ação Atacar.\nRetomar o Fôlego: recupera 1d10+5 PV como ação bônus.',
    spells: '',
    preparedSpells: [],
    currency: { pc: 0, pp: 18, po: 92, pl: 0, dm: 0 },
    hitDice: '5d10',
    deathSaves: { successes: 0, failures: 0 },
    conditions: [],
    exhaustion: 0,
    updatedAt: now - 3600_000,
    createdAt: now - 86400_000 * 14,
  };

  const vesper = {
    id: 'sheet-vesper',
    userId: DEMO_USER_UID,
    campaignId: DEMO_CAMPAIGN_ID,
    name: 'Vesper de Éter',
    system: 'dnd5e',
    raceName: 'Alto Elfo',
    className: 'Mago',
    subclassName: 'Evocação',
    backgroundName: 'Sábio',
    alignment: 'Neutro e Bom',
    level: 5,
    xp: 6500,
    maxHp: 28,
    currentHp: 28,
    temporaryHp: 0,
    armorClass: 15,
    speed: 9,
    initiative: 2,
    proficiencyBonus: 3,
    abilityScores: baseAbilitiesVesper,
    proficiencies: ['Arcanismo', 'História', 'Investigação', 'Percepção'],
    backstory: 'Estudioso das chamas antigas e dos selos de obsidiana.',
    equipment: 'Grimório, túnica arcana e bolsa de componentes.',
    personalityTraits: 'Anota fenômenos mágicos mesmo no meio de perigo.',
    ideals: 'Conhecimento deve iluminar, não oprimir.',
    bonds: 'Busca os fragmentos do Codex de Éter.',
    flaws: 'Curiosidade perigosa por relíquias instáveis.',
    inventory: [
      { id: 'v-1', name: 'Grimório Encadernado em Carmesim', cost: '50 po', weight: 1.5, quantity: 1, equipped: true },
      { id: 'v-2', name: 'Cajado Arcano', cost: '5 po', weight: 2, quantity: 1, equipped: true, type: 'weapon', damage: '1d6', damageType: 'Contundente' },
    ],
    attacksAndSpellcasting: [
      { id: 'vatk-1', name: 'Raio de Fogo', toHit: '+7', damage: '2d10 fogo', description: 'Truque de Evocação.' },
      { id: 'vatk-2', name: 'Bola de Fogo', toHit: 'CD 15', damage: '8d6 fogo', description: 'Espaço de 3º círculo (raio 6 m).' },
    ],
    featuresAndTraits: 'Esculpir Magias: protege aliados dentro da área de magias de evocação.',
    spellcastingAbility: 'INT',
    spellSaveDC: 15,
    spellAttackBonus: 7,
    spells: 'Raio de Fogo\nEscudo Arcano\nBola de Fogo',
    preparedSpells: ['Raio de Fogo', 'Escudo Arcano', 'Bola de Fogo'],
    currency: { pc: 0, pp: 10, po: 64, pl: 0, dm: 0 },
    hitDice: '5d6',
    deathSaves: { successes: 0, failures: 0 },
    conditions: [],
    exhaustion: 0,
    updatedAt: now - 7200_000,
    createdAt: now - 86400_000 * 14,
  };

  const battleMap = {
    id: 'map-santuario',
    name: 'Salão de Obsidiana (Demo)',
    width: 12,
    height: 9,
    gridSize: 60,
    tokens: [
      { id: 'tok-lyra', name: 'Lyra Voss', x: 2, y: 4, size: 1, color: '#a855f7', hp: 38, maxHp: 38, isPlayer: true, characterId: 'sheet-lyra', initiative: 21 },
      { id: 'tok-bram', name: 'Bram Ferro', x: 4, y: 4, size: 1, color: '#d97706', hp: 44, maxHp: 49, isPlayer: true, characterId: 'sheet-bram', initiative: 16 },
      { id: 'tok-vesper', name: 'Vesper', x: 1, y: 6, size: 1, color: '#3b82f6', hp: 28, maxHp: 28, isPlayer: true, characterId: 'sheet-vesper', initiative: 14 },
      { id: 'tok-guardiao', name: 'Guardião de Obsidiana', x: 8, y: 4, size: 2, color: '#dc2626', hp: 92, maxHp: 110, isPlayer: false, initiative: 12 },
    ],
    terrain: {
      '5,2': { type: 'difficult', color: '#44403c' },
      '6,6': { type: 'water', color: '#1e3a5f' },
    },
    walls: [
      { id: 'w-1', x1: 6, y1: 1, x2: 6, y2: 3 },
      { id: 'w-2', x1: 6, y1: 6, x2: 6, y2: 8 },
    ],
  };

  const initialRollLog = [
    { id: 'roll-1', characterName: 'Lyra Voss', userName: 'Lyra Voss', userId: DEMO_USER_UID, formula: '1d20+8', result: 22, details: '[14] + 8 (Rapieira +1)', label: 'Ataque com Rapieira', timestamp: now - 300_000 },
    { id: 'roll-2', characterName: 'Bram Ferro', userName: 'Bram Ferro', userId: DEMO_USER_UID, formula: '1d20+1', result: 16, details: '[15] + 1', label: 'Iniciativa', timestamp: now - 600_000 },
    { id: 'roll-3', characterName: 'Vesper de Éter', userName: 'Vesper de Éter', userId: DEMO_USER_UID, formula: '8d6', result: 29, details: '[4,5,2,6,3,4,2,3]', label: 'Bola de Fogo', timestamp: now - 900_000 },
  ];

  const combatants = [
    { id: 'tok-lyra', name: 'Lyra Voss', initiative: 21, currentHp: 38, maxHp: 38, ac: 16, isPlayer: true, characterId: 'sheet-lyra' },
    { id: 'tok-bram', name: 'Bram Ferro', initiative: 16, currentHp: 44, maxHp: 49, ac: 18, isPlayer: true, characterId: 'sheet-bram' },
    { id: 'tok-vesper', name: 'Vesper de Éter', initiative: 14, currentHp: 28, maxHp: 28, ac: 15, isPlayer: true, characterId: 'sheet-vesper' },
    { id: 'tok-guardiao', name: 'Guardião de Obsidiana', initiative: 12, currentHp: 92, maxHp: 110, ac: 17, isPlayer: false },
  ];

  return {
    firestore: {
      users: {
        [DEMO_USER_UID]: {
          id: DEMO_USER_UID,
          uid: DEMO_USER_UID,
          email: DEMO_USER_EMAIL,
          displayName: DEMO_USER_NAME,
          role: 'user',
          isAdmin: false,
          isSuperAdmin: false,
          isModerator: false,
          updatedAt: now,
        },
      },
      publicProfiles: {
        [DEMO_USER_UID]: { uid: DEMO_USER_UID, displayName: DEMO_USER_NAME, updatedAt: now },
      },
      globals: {
        metadata: { lastUpdated: 1 },
        supporters: { list: [] },
        systemConfig: { supportGoal: 100 },
      },
      campaigns: {
        [DEMO_CAMPAIGN_ID]: {
          id: DEMO_CAMPAIGN_ID,
          name: 'Crônicas de Valen (Demo)',
          description: 'Mesa demonstrativa com 3 heróis fictícios, mapa tático e encontro ativo no Salão de Obsidiana.',
          masterId: DEMO_USER_UID,
          masterName: DEMO_USER_NAME,
          playerIds: [DEMO_USER_UID],
          joinCode: 'DEMO01',
          systemId: 'dnd5e',
          createdAt: now - 86400_000 * 14,
          isCombatActive: true,
          currentTurnIndex: 0,
          roundCount: 2,
          combatants,
          rollLog: initialRollLog,
          changelog: [],
          battleMaps: [battleMap],
          activeBattleMapId: battleMap.id,
          explorationMaps: [{ id: 'exp-valen', name: 'Região de Valen', width: 1200, height: 800, tokens: [], drawings: [] }],
          activeExplorationMapId: 'exp-valen',
        },
        [DEMO_CAMPAIGN_2_ID]: {
          id: DEMO_CAMPAIGN_2_ID,
          name: 'Ruínas de Cinza (One-Shot Demo)',
          description: 'Aventura curta demonstrativa para exploração de masmorras e combate tático.',
          masterId: DEMO_USER_UID,
          masterName: DEMO_USER_NAME,
          playerIds: [DEMO_USER_UID],
          joinCode: 'DEMO02',
          systemId: 'dnd5e',
          createdAt: now - 86400_000 * 5,
          isCombatActive: false,
          currentTurnIndex: 0,
          roundCount: 1,
          combatants: [],
          rollLog: [],
          changelog: [],
          battleMaps: [battleMap],
          activeBattleMapId: battleMap.id,
          explorationMaps: [],
          activeExplorationMapId: null,
        },
      },
      characterSheets: {
        'sheet-lyra': lyra,
        'sheet-bram': bram,
        'sheet-vesper': vesper,
      },
      races: {
        'r-meio-elfo': { id: 'r-meio-elfo', name: 'Meio-Elfa', speed: 9, abilityScoreBonuses: { CHA: 2, DEX: 1 }, languages: ['Comum', 'Élfico'], traits: [{ name: 'Visão no Escuro', description: 'Enxerga 18 m na penumbra.' }] },
        'r-anao': { id: 'r-anao', name: 'Anão da Montanha', speed: 7.5, abilityScoreBonuses: { CON: 2, STR: 2 }, languages: ['Comum', 'Anão'], traits: [{ name: 'Resiliência Anã', description: 'Vantagem contra veneno.' }] },
        'r-elfo': { id: 'r-elfo', name: 'Alto Elfo', speed: 9, abilityScoreBonuses: { DEX: 2, INT: 1 }, languages: ['Comum', 'Élfico'], traits: [{ name: 'Ancestralidade Feérica', description: 'Vantagem contra encantamento.' }] },
      },
      classes: {
        'c-ladino': { id: 'c-ladino', name: 'Ladina', hitDie: 8, primaryAbility: ['DEX'], savingThrows: ['DEX', 'INT'], proficiencies: { armor: ['Leve'], weapons: ['Simples', 'Rapieira'] }, skillChoices: ['Furtividade', 'Acrobacia', 'Enganação', 'Percepção'], skillChoiceCount: 4, subclassLevel: 3, subclasses: [{ name: 'Ladrão', featuresByLevel: {} }], featuresByLevel: {} },
        'c-guerreiro': { id: 'c-guerreiro', name: 'Guerreiro', hitDie: 10, primaryAbility: ['STR'], savingThrows: ['STR', 'CON'], proficiencies: { armor: ['Todas'], weapons: ['Todas'] }, skillChoices: ['Atletismo', 'Intimidação'], skillChoiceCount: 2, subclassLevel: 3, subclasses: [{ name: 'Mestre de Batalha', featuresByLevel: {} }], featuresByLevel: {} },
        'c-mago': { id: 'c-mago', name: 'Mago', hitDie: 6, primaryAbility: ['INT'], savingThrows: ['INT', 'WIS'], proficiencies: { armor: [], weapons: ['Adaga', 'Cajado'] }, skillChoices: ['Arcanismo', 'História'], skillChoiceCount: 2, subclassLevel: 2, subclasses: [{ name: 'Evocação', featuresByLevel: {} }], featuresByLevel: {}, isSpellcaster: true, spellcastingAbility: 'INT' },
      },
      backgrounds: {
        'bg-charlata': { id: 'bg-charlata', name: 'Charlatã', skillProficiencies: ['Enganação', 'Prestidigitação'], toolProficiencies: ['Kit de Disfarce'], languages: 0, equipment: 'Roupas finas', feature: { name: 'Identidade Falsa', description: 'Mantém documentos e contatos discretos.' } },
        'bg-soldado': { id: 'bg-soldado', name: 'Soldado', skillProficiencies: ['Atletismo', 'Intimidação'], toolProficiencies: ['Baralho'], languages: 0, equipment: 'Insígnia', feature: { name: 'Patente Militar', description: 'Reconhecimento entre sentinelas.' } },
        'bg-sabio': { id: 'bg-sabio', name: 'Sábio', skillProficiencies: ['Arcanismo', 'História'], toolProficiencies: [], languages: 2, equipment: 'Pena e tinta', feature: { name: 'Pesquisador', description: 'Sabe onde encontrar informações raras.' } },
      },
      spells: {
        'sp-firebolt': { id: 'sp-firebolt', name: 'Raio de Fogo', level: 0, school: 'Evocação', castingTime: '1 ação', range: '36 m', components: 'V, S', duration: 'Instantânea', description: 'Dardo flamejante que causa 2d10 de dano de fogo.', classes: ['Mago'] },
        'sp-shield': { id: 'sp-shield', name: 'Escudo Arcano', level: 1, school: 'Abjuração', castingTime: '1 reação', range: 'Pessoal', components: 'V, S', duration: '1 rodada', description: '+5 na CA até o início do próximo turno.', classes: ['Mago'] },
        'sp-fireball': { id: 'sp-fireball', name: 'Bola de Fogo', level: 3, school: 'Evocação', castingTime: '1 ação', range: '45 m', components: 'V, S, M', duration: 'Instantânea', description: 'Explosão de 8d6 de dano de fogo em esfera de 6 m.', classes: ['Mago'] },
      },
      weapons: {
        'w-rapieira': { id: 'w-rapieira', name: 'Rapieira', damage: '1d8', damageType: 'Perfurante', cost: '25 po', weight: 1, properties: ['Acuidade'] },
        'w-machado': { id: 'w-machado', name: 'Machado de Guerra', damage: '1d8', damageType: 'Cortante', cost: '10 po', weight: 2, properties: ['Versátil'] },
      },
      armors: {
        'a-couro': { id: 'a-couro', name: 'Armadura de Couro Batido', armorClass: '12 + DES', strengthRequirement: null, stealthDisadvantage: false, type: 'Leve', cost: '45 po', weight: 6.5 },
        'a-malha': { id: 'a-malha', name: 'Cota de Malha', armorClass: '16', strengthRequirement: 13, stealthDisadvantage: true, type: 'Pesada', cost: '75 po', weight: 27.5 },
      },
      items: {
        'it-pocao': { id: 'it-pocao', name: 'Poção de Cura', cost: '50 po', weight: 0.25, rarity: 'Comum', description: 'Recupera 2d4 + 2 pontos de vida.' },
      },
      monsters: {
        'm-guardiao': { id: 'm-guardiao', name: 'Guardião de Obsidiana', size: 'Grande', type: 'Constructo', alignment: 'Neutro', armorClass: '17', hitPoints: '110', speed: '9 m', abilityScores: { STR: 20, DEX: 10, CON: 18, INT: 6, WIS: 10, CHA: 6 }, challenge: '5' },
      },
      techniques: {},
      feats: {},
      dlcs: {},
      standaloneSubclasses: {},
    },
    rtdb: {
      campaigns: {
        [DEMO_CAMPAIGN_ID]: {
          isCombatActive: true,
          currentTurnIndex: 0,
          roundCount: 2,
          combatants,
          rollLog: Object.fromEntries(initialRollLog.map((r) => [r.id, r])),
          changelog: {},
          liveCharacters: {
            'sheet-lyra': { currentHp: 38, temporaryHp: 0, initiative: 21, conditions: [], exhaustion: 0 },
            'sheet-bram': { currentHp: 44, temporaryHp: 0, initiative: 16, conditions: [], exhaustion: 0 },
            'sheet-vesper': { currentHp: 28, temporaryHp: 0, initiative: 14, conditions: [], exhaustion: 0 },
          },
        },
      },
      presence: {
        [DEMO_USER_UID]: { online: true, lastChanged: now, displayName: DEMO_USER_NAME },
      },
    },
  };
}

let mem: any = null;
const fsListeners = new Set<(col?: string) => void>();
const rtdbListeners = new Set<(path?: string) => void>();
let seq = 1;

function revive(v: any): any {
  if (Array.isArray(v)) return v.map(revive);
  if (v && typeof v === 'object') {
    if (v.__demoTs === true) return new DemoTimestamp(v.seconds, v.nanoseconds || 0);
    const out: Record<string, any> = {};
    for (const k of Object.keys(v)) out[k] = revive(v[k]);
    return out;
  }
  return v;
}

export function cloneVal<T>(v: T): T {
  return revive(JSON.parse(JSON.stringify(v === undefined ? null : v)));
}

export function loadRpgStore(): any {
  if (mem) return mem;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) { mem = revive(JSON.parse(raw)); return mem; }
    } catch {}
  }
  mem = buildSeed();
  persistRpgStore();
  return mem;
}

export function persistRpgStore() {
  if (!mem || typeof window === 'undefined') return;
  try { window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(mem)); } catch {}
}

export function notifyFs(col?: string) {
  persistRpgStore();
  fsListeners.forEach((fn) => { try { fn(col); } catch {} });
}

export function notifyRtdb(p?: string) {
  persistRpgStore();
  rtdbListeners.forEach((fn) => { try { fn(p); } catch {} });
}

export function subscribeFs(fn: (col?: string) => void) {
  fsListeners.add(fn);
  return () => { fsListeners.delete(fn); };
}

export function subscribeRtdb(fn: (path?: string) => void) {
  rtdbListeners.add(fn);
  return () => { rtdbListeners.delete(fn); };
}

export function genId(prefix = 'id') {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

export function getFsCol(name: string): Record<string, any> {
  const s = loadRpgStore();
  if (!s.firestore[name]) s.firestore[name] = {};
  return s.firestore[name];
}

export function getRtdbAt(pathStr: string): any {
  const s = loadRpgStore();
  const clean = (pathStr || '').replace(/^\/+|\/+$/g, '');
  if (!clean) return s.rtdb;
  return clean.split('/').reduce((acc, k) => (acc == null ? undefined : acc[k]), s.rtdb);
}

export function setRtdbAt(pathStr: string, val: any) {
  const s = loadRpgStore();
  const parts = (pathStr || '').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (!parts.length) { s.rtdb = val; notifyRtdb(''); return; }
  let cur = s.rtdb;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  if (val === null || val === undefined) delete cur[parts[parts.length - 1]];
  else cur[parts[parts.length - 1]] = cloneVal(val);
  notifyRtdb(parts.join('/'));
}

export function resetRpgStore() {
  mem = buildSeed();
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(mem));
      const rm: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && (k.startsWith('dnd_app_') || k.startsWith('siterpg_'))) rm.push(k);
      }
      rm.forEach((k) => window.localStorage.removeItem(k));
    } catch {}
  }
  notifyFs();
  notifyRtdb('');
}

if (typeof window !== 'undefined') {
  window.addEventListener('message', (ev) => {
    if (ev.origin !== window.location.origin) return;
    if (ev.data?.type === 'CERJO_DEMO_RESET') {
      resetRpgStore();
      window.location.reload();
    }
  });
}
