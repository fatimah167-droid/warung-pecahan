import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Heart,
  RotateCcw,
  ShoppingBag,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  ASSET_PATHS,
  LEVEL_CONFIGS,
  SHOPPING_CATALOG,
  formatSigned,
  generateLevelErrands,
  pickShoppingList,
} from '../data/levels';
import {
  CharacterId,
  DifficultyLevel,
  ErrandQuestion,
  GameState,
  RoundResult,
  ShoppingItem,
} from '../types/game';
import { soundFX } from '../utils/sound';
import { NumberLineStage } from './NumberLineStage';

interface WarungQuiz {
  prompt: string;
  options: { label: string; isCorrect: boolean }[];
  explanation: string;
}

export const GameView: React.FC<{
  autoStartTrigger?: number;
}> = ({ autoStartTrigger = 0 }) => {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>(1);
  const [characterId, setCharacterId] = useState<CharacterId>('budi');
  const [muted, setMuted] = useState(false);

  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [errands, setErrands] = useState<ErrandQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [playerPos, setPlayerPos] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [collectedCoin, setCollectedCoin] = useState(false);
  const [results, setResults] = useState<RoundResult[]>([]);

  // Micro-interaction states
  const [isJumping, setIsJumping] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isHeldByFriend, setIsHeldByFriend] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [lastRoundCorrect, setLastRoundCorrect] = useState<boolean | null>(null);
  const [warungQuiz, setWarungQuiz] = useState<WarungQuiz | null>(null);
  const [warungAnswerFeedback, setWarungAnswerFeedback] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const currentLevelConfig =
    LEVEL_CONFIGS.find((l) => l.level === selectedLevel) || LEVEL_CONFIGS[0];
  const currentErrand: ErrandQuestion | undefined = errands[currentIdx];

  const startNewGame = useCallback(
    (levelToPlay: DifficultyLevel = selectedLevel) => {
      clearAllTimers();
      const cfg = LEVEL_CONFIGS.find((l) => l.level === levelToPlay) || LEVEL_CONFIGS[0];
      const list = pickShoppingList(cfg.itemCount);
      const generated = generateLevelErrands(levelToPlay, list);

      setSelectedLevel(levelToPlay);
      setShoppingList(list);
      setErrands(generated);
      setCurrentIdx(0);
      setPlayerPos(generated[0]?.startPos ?? 0);
      setScore(0);
      setLives(3);
      setCollectedCoin(false);
      setResults([]);
      setLastRoundCorrect(null);
      setStatusBanner(null);
      setIsHeldByFriend(false);
      setWarungQuiz(null);
      setWarungAnswerFeedback(null);
      setGameState('MEMORIZE_LIST');
    },
    [selectedLevel]
  );

  // Trigger quick start from top bar button
  const prevTriggerRef = useRef(autoStartTrigger);
  useEffect(() => {
    if (autoStartTrigger > prevTriggerRef.current) {
      prevTriggerRef.current = autoStartTrigger;
      startNewGame(selectedLevel);
    }
  }, [autoStartTrigger, selectedLevel, startNewGame]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  };

  const showTempBanner = useCallback((msg: string, duration = 2200) => {
    setStatusBanner(msg);
    const t = window.setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? null : prev));
    }, duration);
    timersRef.current.push(t);
  }, []);

  const applyLandingEffects = useCallback(
    (newPos: number, errand: ErrandQuestion) => {
      // Check coin
      if (errand.bonusCoinPos !== null && newPos === errand.bonusCoinPos && !collectedCoin) {
        setCollectedCoin(true);
        setScore((s) => s + 25);
        soundFX.playCoin();
        showTempBanner('Koin es lilin didapat! Bonus +25 poin');
      }

      // Check obstacles
      const obs = errand.obstacles.find((o) => o.position === newPos);
      if (obs) {
        if (obs.type === 'dog') {
          soundFX.playBark();
          setIsShaking(true);
          const pushed = Math.max(errand.minRange, newPos + obs.effectSteps);
          showTempBanner(`Guk guk! Anjing galak mendorongmu ${obs.effectSteps} langkah!`);
          const t1 = window.setTimeout(() => {
            setIsShaking(false);
            setPlayerPos(pushed);
          }, 380);
          timersRef.current.push(t1);
        } else if (obs.type === 'friend') {
          soundFX.playFriend();
          setIsHeldByFriend(true);
          showTempBanner('Ketemu teman! Diajak ngobrol sebentar...', obs.delayMs);
          const t2 = window.setTimeout(() => {
            setIsHeldByFriend(false);
          }, obs.delayMs);
          timersRef.current.push(t2);
        }
      }
    },
    [collectedCoin, showTempBanner]
  );

  const handleStep = useCallback(
    (delta: number) => {
      if (!currentErrand || gameState !== 'PLAYING' || isHeldByFriend) return;
      const next = Math.max(
        currentErrand.minRange,
        Math.min(currentErrand.maxRange, playerPos + delta)
      );
      if (next === playerPos) return;
      soundFX.playStep(delta > 0 ? 'right' : 'left');
      setPlayerPos(next);
      applyLandingEffects(next, currentErrand);
    },
    [currentErrand, gameState, isHeldByFriend, playerPos, applyLandingEffects]
  );

  const handleJumpOver = useCallback(
    (direction: 'left' | 'right') => {
      if (!currentErrand || gameState !== 'PLAYING' || isHeldByFriend) return;
      const jumpDelta = direction === 'right' ? 2 : -2;
      const next = Math.max(
        currentErrand.minRange,
        Math.min(currentErrand.maxRange, playerPos + jumpDelta)
      );
      if (next === playerPos) return;

      soundFX.playJump();
      setIsJumping(true);
      const tJump = window.setTimeout(() => setIsJumping(false), 320);
      timersRef.current.push(tJump);

      const skippedPos = playerPos + (direction === 'right' ? 1 : -1);
      const skippedObs = currentErrand.obstacles.find((o) => o.position === skippedPos);
      if (skippedObs) {
        showTempBanner(`Hap! Berhasil melompati ${skippedObs.label}!`);
      }

      setPlayerPos(next);
      applyLandingEffects(next, currentErrand);
    },
    [currentErrand, gameState, isHeldByFriend, playerPos, applyLandingEffects, showTempBanner]
  );

  const handleSelectTick = useCallback(
    (tick: number) => {
      if (!currentErrand || gameState !== 'PLAYING' || isHeldByFriend) return;
      if (tick === playerPos) return;
      soundFX.playStep(tick > playerPos ? 'right' : 'left');
      setPlayerPos(tick);
      applyLandingEffects(tick, currentErrand);
    },
    [currentErrand, gameState, isHeldByFriend, playerPos, applyLandingEffects]
  );

  const handleSubmitAnswer = useCallback(() => {
    if (!currentErrand || gameState !== 'PLAYING' || isHeldByFriend) return;

    const isCorrect = playerPos === currentErrand.targetPos;
    const points = isCorrect ? 100 + selectedLevel * 20 : 0;

    if (isCorrect) {
      soundFX.playSuccess();
      setScore((s) => s + points);
    } else {
      soundFX.playError();
      setLives((lv) => Math.max(0, lv - 1));
    }

    setLastRoundCorrect(isCorrect);
    setResults((prev) => [
      ...prev,
      {
        suruhanNumber: currentErrand.suruhanNumber,
        expression: currentErrand.expression,
        targetPos: currentErrand.targetPos,
        playerPos,
        isCorrect,
        pointsEarned: points,
      },
    ]);
    setGameState('ROUND_FEEDBACK');
  }, [currentErrand, gameState, isHeldByFriend, playerPos, selectedLevel]);

  const buildWarungCheckpointQuiz = useCallback((): WarungQuiz => {
    const useMemoryQuiz = currentIdx === 4 && shoppingList.length >= 1;
    if (useMemoryQuiz) {
      const targetItem = shoppingList[Math.floor(Math.random() * shoppingList.length)];
      const decoys = SHOPPING_CATALOG.filter(
        (c) => !shoppingList.some((s) => s.id === c.id)
      ).slice(0, 2);
      const opts = [
        { label: `${targetItem.name} (${targetItem.qty})`, isCorrect: true },
        ...decoys.map((d) => ({ label: `${d.name} (${d.qty})`, isCorrect: false })),
      ].sort(() => Math.random() - 0.5);

      return {
        prompt:
          'Bu Siti bertanya: "Tadi Emak titip pesan barang apa di daftar belanjaanmu?"',
        options: opts,
        explanation: `Benar! ${targetItem.name} termasuk dalam catatan belanjaan Emak.`,
      };
    }

    // Integer money change / shortfall quiz at Warung
    const uang = 10 + selectedLevel * 2;
    const totalBelanja = uang + (selectedLevel >= 3 ? 4 : -3);
    const selisih = uang - totalBelanja; // e.g., -4 or +3
    const optCorrect = `${formatSigned(selisih)} ribu (${
      selisih < 0 ? `kurang Rp${Math.abs(selisih)}.000` : `kembalian Rp${selisih}.000`
    })`;
    const optWrong1 = `${formatSigned(-selisih)} ribu (${
      -selisih < 0 ? `kurang Rp${Math.abs(selisih)}.000` : `kembalian Rp${Math.abs(selisih)}.000`
    })`;
    const optWrong2 = `${formatSigned(selisih - 2)} ribu (kurang Rp${Math.abs(selisih - 2)}.000)`;

    return {
      prompt: `Kamu bawa Rp${uang}.000, lalu total belanja di Warung Bu Siti adalah Rp${totalBelanja}.000. Dalam bilangan bulat ribuan, berapa posisi uangmu?`,
      options: [
        { label: optCorrect, isCorrect: true },
        { label: optWrong1, isCorrect: false },
        { label: optWrong2, isCorrect: false },
      ].sort(() => Math.random() - 0.5),
      explanation: `Uang ${uang} ribu dikurangi belanja ${totalBelanja} ribu = ${formatSigned(selisih)} ribu.`,
    };
  }, [currentIdx, selectedLevel, shoppingList]);

  const advanceToNextErrand = useCallback(() => {
    clearAllTimers();
    if (lives <= 0) {
      soundFX.playVictory();
      setGameState('SUMMARY');
      return;
    }

    // Show Warung Checkpoint at halfway (index 4 -> after suruhan 5) or before summary (index 9)
    if ((currentIdx === 4 || currentIdx === errands.length - 1) && !warungQuiz) {
      setWarungQuiz(buildWarungCheckpointQuiz());
      setWarungAnswerFeedback(null);
      setGameState('WARUNG_CHECKPOINT');
      return;
    }

    if (currentIdx + 1 >= errands.length) {
      soundFX.playVictory();
      setGameState('SUMMARY');
      return;
    }

    const nextIdx = currentIdx + 1;
    setCurrentIdx(nextIdx);
    setPlayerPos(errands[nextIdx].startPos);
    setCollectedCoin(false);
    setLastRoundCorrect(null);
    setStatusBanner(null);
    setWarungQuiz(null);
    setWarungAnswerFeedback(null);
    setGameState('PLAYING');
  }, [lives, currentIdx, errands, warungQuiz, buildWarungCheckpointQuiz]);

  const finishWarungCheckpoint = () => {
    if (currentIdx + 1 >= errands.length) {
      soundFX.playVictory();
      setGameState('SUMMARY');
    } else {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setPlayerPos(errands[nextIdx].startPos);
      setCollectedCoin(false);
      setLastRoundCorrect(null);
      setStatusBanner(null);
      setWarungQuiz(null);
      setWarungAnswerFeedback(null);
      setGameState('PLAYING');
    }
  };

  // Keyboard shortcuts during gameplay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameState === 'PLAYING') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleStep(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleStep(1);
        } else if (e.key === ' ' || e.key === 'ArrowUp') {
          e.preventDefault();
          handleJumpOver('right');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleSubmitAnswer();
        }
      } else if (gameState === 'ROUND_FEEDBACK' && e.key === 'Enter') {
        e.preventDefault();
        advanceToNextErrand();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleStep, handleJumpOver, handleSubmitAnswer, advanceToNextErrand]);

  // 1. TITLE MENU
  if (gameState === 'TITLE_MENU') {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
            <div>
              <p className="text-sm font-medium text-teal-700 mb-2">
                Matematika SD · Garis Bilangan &amp; Operasi Bilangan Bulat
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
                Disuruh Emak ke Warung: Petualangan Bilangan Bulat
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Bantu Budi atau Sari menghafalkan catatan belanja Emak, melangkah di atas garis bilangan kampung dari Rumah (0) ke Warung Bu Siti (+), melompati rintangan anjing galak, dan menghitung selisih uang warung.
              </p>

              {/* Character Picker */}
              <div className="mt-6">
                <p className="text-sm font-semibold text-slate-800 mb-3">
                  Pilih Karakter Petualang
                </p>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  {(['budi', 'sari'] as CharacterId[]).map((cid) => {
                    const active = characterId === cid;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setCharacterId(cid)}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all min-h-[56px] ${
                          active
                            ? 'bg-teal-50 border-teal-600 ring-1 ring-teal-600'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={cid === 'budi' ? ASSET_PATHS.budiPortrait : ASSET_PATHS.sariPortrait}
                          alt={cid === 'budi' ? 'Budi' : 'Sari'}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 capitalize">
                            {cid}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {cid === 'budi' ? 'Si gesit bawa tas' : 'Si teliti bawa dompet'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => startNewGame(selectedLevel)}
                className="min-h-[48px] px-6 py-3 bg-teal-700 text-white font-bold text-base rounded-xl hover:bg-teal-800 active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
              >
                Mulai Suruhan Emak (Level {selectedLevel})
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-sm text-slate-500">
                10 suruhan per level · Kontrol klik, sentuh, atau panah keyboard
              </span>
            </div>
          </div>

          {/* Right Visual Showcase */}
          <div className="lg:col-span-5 grid grid-rows-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 shadow-xs">
              <img
                src={ASSET_PATHS.emakPortrait}
                alt="Emak memegang catatan belanja"
                referrerPolicy="no-referrer"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div>
                <h2 className="text-lg font-bold text-slate-900">Pesan dari Emak</h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  &ldquo;Ingat ya, ke kanan arah warung itu bilangan positif (+), kalau ke kiri arah pos ronda itu negatif (−). Hati-hati ada anjing galak di jalan!&rdquo;
                </p>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xs min-h-[180px]">
              <img
                src={ASSET_PATHS.warungIllustration}
                alt="Warung Bu Siti dengan aneka jajanan"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end p-5">
                <div className="text-white">
                  <div className="text-xs font-medium text-amber-200">
                    Tujuan Belanja · Titik Positif
                  </div>
                  <div className="text-lg font-bold">Warung Bu Siti</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Difficulty Levels (Emak ke Warung signature progression) */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="text-2xl font-bold text-slate-900">
              Pilih Tingkat Kesulitan
            </h2>
            <span className="text-sm text-slate-600">
              Dari Level 1 Gampang sampai Level 5 Emak Mode
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {LEVEL_CONFIGS.map((cfg) => {
              const isSelected = selectedLevel === cfg.level;
              return (
                <button
                  key={cfg.level}
                  type="button"
                  onClick={() => setSelectedLevel(cfg.level)}
                  className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-teal-50/70 border-teal-600 ring-1 ring-teal-600 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Level {cfg.level} · {cfg.itemCount} item belanja
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {cfg.title}
                    </h3>
                    <div className="text-xs font-semibold text-teal-800 mt-0.5">
                      {cfg.subtitle}
                    </div>
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                      {cfg.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono tabular-nums text-slate-700">
                    <span>
                      {cfg.minRange} s.d. +{cfg.maxRange}
                    </span>
                    <span className="font-sans font-semibold text-teal-700">
                      {isSelected ? 'Dipilih' : 'Pilih'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // 2. MEMORIZE SHOPPING LIST SCREEN
  if (gameState === 'MEMORIZE_LIST') {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-slate-100">
            <img
              src={ASSET_PATHS.emakPortrait}
              alt="Emak memberi daftar belanja"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <div className="text-xs font-medium text-slate-500">
                Level {currentLevelConfig.level} · {currentLevelConfig.title} · {currentLevelConfig.itemCount} Item Belanjaan
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
                Hafalkan Catatan Belanja Emak!
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Nanti di Warung Bu Siti mungkin ada pertanyaan soal catatan belanjaan ini.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shoppingList.map((item, i) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 rounded-xl bg-amber-50/70 border border-amber-200"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-amber-200 text-amber-950 font-mono font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                    <div className="text-xs text-slate-600">{item.qty}</div>
                  </div>
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-amber-900">
                  Rp{item.price.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Kembali ke Menu
            </button>
            <button
              type="button"
              onClick={() => setGameState('PLAYING')}
              className="min-h-[48px] px-6 py-3 bg-teal-700 text-white font-bold text-sm sm:text-base rounded-xl hover:bg-teal-800 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              Sudah Hafal, Berangkat!
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 3. WARUNG BU SITI CHECKPOINT
  if (gameState === 'WARUNG_CHECKPOINT' && warungQuiz) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="h-44 relative overflow-hidden">
            <img
              src={ASSET_PATHS.warungIllustration}
              alt="Warung Bu Siti"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/25 to-transparent flex items-end p-6">
              <div className="text-white">
                <div className="text-xs font-medium text-amber-200">
                  Pos Warung Bu Siti · Bonus Poin
                </div>
                <h2 className="text-2xl font-bold">Cek Belanjaan &amp; Uang Warung</h2>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
              {warungQuiz.prompt}
            </p>

            <div className="mt-5 space-y-3">
              {warungQuiz.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={warungAnswerFeedback !== null}
                  onClick={() => {
                    if (opt.isCorrect) {
                      soundFX.playSuccess();
                      setScore((s) => s + 50);
                      setWarungAnswerFeedback(`Tepat! (+50 poin) ${warungQuiz.explanation}`);
                    } else {
                      soundFX.playError();
                      setWarungAnswerFeedback(`Kurang tepat. ${warungQuiz.explanation}`);
                    }
                  }}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-teal-600 hover:bg-teal-50/40 font-medium text-slate-800 transition-colors disabled:opacity-75"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {warungAnswerFeedback && (
              <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-800">{warungAnswerFeedback}</p>
                <button
                  type="button"
                  onClick={finishWarungCheckpoint}
                  className="min-h-[44px] px-5 py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 whitespace-nowrap shrink-0"
                >
                  Lanjutkan Suruhan
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 4. SUMMARY / VICTORY SCREEN
  if (gameState === 'SUMMARY') {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
                <Award className="w-7 h-7 text-amber-700" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">
                  Level {currentLevelConfig.level} · {currentLevelConfig.title}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {lives > 0 ? 'Belanjaan Selesai! Emak Senang!' : 'Nyawa Habis, Coba Lagi Yuk!'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="min-h-[44px] px-4 py-2 border border-slate-300 text-slate-700 font-semibold text-sm rounded-xl hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Pilih Level Lain
              </button>
              <button
                type="button"
                onClick={() => startNewGame(selectedLevel)}
                className="min-h-[44px] px-5 py-2 bg-teal-700 text-white font-semibold text-sm rounded-xl hover:bg-teal-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Main Lagi
              </button>
            </div>
          </div>

          {/* Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-medium text-slate-500">Total Skor</div>
              <div className="mt-1 text-3xl font-bold font-mono tabular-nums text-teal-800">
                {score}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-medium text-slate-500">Ketepatan Hitung</div>
              <div className="mt-1 text-3xl font-bold font-mono tabular-nums text-slate-900">
                {accuracy}% ({correctCount}/{results.length})
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-medium text-slate-500">Sisa Nyawa</div>
              <div className="mt-1 text-3xl font-bold font-mono tabular-nums text-rose-600">
                {lives} / 3
              </div>
            </div>
          </div>

          {/* Detailed Round Breakdown Table */}
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Rekap Jawaban Bilangan Bulat
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">No</th>
                  <th className="py-2.5 px-4 font-semibold">Operasi</th>
                  <th className="py-2.5 px-4 font-semibold">Jawabanmu</th>
                  <th className="py-2.5 px-4 font-semibold">Kunci</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.suruhanNumber} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                      #{r.suruhanNumber}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900">
                      {r.expression}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                      {formatSigned(r.playerPos)}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums font-bold text-slate-900">
                      {formatSigned(r.targetPos)}
                    </td>
                    <td className="py-2.5 px-4">
                      {r.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          Benar
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                          <XCircle className="w-4 h-4" />
                          Salah
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  // 5. ACTIVE GAMEPLAY & ROUND FEEDBACK
  if (!currentErrand) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Tidy Unboxed HUD Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-bold text-slate-900">
            Level {currentLevelConfig.level} · {currentLevelConfig.title}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-semibold text-teal-800">
            Suruhan {currentErrand.suruhanNumber}/{currentErrand.totalSuruhan}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-semibold text-slate-800">
            Skor {score}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-semibold text-rose-700" aria-label={`Nyawa ${lives} dari 3`}>
            {[1, 2, 3].map((h) => (
              <Heart
                key={h}
                className={`w-4 h-4 ${
                  h <= lives ? 'fill-rose-600 text-rose-600' : 'text-slate-300'
                }`}
              />
            ))}
            <span className="ml-1 font-mono tabular-nums text-xs">{lives}/3</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? 'Suara Mati' : 'Suara Nyala'}
          </button>
          <button
            type="button"
            onClick={() => {
              clearAllTimers();
              setGameState('TITLE_MENU');
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium whitespace-nowrap shrink-0"
          >
            Keluar Level
          </button>
        </div>
      </div>

      {/* Emak's Errand Card (Focal Problem Statement) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <img
            src={ASSET_PATHS.emakPortrait}
            alt="Emak"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                <ShoppingBag className="w-3.5 h-3.5" />
                Titipan: {currentErrand.shoppingItem.name}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">Materi: {currentErrand.category}</span>
            </div>
            <p className="mt-1.5 text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
              {currentErrand.emakPrompt}
            </p>
          </div>
        </div>

        {/* Expression Box */}
        <div className="bg-slate-900 text-white rounded-xl px-6 py-4 text-center shrink-0 min-w-[210px]">
          <div className="text-[11px] font-medium text-slate-300">
            Selesaikan Operasi
          </div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight">
            {currentErrand.expression} = ?
          </div>
        </div>
      </div>

      {/* Round Feedback Banner (Shown after pressing Setor Jawaban) */}
      {gameState === 'ROUND_FEEDBACK' && (
        <div
          className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            lastRoundCorrect
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-start gap-3">
            {lastRoundCorrect ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className="text-base font-bold">
                {lastRoundCorrect
                  ? `Benar! Jawabannya adalah ${formatSigned(currentErrand.targetPos)}.`
                  : `Belum tepat. Kamu berhenti di ${formatSigned(playerPos)}, jawaban yang benar adalah ${formatSigned(currentErrand.targetPos)}.`}
              </h3>
              <p className="mt-1 text-sm opacity-90">{currentErrand.explanation}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={advanceToNextErrand}
            className="min-h-[44px] px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {currentIdx + 1 >= errands.length || lives <= 0
              ? 'Lihat Hasil Akhir'
              : 'Suruhan Berikutnya'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Interactive Kampung Number Line Stage */}
      <NumberLineStage
        minRange={currentErrand.minRange}
        maxRange={currentErrand.maxRange}
        startPos={currentErrand.startPos}
        playerPos={playerPos}
        targetPos={currentErrand.targetPos}
        characterId={characterId}
        obstacles={currentErrand.obstacles}
        bonusCoinPos={currentErrand.bonusCoinPos}
        collectedCoin={collectedCoin}
        isJumping={isJumping}
        isShaking={isShaking}
        isHeldByFriend={isHeldByFriend}
        statusBanner={statusBanner}
        showSolution={gameState === 'ROUND_FEEDBACK'}
        solutionSteps={currentErrand.steps}
        disabled={gameState !== 'PLAYING'}
        onStep={handleStep}
        onJumpOver={handleJumpOver}
        onSelectTick={handleSelectTick}
        onResetToStart={() => setPlayerPos(currentErrand.startPos)}
        onSubmitAnswer={handleSubmitAnswer}
        submitLabel="Setor Jawaban"
      />
    </section>
  );
};
