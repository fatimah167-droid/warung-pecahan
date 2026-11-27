import {
  ArcStep,
  DifficultyLevel,
  ErrandQuestion,
  LevelConfig,
  Obstacle,
  ShoppingItem,
} from '../types/game';

export const ASSET_PATHS = {
  kampungBackdrop: '/src/assets/images/kampung_street_backdrop_1795767303416.jpg',
  emakPortrait: '/src/assets/images/char_emak_1795767303418.jpg',
  budiPortrait: '/src/assets/images/char_budi_1795767304437.jpg',
  sariPortrait: '/src/assets/images/char_sari_1795767304847.jpg',
  warungIllustration: '/src/assets/images/warung_bu_siti_1795767306245.jpg',
} as const;

export const SHOPPING_CATALOG: ShoppingItem[] = [
  { id: 'tempe', name: 'Tempe Papan', qty: '2 papan', price: 4000 },
  { id: 'telur', name: 'Telur Ayam', qty: '4 butir', price: 8000 },
  { id: 'kecap', name: 'Kecap Manis', qty: '1 botol kecil', price: 6000 },
  { id: 'bayam', name: 'Bayam Segar', qty: '2 ikat', price: 5000 },
  { id: 'kerupuk', name: 'Kerupuk Putih', qty: '3 bungkus', price: 3000 },
  { id: 'gula', name: 'Gula Pasir', qty: '1/2 kg', price: 9000 },
  { id: 'cabai', name: 'Cabai Rawit', qty: '1 ons', price: 7000 },
  { id: 'minyak', name: 'Minyak Goreng', qty: '1 liter', price: 15000 },
  { id: 'bawang', name: 'Bawang Merah', qty: '1 bungkus', price: 5000 },
  { id: 'garam', name: 'Garam Dapur', qty: '1 bungkus', price: 2000 },
];

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    level: 1,
    title: 'Gampang',
    subtitle: 'Langkah Dasar',
    minRange: -6,
    maxRange: 6,
    itemCount: 1,
    totalSuruhan: 10,
    hasFriendObstacle: false,
    hasDogObstacle: false,
    dogPushSteps: 0,
    description: 'Penjumlahan dan pengurangan bilangan bulat sederhana di sekitar titik 0 tanpa rintangan jalan.',
  },
  {
    level: 2,
    title: 'Santai',
    subtitle: 'Arah Kiri & Kanan',
    minRange: -10,
    maxRange: 10,
    itemCount: 2,
    totalSuruhan: 10,
    hasFriendObstacle: true,
    hasDogObstacle: false,
    dogPushSteps: 0,
    description: 'Operasi bilangan negatif dan positif sampai ±10. Waspadai teman yang mengajak main di jalan.',
  },
  {
    level: 3,
    title: 'Lumayan',
    subtitle: 'Waspada Anjing Galak',
    minRange: -12,
    maxRange: 12,
    itemCount: 3,
    totalSuruhan: 10,
    hasFriendObstacle: true,
    hasDogObstacle: true,
    dogPushSteps: -2,
    description: 'Pengurangan bilangan negatif serta soal cerita. Lompati anjing galak agar tidak terdorong mundur -2 langkah.',
  },
  {
    level: 4,
    title: 'Susah',
    subtitle: 'Operasi Dua Langkah',
    minRange: -15,
    maxRange: 15,
    itemCount: 4,
    totalSuruhan: 10,
    hasFriendObstacle: true,
    hasDogObstacle: true,
    dogPushSteps: -2,
    description: 'Operasi beruntun dua tahap dan soal suhu atau catatan uang warung sampai ±15.',
  },
  {
    level: 5,
    title: 'Emak Mode',
    subtitle: 'Tantangan Penuh',
    minRange: -20,
    maxRange: 20,
    itemCount: 5,
    totalSuruhan: 10,
    hasFriendObstacle: true,
    hasDogObstacle: true,
    dogPushSteps: -3,
    description: 'Hafalkan 5 belanjaan Emak sekaligus taklukkan operasi campuran, tanda ganda, dan perkalian bilangan bulat hingga ±20.',
  },
];

export function formatSigned(n: number): string {
  if (n > 0) return `+${n}`;
  if (n < 0) return `−${Math.abs(n)}`;
  return '0';
}

