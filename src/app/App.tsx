import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Gift, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { WishCard } from '../components/ui/WishCard';
import { WishBuilder } from '../components/ui/WishBuilder';
import { mockWishes } from '../data/mockWishes';
import { assignTreePositions } from '../utils/treePositions';
import type { OrnamentShape, Wish } from '../types/wish';

const ChristmasScene = lazy(() =>
  import('../components/scene/ChristmasScene').then((m) => ({
    default: m.ChristmasScene,
  })),
);

const DEFAULT_SHAPES: OrnamentShape[] = ['sphere', 'star', 'icicle'];

function loadWishes(): Wish[] {
  const styledMocks = mockWishes.map((wish, index) => ({
    ...wish,
    shape: DEFAULT_SHAPES[index % DEFAULT_SHAPES.length],
  }));

  try {
    const saved = localStorage.getItem('shared-wish-tree-wishes');
    const parsed = saved ? (JSON.parse(saved) as Wish[]) : [];
    return assignTreePositions([...styledMocks, ...parsed]);
  } catch {
    return assignTreePositions(styledMocks);
  }
}

export default function App() {
  const [wishes, setWishes] = useState<Wish[]>(loadWishes);
  const [selectedWish, setSelectedWish] = useState<Wish | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio('/audio/let-it-snow.mp3');
    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = 'auto';
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleSound = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (soundEnabled) {
      audio.pause();
      setSoundEnabled(false);
    } else {
      try {
        await audio.play();
        setSoundEnabled(true);
      } catch (error) {
        console.error('Не удалось воспроизвести аудио:', error);
        setSoundEnabled(false);
      }
    }
  };

  useEffect(() => {
    const created = wishes.filter((w) => !mockWishes.some((m) => m.id === w.id));
    localStorage.setItem('shared-wish-tree-wishes', JSON.stringify(created));
  }, [wishes]);

  const createWish = (data: Omit<Wish, 'id' | 'position' | 'createdAt'>) => {
    const next: Wish = {
      ...data,
      id: `wish-${Date.now()}`,
      createdAt: new Date().toISOString(),
      position: [0, 2, 0],
    };
    setWishes((current) => assignTreePositions([...current, next]));
  };

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#071321] text-white">
      <Suspense fallback={null}>
        <ChristmasScene
          wishes={wishes}
          selectedWish={selectedWish}
          onSelectWish={setSelectedWish}
        />
      </Suspense>
      <header className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-6 py-6 md:px-12">
        <div className="pointer-events-auto">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-300" size={22} />
            <span className="font-serif text-xl tracking-wide">Shared Wish Tree</span>
          </div>
          <p className="mt-1 text-xs tracking-widest text-white/55">A LITTLE MAGIC FOR EVERYONE</p>
        </div>
        <button
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/40 px-4 py-3 text-sm backdrop-blur-xl transition hover:bg-white/20"
        >
          {soundEnabled ? <Volume2 size={17} className="text-amber-300" /> : <VolumeX size={17} />}
          <span className="hidden sm:inline">{soundEnabled ? 'Звук включён' : 'Звук выключен'}</span>
        </button>
      </header>
      <div className="pointer-events-none absolute left-0 right-0 top-24 z-10 px-4 text-center">
        <p className="mb-2 text-xs uppercase tracking-[0.35em] text-amber-200/90">Время загадывать желания</p>
        <h1 className="font-serif text-3xl md:text-5xl">Ёлка, которая объединяет</h1>
        <p className="mt-3 text-sm text-white/65">Каждая игрушка хранит чью-то мечту</p>
      </div>
      <footer className="pointer-events-none absolute bottom-7 left-0 right-0 z-10 flex flex-col items-center gap-4 px-4">
        <div className="rounded-full border border-white/15 bg-slate-900/65 px-5 py-2 text-sm text-white/85 backdrop-blur-xl">
          <span className="text-amber-300">{wishes.length}</span> желаний уже на ёлке
        </div>
        <button
          onClick={() => setBuilderOpen(true)}
          className="pointer-events-auto flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-8 py-4 font-semibold text-slate-950 shadow-xl shadow-amber-500/20 transition duration-300 hover:scale-105 active:scale-95"
        >
          <Gift size={20} />
          Повесить игрушку
        </button>
        <p className="text-center text-xs text-white/55">Нажми на любую игрушку, чтобы прочитать желание</p>
      </footer>
      <WishCard wish={selectedWish} onClose={() => setSelectedWish(null)} />
      <WishBuilder open={builderOpen} onClose={() => setBuilderOpen(false)} onCreate={createWish} />
    </main>
  );
}