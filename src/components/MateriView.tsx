import React from 'react';
import { ArrowRight, BookOpen, Compass, GraduationCap } from 'lucide-react';
import { AppSection } from '../types/game';

interface MateriViewProps {
  mode: 'materi' | 'panduan';
  onNavigate: (section: AppSection) => void;
}

export const MateriView: React.FC<MateriViewProps> = ({ mode, onNavigate }) => {
  if (mode === 'panduan') {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 text-teal-700 text-sm font-semibold">
            <GraduationCap className="w-5 h-5" />
            Panduan Guru SD · Pembelajaran Matematika Interaktif
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
            Mengajar Bilangan Bulat dengan Emak ke Warung
          </h1>
          <p className="mt-2 text-base text-slate-600 leading-relaxed max-w-3xl">
            Permainan ini mengadaptasi konsep nostalgia &ldquo;Disuruh Emak ke Warung&rdquo; untuk membantu siswa SD memahami garis bilangan, bilangan negatif, tanda ganda, dan soal cerita kehidupan sehari-hari.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-mono text-xs font-semibold text-teal-800">01. Apersepsi Kelas</div>
              <h2 className="mt-1 text-base font-bold text-slate-900">
                Gunakan Papan Garis Bilangan
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Tampilkan menu Garis Bilangan di proyektor. Minta siswa menebak posisi akhir Budi sebelum tombol &ldquo;Putar Simulasi&rdquo; ditekan, terutama untuk tanda ganda seperti 3 − (−4).
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-mono text-xs font-semibold text-teal-800">02. Tantangan Berjenjang</div>
              <h2 className="mt-1 text-base font-bold text-slate-900">
                Level 1 sampai Emak Mode
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Mulai siswa dari Level 1 (Gampang) untuk penjumlahan dasar, lalu naikkan ke Level 3–4 agar terbiasa melompati rintangan Anjing (−2) dan menghitung uang kembalian atau hutang warung.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-mono text-xs font-semibold text-teal-800">03. Evaluasi Cepat</div>
              <h2 className="mt-1 text-base font-bold text-slate-900">
                Rekap Jawaban Otomatis
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Setelah 10 suruhan selesai, tabel Rekap Jawaban menampilkan akurasi, skor, dan kunci per nomor untuk didiskusikan bersama di akhir sesi.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('sandbox')}
              className="min-h-[44px] px-5 py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              Buka Papan Garis Bilangan
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('game')}
              className="min-h-[44px] px-5 py-2.5 border border-slate-300 text-slate-800 text-sm font-semibold rounded-xl hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Kembali ke Permainan
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 text-teal-700 text-sm font-semibold">
          <BookOpen className="w-4 h-4" />
          Ringkasan Materi SD
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
          Mengenal &amp; Menghitung Bilangan Bulat
        </h1>
        <p className="mt-2 text-base text-slate-600 max-w-3xl">
          Bilangan bulat terdiri dari bilangan bulat negatif, nol (0), dan bilangan bulat positif. Bayangkan jalan kampung antara Pos Ronda, Rumah Emak, dan Warung Bu Siti.
        </p>

        {/* Visual 3-part breakdown */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-rose-50/70 border border-rose-200">
            <div className="font-mono text-sm font-bold text-rose-800">
              Bilangan Negatif (−)
            </div>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              Letaknya di sebelah <strong>kiri angka 0</strong>. Makin ke kiri, nilainya makin kecil (contoh: −8 lebih kecil dari −2). Dipakai untuk suhu dingin, kedalaman, atau uang kurang.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-100 border border-slate-300">
            <div className="font-mono text-sm font-bold text-slate-900">
              Bilangan Nol (0)
            </div>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              Titik tengah atau <strong>Rumah Emak</strong>. Bilangan nol bukan bilangan positif dan bukan bilangan negatif, melainkan pemisah di antara keduanya.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="font-mono text-sm font-bold text-emerald-800">
              Bilangan Positif (+)
            </div>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              Letaknya di sebelah <strong>kanan angka 0</strong> menuju Warung Bu Siti. Makin ke kanan, nilainya makin besar (+1, +2, +3, ...).
            </p>
          </div>
        </div>

        {/* Rules Cheat Sheet */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <Compass className="w-4 h-4 text-teal-700" />
              Aturan Penjumlahan &amp; Pengurangan
            </div>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
              <li className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span>Tambah positif (+b)</span>
                <span className="font-semibold text-emerald-700">Jalan ke kanan →</span>
              </li>
              <li className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span>Tambah negatif +(−b)</span>
                <span className="font-semibold text-rose-700">← Jalan ke kiri</span>
              </li>
              <li className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span>Kurang positif (−b)</span>
                <span className="font-semibold text-rose-700">← Jalan ke kiri</span>
              </li>
              <li className="flex justify-between gap-4 py-1.5">
                <span>Kurang negatif −(−b)</span>
                <span className="font-semibold text-emerald-700">Sama dengan +b (kanan →)</span>
              </li>
            </ul>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 bg-white">
            <div className="text-slate-900 font-bold text-base">
              Aturan Tanda Perkalian &amp; Pembagian (Emak Mode)
            </div>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700 font-mono tabular-nums">
              <li className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span>(+) × (+) atau (+) : (+)</span>
                <span className="font-bold text-emerald-700">Hasil Positif (+)</span>
              </li>
              <li className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span>(−) × (−) atau (−) : (−)</span>
                <span className="font-bold text-emerald-700">Hasil Positif (+)</span>
              </li>
              <li className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                <span>(+) × (−) atau (+) : (−)</span>
                <span className="font-bold text-rose-700">Hasil Negatif (−)</span>
              </li>
              <li className="flex justify-between gap-4 py-1.5">
                <span>(−) × (+) atau (−) : (+)</span>
                <span className="font-bold text-rose-700">Hasil Negatif (−)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('game')}
            className="min-h-[44px] px-5 py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            Latihan di Game Sekarang
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sandbox')}
            className="min-h-[44px] px-5 py-2.5 border border-slate-300 text-slate-800 text-sm font-semibold rounded-xl hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Coba Papan Garis Bilangan
          </button>
        </div>
      </div>
    </section>
  );
};