export function formatParen(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickShoppingList(count: number): ShoppingItem[] {
  const pool = [...SHOPPING_CATALOG];
  const selected: ShoppingItem[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    selected.push(pool.splice(idx, 1)[0]);
  }
  return selected;
}

function buildObstacles(
  levelCfg: LevelConfig,
  startPos: number,
  targetPos: number,
  suruhanIdx: number
): { obstacles: Obstacle[]; bonusCoinPos: number | null } {
  const obstacles: Obstacle[] = [];
  const forbidden = new Set<number>([startPos, targetPos, 0]);

  const betweenMin = Math.min(startPos, targetPos);
  const betweenMax = Math.max(startPos, targetPos);
  const candidates: number[] = [];

  for (let p = levelCfg.minRange + 1; p <= levelCfg.maxRange - 1; p++) {
    if (!forbidden.has(p)) {
      candidates.push(p);
    }
  }

  // Prefer placing obstacles near the travel corridor so jumping feels meaningful
  const corridorCandidates = candidates.filter((p) => p > betweenMin && p < betweenMax);

  if (levelCfg.hasDogObstacle && corridorCandidates.length > 0) {
    const dogPos = pickRandom(corridorCandidates);
    // Ensure pushing back won't exceed minRange
    if (dogPos + levelCfg.dogPushSteps >= levelCfg.minRange) {
      obstacles.push({
        id: `dog-${suruhanIdx}`,
        position: dogPos,
        type: 'dog',
        label: `Anjing Galak (${levelCfg.dogPushSteps})`,
        effectSteps: levelCfg.dogPushSteps,
        delayMs: 750,
      });
      forbidden.add(dogPos);
    }
  }

  if (levelCfg.hasFriendObstacle) {
    const friendPool = (corridorCandidates.length > 1 ? corridorCandidates : candidates).filter(
      (p) => !forbidden.has(p)
    );
    if (friendPool.length > 0) {
      const friendPos = pickRandom(friendPool);
      obstacles.push({
        id: `friend-${suruhanIdx}`,
        position: friendPos,
        type: 'friend',
        label: 'Teman Ajak Main',
        effectSteps: 0,
        delayMs: 1400,
      });
      forbidden.add(friendPos);
    }
  }

  const coinPool = candidates.filter((p) => !forbidden.has(p));
  const bonusCoinPos = coinPool.length > 0 && suruhanIdx % 2 === 1 ? pickRandom(coinPool) : null;

  return { obstacles, bonusCoinPos };
}

export function generateLevelErrands(
  level: DifficultyLevel,
  shoppingList: ShoppingItem[]
): ErrandQuestion[] {
  const cfg = LEVEL_CONFIGS.find((l) => l.level === level) || LEVEL_CONFIGS[0];
  const errands: ErrandQuestion[] = [];

  for (let i = 1; i <= cfg.totalSuruhan; i++) {
    const item = shoppingList[(i - 1) % shoppingList.length] || SHOPPING_CATALOG[0];
    let q: Omit<ErrandQuestion, 'obstacles' | 'bonusCoinPos' | 'shoppingItem'>;

    if (level === 1) {
      q = createLevel1Question(i, cfg, item);
    } else if (level === 2) {
      q = createLevel2Question(i, cfg, item);
    } else if (level === 3) {
      q = createLevel3Question(i, cfg, item);
    } else if (level === 4) {
      q = createLevel4Question(i, cfg, item);
    } else {
      q = createLevel5Question(i, cfg, item);
    }

    const { obstacles, bonusCoinPos } = buildObstacles(cfg, q.startPos, q.targetPos, i);

    errands.push({
      ...q,
      obstacles,
      bonusCoinPos,
      shoppingItem: item,
    });
  }

  return errands;
}

function createLevel1Question(
  idx: number,
  cfg: LevelConfig,
  item: ShoppingItem
): Omit<ErrandQuestion, 'obstacles' | 'bonusCoinPos' | 'shoppingItem'> {
  const isAdd = idx % 2 === 1;
  if (isAdd) {
    const a = randInt(-4, 3);
    const b = randInt(1, Math.min(5, cfg.maxRange - a));
    const target = a + b;
    const steps: ArcStep[] = [
      ...(a !== 0 ? [{ from: 0, to: a, delta: a, label: `Mulai di ${formatSigned(a)}` }] : []),
      { from: a, to: target, delta: b, label: `Maju ${b} langkah` },
    ];
    return {
      id: `l1-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'penjumlahan',
      emakPrompt: `Nak, tolong beli ${item.qty} ${item.name}! Kamu mulai dari titik ${a}, lalu maju ${b} langkah ke arah warung.`,
      expression: `${formatParen(a)} + ${b}`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps,
      explanation: `Dari titik awal ${a}, tanda +${b} artinya melangkah ${b} satuan ke kanan, sehingga berhenti di ${formatSigned(target)}.`,
    };
  } else {
    const a = randInt(-1, 5);
    const b = randInt(1, Math.min(5, a - cfg.minRange));
    const target = a - b;
    const steps: ArcStep[] = [
      ...(a !== 0 ? [{ from: 0, to: a, delta: a, label: `Mulai di ${formatSigned(a)}` }] : []),
      { from: a, to: target, delta: -b, label: `Mundur ${b} langkah` },
    ];
    return {
      id: `l1-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'pengurangan',
      emakPrompt: `Dompetmu ketinggalan! Dari titik ${a}, mundur ${b} langkah ke kiri untuk ambil ${item.name} dulu.`,
      expression: `${formatParen(a)} - ${b}`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps,
      explanation: `Dari titik ${a}, tanda −${b} artinya mundur ${b} satuan ke kiri, sehingga berhenti di ${formatSigned(target)}.`,
    };
  }
}

function createLevel2Question(
  idx: number,
  cfg: LevelConfig,
  item: ShoppingItem
): Omit<ErrandQuestion, 'obstacles' | 'bonusCoinPos' | 'shoppingItem'> {
  const variant = idx % 3;
  if (variant === 0) {
    // Adding negative number: a + (-b)
    const a = randInt(-2, 8);
    const b = randInt(2, Math.min(7, a - cfg.minRange));
    const target = a - b;
    return {
      id: `l2-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'penjumlahan',
      emakPrompt: `Posisi kamu di ${a}. Ternyata jalan arah warung macet sehingga bergeser ${-b} langkah sambil bawa ${item.name}.`,
      expression: `${formatParen(a)} + (${-b})`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: a, to: target, delta: -b, label: `Tambah (${-b}) -> kiri ${b}` }],
      explanation: `Menambah bilangan negatif (${-b}) sama dengan bergerak ke kiri ${b} langkah. Dari ${a} ke kiri ${b} langkah menjadi ${formatSigned(target)}.`,
    };
  } else if (variant === 1) {
    // Negative start + positive move
    const a = randInt(-9, -2);
    const b = randInt(3, Math.min(12, cfg.maxRange - a));
    const target = a + b;
    return {
      id: `l2-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'penjumlahan',
      emakPrompt: `Kamu sedang main di pos ronda (${a}). Emak memanggil suruh beli ${item.name}: maju +${b} langkah!`,
      expression: `${formatParen(a)} + ${b}`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: a, to: target, delta: b, label: `+${b} ke kanan` }],
      explanation: `Mulai dari ${a}, maju ${b} langkah ke kanan melewati 0 dan tiba di titik ${formatSigned(target)}.`,
    };
  } else {
    const a = randInt(-3, 4);
    const b = randInt(2, Math.min(7, a - cfg.minRange));
    const target = a - b;
    return {
      id: `l2-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'pengurangan',
      emakPrompt: `Ada barang ${item.name} jatuh di belakang! Mulai dari ${a}, hitung ${a} − ${b} untuk menemukannya.`,
      expression: `${formatParen(a)} - ${b}`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: a, to: target, delta: -b, label: `Kurang ${b} ke kiri` }],
      explanation: `Dari ${a}, dikurangi ${b} berarti bergerak ${b} langkah ke kiri menuju ${formatSigned(target)}.`,
    };
  }
}

function createLevel3Question(
  idx: number,
  cfg: LevelConfig,
  item: ShoppingItem
): Omit<ErrandQuestion, 'obstacles' | 'bonusCoinPos' | 'shoppingItem'> {
  const variant = idx % 3;
  if (variant === 0) {
    // Subtracting a negative: a - (-b) = a + b
    const a = randInt(-6, 5);
    const b = randInt(2, Math.min(7, cfg.maxRange - a));
    const target = a + b;
    return {
      id: `l3-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'pengurangan',
      emakPrompt: `Hati-hati tanda ganda! Selesaikan rute belanja ${item.name}: ${formatParen(a)} − (${-b}).`,
      expression: `${formatParen(a)} - (${-b})`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: a, to: target, delta: b, label: `− (−${b}) = +${b} ke kanan` }],
      explanation: `Mengurangi bilangan negatif (${-b}) sama dengan menambah +${b}. Jadi dari ${a} maju ${b} langkah ke kanan menjadi ${formatSigned(target)}.`,
    };
  } else if (variant === 1) {
    // Story problem: kulkas warung temperature
    const t0 = randInt(-6, 4);
    const delta = randInt(3, 8);
    const naik = idx % 2 === 0;
    const target = naik ? Math.min(cfg.maxRange, t0 + delta) : Math.max(cfg.minRange, t0 - delta);
    const realDelta = target - t0;
    return {
      id: `l3-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'cerita',
      emakPrompt: `Di warung, suhu es lilin ${t0}°C lalu ${
        realDelta >= 0 ? `naik ${realDelta}°C` : `turun ${Math.abs(realDelta)}°C`
      } saat kulkas dibuka untuk ambil ${item.name}. Berapa suhunya sekarang?`,
      expression: `${formatParen(t0)} ${realDelta >= 0 ? `+ ${realDelta}` : `- ${Math.abs(realDelta)}`}`,
      startPos: t0,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [
        {
          from: t0,
          to: target,
          delta: realDelta,
          label: realDelta >= 0 ? `Naik ${realDelta}°C` : `Turun ${Math.abs(realDelta)}°C`,
        },
      ],
      explanation: `Suhu awal ${t0}°C ${
        realDelta >= 0 ? `naik (+${realDelta})` : `turun (${realDelta})`
      } menjadi ${target}°C.`,
    };
  } else {
    const a = randInt(-10, -1);
    const b = randInt(2, Math.min(6, a - cfg.minRange));
    const target = a - b;
    return {
      id: `l3-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'penjumlahan',
      emakPrompt: `Emak minta bantu hitung: mulai di titik ${a}, ditambah (${-b}) sambil cari ${item.name}.`,
      expression: `${formatParen(a)} + (${-b})`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: a, to: target, delta: -b, label: `Mundur ${b} langkah` }],
      explanation: `Dari bilangan negatif ${a}, ditambah (${-b}) artinya bergeser lagi ke kiri ${b} langkah ke ${formatSigned(target)}.`,
    };
  }
}

