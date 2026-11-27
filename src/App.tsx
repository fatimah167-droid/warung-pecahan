/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GameView } from './components/GameView';
import { Header } from './components/Header';
import { MateriView } from './components/MateriView';
import { SandboxView } from './components/SandboxView';
import { AppSection } from './types/game';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('game');
  const [quickStartTick, setQuickStartTick] = useState(0);

  const handleQuickStart = () => {
    setActiveSection('game');
    setQuickStartTick((c) => c + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F5] text-slate-900">
      <Header
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onQuickStart={handleQuickStart}
      />

      <main className="flex-1">
        {activeSection === 'game' && <GameView autoStartTrigger={quickStartTick} />}
        {activeSection === 'sandbox' && <SandboxView />}
        {activeSection === 'materi' && (
          <MateriView mode="materi" onNavigate={setActiveSection} />
        )}
        {activeSection === 'panduan' && (
          <MateriView mode="panduan" onNavigate={setActiveSection} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Emak ke Warung: Bilangan Bulat · Media Belajar Matematika SD Interaktif
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveSection('sandbox')}
              className="hover:text-slate-900 transition-colors"
            >
              Garis Bilangan
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('materi')}
              className="hover:text-slate-900 transition-colors"
            >
              Materi SD
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('panduan')}
              className="hover:text-slate-900 transition-colors"
            >
              Panduan Guru
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
