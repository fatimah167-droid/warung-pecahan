import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { formatParen, formatSigned } from '../data/levels';
import { ArcStep, CharacterId } from '../types/game';
import { soundFX } from '../utils/sound';
import { NumberLineStage } from './NumberLineStage';

interface Preset {
  label: string;
  a: number;
  op: '+' | '-';
  b: number;
  note: string;
}

const PRESETS: Preset[] = [
  { label: '(-4) + 7', a: -4, op: '+', b: 7, note: 'Mulai di kiri nol (-4), lalu maju 7 ke kanan.' },
  { label: '3 - 8', a: 3, op: '-', b: 8, note: 'Dari +3 mundur 8 langkah melewati 0 ke arah kiri.' },
  { label: '(-2) - (-5)', a: -2, op: '-', b: -5, note: 'Mengurangi negatif (-5) berarti berbalik arah menjadi +5!' },
  { label: '4 + (-6)', a: 4, op: '+', b: -6, note: 'Menambah negatif (-6) berarti bergerak 6 langkah ke kiri.' },
];

export const SandboxView: React.FC = () => {
  const [valA, setValA] = useState<number>(-4);
  const [op, setOp] = useState<'+' | '-'>('+');
  const [valB, setValB] = useState<number>(7);
  const [characterId, setCharacterId] = useState<CharacterId>('budi');

  const [playerPos, setPlayerPos] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const timerIds = useRef<number[]>([]);
  const clearTimers = () => {
    timerIds.current.forEach((id) => window.clearTimeout(id));
    timerIds.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const result = op === '+' ? valA + valB : valA - valB;
  const effectiveDelta = op === '+' ? valB : -valB;

  const steps: ArcStep[] = [
    ...(valA !== 0
      ? [{ from: 0, to: valA, delta: valA, label: `Dari 0 ke ${formatSigned(valA)}` }]
      : []),
    {
      from: valA,
      to: result,
      delta: effectiveDelta,
      label: `Lanjut ${formatSigned(effectiveDelta)}`,
    },
  ];

  const getRuleExplanation = () => {
    if (op === '+' && valB >= 0) {
      return `Dari posisi 0, melangkah ke ${formatSigned(valA)}. Karena ditambah +${valB}, karakter berjalan maju ke kanan ${valB} langkah menuju ${formatSigned(result)}.`;
    }
    if (op === '+' && valB < 0) {
      return `Dari ${formatSigned(valA)}, ditambah bilangan negatif (${valB}) artinya berjalan mundur ke kiri ${Math.abs(valB)} langkah menuju ${formatSigned(result)}.`;
    }
    if (op === '-' && valB >= 0) {
      return `Dari ${formatSigned(valA)}, dikurangi ${valB} artinya berjalan ke kiri ${valB} langkah menuju ${formatSigned(result)}.`;
    }
    return `Perhatikan tanda ganda! Mengurangi bilangan negatif − (${valB}) sama artinya dengan menambah +${Math.abs(valB)} ke kanan, sehingga berakhir di ${formatSigned(result)}.`;
  };

  const runSimulation = () => {
    clearTimers();
    setIsAnimating(true);
    setShowSolution(true);
    setPlayerPos(0);
    setStatusBanner(`Mulai di Rumah (0), menuju angka pertama: ${formatSigned(valA)}`);

    const t1 = window.setTimeout(() => {
      soundFX.playStep(valA >= 0 ? 'right' : 'left');
      setPlayerPos(valA);
      setStatusBanner(
        `Berhenti di ${formatSigned(valA)}. Sekarang hitung ${op === '+' ? 'tambah' : 'kurang'} ${formatParen(valB)} (${formatSigned(effectiveDelta)})`
      );
    }, 500);

    const t2 = window.setTimeout(() => {
      soundFX.playSuccess();
      setPlayerPos(result);
      setStatusBanner(`Hasil akhir: ${formatParen(valA)} ${op} ${formatParen(valB)} = ${formatSigned(result)}`);
      setIsAnimating(false);
    }, 1500);

    timerIds.current.push(t1, t2);
  };

  const resetSandbox = () => {
    clearTimers();
    setIsAnimating(false);
    setShowSolution(false);
    setPlayerPos(0);
    setStatusBanner(null);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-700">
            Alat Peraga Kelas · Simulasi Interaktif
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
            Papan Garis Bilangan Bulat
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Cocok untuk demo di papan tulis proyektor maupun belajar mandiri. Atur dua bilangan bulat dan lihat arah langkah karakter dari Rumah (0).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(['budi', 'sari'] as CharacterId[]).map((cid) => (
            <button
              key={cid}
              type="button"
              onClick={() => setCharacterId(cid)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold capitalize transition-colors ${
                characterId === cid
                  ? 'bg-teal-50 border-teal-600 text-teal-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Karakter: {cid}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Stage */}
      <NumberLineStage
        minRange={-15}
        maxRange={15}
        startPos={0}
        playerPos={playerPos}
        targetPos={result}
        characterId={characterId}
        obstacles={[]}
        bonusCoinPos={null}
        collectedCoin={false}
        isJumping={false}
        isShaking={false}
        isHeldByFriend={false}
        statusBanner={statusBanner}
        showSolution={showSolution}
        solutionSteps={steps}
        disabled={isAnimating}
        onStep={(d) => {
          setShowSolution(false);
          setPlayerPos((p) => Math.max(-15, Math.min(15, p + d)));
        }}
        onJumpOver={() => {}}
        onSelectTick={(t) => {
          setShowSolution(false);
          setPlayerPos(t);
        }}
        onResetToStart={resetSandbox}
      />

      {/* Bottom Control & Concept Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Atur Operasi Hitung</h2>
            <div className="font-mono tabular-nums text-xl font-bold text-slate-900 bg-slate-100 px-4 py-1.5 rounded-xl">
              {formatParen(valA)} {op} {formatParen(valB)} ={' '}
              <span className={result >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                {formatSigned(result)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Slider A */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Bilangan Pertama</span>
                <span className="font-mono tabular-nums text-sm text-slate-900">
                  {formatSigned(valA)}
                </span>
              </div>
              <input
                type="range"
                min={-7}
                max={7}
                value={valA}
                onChange={(e) => {
                  resetSandbox();
                  setValA(Number(e.target.value));
                }}
                aria-label="Bilangan pertama"
                className="w-full accent-teal-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                <span>−7</span>
                <span>0</span>
                <span>+7</span>
              </div>
            </div>

            {/* Operator Selector */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <span className="text-xs font-semibold text-slate-700">Operasi Hitung</span>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetSandbox();
                    setOp('+');
                  }}
                  className={`min-h-[44px] rounded-xl font-bold text-sm border transition-colors ${
                    op === '+'
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  + Tambah
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetSandbox();
                    setOp('-');
                  }}
                  className={`min-h-[44px] rounded-xl font-bold text-sm border transition-colors ${
                    op === '-'
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  − Kurang
                </button>
              </div>
            </div>

            {/* Slider B */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Bilangan Kedua</span>
                <span className="font-mono tabular-nums text-sm text-slate-900">
                  {formatSigned(valB)}
                </span>
              </div>
              <input
                type="range"
                min={-8}
                max={8}
                value={valB}
                onChange={(e) => {
                  resetSandbox();
                  setValB(Number(e.target.value));
                }}
                aria-label="Bilangan kedua"
                className="w-full accent-teal-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                <span>−8</span>
                <span>0</span>
                <span>+8</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={isAnimating}
              onClick={runSimulation}
              className="min-h-[44px] px-5 py-2.5 bg-teal-700 text-white font-semibold text-sm rounded-xl hover:bg-teal-800 disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Putar Simulasi Langkah
            </button>
            <button
              type="button"
              onClick={resetSandbox}
              className="min-h-[44px] px-4 py-2.5 border border-slate-300 text-slate-700 font-medium text-sm rounded-xl hover:bg-slate-50 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Kembali ke 0
            </button>
          </div>
        </div>

        {/* Concept Explanation & Presets */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Penjelasan Konsep</h2>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {getRuleExplanation()}
            </p>

            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-500 mb-2">
                Contoh Soal Sering Ditanyakan
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      resetSandbox();
                      setValA(p.a);
                      setOp(p.op);
                      setValB(p.b);
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-teal-600 hover:bg-teal-50/40 text-left transition-colors"
                  >
                    <div className="font-mono font-bold text-sm text-slate-900">
                      {p.label}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {p.note}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