function createLevel4Question(
  idx: number,
  cfg: LevelConfig,
  item: ShoppingItem
): Omit<ErrandQuestion, 'obstacles' | 'bonusCoinPos' | 'shoppingItem'> {
  const variant = idx % 2;
  if (variant === 0) {
    // 2-step expression: a + b - c
    const a = randInt(-7, 7);
    const b = randInt(-6, 6) || 3;
    const mid = Math.max(cfg.minRange + 3, Math.min(cfg.maxRange - 3, a + b));
    const realB = mid - a;
    const c = randInt(-6, 6) || -4;
    const target = Math.max(cfg.minRange, Math.min(cfg.maxRange, mid + c));
    const realC = target - mid;

    const exprB = realB >= 0 ? `+ ${realB}` : `+ (${realB})`;
    const exprC = realC >= 0 ? `- (${-realC})` : `- ${Math.abs(realC)}`;

    return {
      id: `l4-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'campuran',
      emakPrompt: `Suruhan beruntun untuk ${item.name}! Mulai di ${a}, ikuti dua langkah operasi berikut:`,
      expression: `${formatParen(a)} ${exprB} ${exprC}`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [
        { from: a, to: mid, delta: realB, label: `Langkah 1: ${formatSigned(realB)}` },
        { from: mid, to: target, delta: realC, label: `Langkah 2: ${formatSigned(realC)}` },
      ],
      explanation: `Tahap 1: ${a} ${exprB} = ${mid}. Tahap 2: dari ${mid} lanjut ${formatSigned(realC)} = ${formatSigned(target)}.`,
    };
  } else {
    // Warung balance/debt story (ribuan disederhanakan ke satuan ribu)
    const uang = randInt(4, 10);
    const harga = uang + randInt(2, 6);
    const kurang = uang - harga; // negative!
    return {
      id: `l4-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'cerita',
      emakPrompt: `Kamu bawa Rp${uang}.000 untuk beli ${item.name} seharga Rp${harga}.000. Jika dicatat dalam bilangan bulat (dalam ribuan), berapa selisih uangmu?`,
      expression: `${uang} - ${harga}`,
      startPos: uang,
      targetPos: kurang,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: uang, to: kurang, delta: -harga, label: `Bayar ${harga} ribu` }],
      explanation: `Uang ${uang} ribu dikurangi harga ${harga} ribu hasilnya ${kurang} ribu (kurang ${Math.abs(kurang)} ribu di titik ${kurang}).`,
    };
  }
}

function createLevel5Question(
  idx: number,
  cfg: LevelConfig,
  item: ShoppingItem
): Omit<ErrandQuestion, 'obstacles' | 'bonusCoinPos' | 'shoppingItem'> {
  const variant = idx % 3;
  if (variant === 0) {
    // Multiplication of integers
    const a = pickRandom([-5, -4, -3, -2, 2, 3, 4, 5]);
    const b = pickRandom([-4, -3, -2, 2, 3, 4]);
    const target = a * b;
    return {
      id: `l5-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'perkalian',
      emakPrompt: `Emak Mode! Hitung perkalian bilangan bulat untuk pesanan ${item.name}, lalu arahkan langkah ke titik hasilnya.`,
      expression: `${formatParen(a)} × ${formatParen(b)}`,
      startPos: 0,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [{ from: 0, to: target, delta: target, label: `Hasil kali = ${formatSigned(target)}` }],
      explanation: `Ingat aturan tanda perkalian: sama tanda hasilnya positif (+), beda tanda hasilnya negatif (−). Jadi ${formatParen(a)} × ${formatParen(b)} = ${formatSigned(target)}.`,
    };
  } else if (variant === 1) {
    // Division + addition
    const divisor = pickRandom([-4, -3, -2, 2, 3, 4]);
    const quotient = randInt(-4, 4) || 3;
    const dividend = divisor * quotient;
    const extra = randInt(-4, 4) || 2;
    const target = Math.max(cfg.minRange, Math.min(cfg.maxRange, quotient + extra));
    const realExtra = target - quotient;

    return {
      id: `l5-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'campuran',
      emakPrompt: `Emak Mode! Selesaikan pembagian lalu penjumlahan untuk stok ${item.name} di warung:`,
      expression: `${formatParen(dividend)} : ${formatParen(divisor)} ${
        realExtra >= 0 ? `+ ${realExtra}` : `- ${Math.abs(realExtra)}`
      }`,
      startPos: 0,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [
        { from: 0, to: quotient, delta: quotient, label: `Hasil bagi = ${quotient}` },
        { from: quotient, to: target, delta: realExtra, label: `Lanjut ${formatSigned(realExtra)}` },
      ],
      explanation: `Kerjakan pembagian dahulu: ${formatParen(dividend)} : ${formatParen(divisor)} = ${quotient}. Lalu ${quotient} ${
        realExtra >= 0 ? `+ ${realExtra}` : `− ${Math.abs(realExtra)}`
      } = ${formatSigned(target)}.`,
    };
  } else {
    // Double negative + positive/negative chain
    const a = randInt(-10, 8);
    const b = randInt(3, 9);
    const c = randInt(2, 7);
    const raw = a + b - c;
    const target = Math.max(cfg.minRange, Math.min(cfg.maxRange, raw));
    const adjustedC = a + b - target;
    return {
      id: `l5-${idx}`,
      suruhanNumber: idx,
      totalSuruhan: cfg.totalSuruhan,
      category: 'campuran',
      emakPrompt: `Tantangan Emak Mode untuk ${item.name}: perhatikan tanda ganda dan melompatlah melewati rintangan!`,
      expression: `${formatParen(a)} - (-${b}) - ${adjustedC}`,
      startPos: a,
      targetPos: target,
      minRange: cfg.minRange,
      maxRange: cfg.maxRange,
      steps: [
        { from: a, to: a + b, delta: b, label: `− (−${b}) = +${b}` },
        { from: a + b, to: target, delta: -adjustedC, label: `Mundur ${adjustedC}` },
      ],
      explanation: `Pertama ${formatParen(a)} − (−${b}) = ${a} + ${b} = ${a + b}. Kemudian dikurangi ${adjustedC} menjadi ${formatSigned(target)}.`,
    };
  }
}
