import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import type { OrnamentMaterial, OrnamentShape, Wish } from '../../types/wish';

interface Props { open: boolean; onClose: () => void; onCreate: (wish: Omit<Wish, 'id' | 'position' | 'createdAt'>) => void; }
const colors = ['#d93442', '#e9bd55', '#2e8b57', '#4d8fce', '#b879d8', '#f08a50', '#f4eee0'];
export function WishBuilder({ open, onClose, onCreate }: Props) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState(colors[0]);
  const [shape, setShape] = useState<OrnamentShape>('sphere');
  const [material, setMaterial] = useState<OrnamentMaterial>('glossy');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!author.trim() || !message.trim()) return;
    onCreate({ author: author.trim(), message: message.trim(), color, shape, material });
    setAuthor(''); setMessage(''); setColor(colors[0]); setShape('sphere'); setMaterial('glossy'); onClose();
  };
  return <AnimatePresence>{open && <motion.div className="fixed inset-0 z-30 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <button aria-label="Закрыть конструктор" className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" onClick={onClose} />
    <motion.form onSubmit={submit} initial={{ y: 24, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 16, opacity: 0 }} className="relative z-10 w-full max-w-lg rounded-3xl border border-white/15 bg-[#10231f]/95 p-6 text-white shadow-2xl md:p-8">
      <button type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full bg-white/10 p-2"><X size={18}/></button>
      <div className="mb-5 flex items-center gap-3"><Sparkles className="text-amber-300"/><div><h2 className="font-serif text-2xl">Твоя игрушка</h2><p className="text-xs text-white/50">Добавь желание на общую ёлку</p></div></div>
      <label className="mb-2 block text-sm text-white/70">Твоё имя</label>
      <input value={author} onChange={e => setAuthor(e.target.value)} maxLength={32} required placeholder="Например, Анастасия" className="mb-4 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 outline-none focus:border-amber-300"/>
      <label className="mb-2 block text-sm text-white/70">Желание</label>
      <textarea value={message} onChange={e => setMessage(e.target.value)} maxLength={180} required rows={3} placeholder="Пусть в новом году..." className="mb-4 w-full resize-none rounded-xl border border-white/15 bg-white/10 px-4 py-3 outline-none focus:border-amber-300"/>
      <label className="mb-2 block text-sm text-white/70">Форма игрушки</label>
      <div className="mb-4 grid grid-cols-3 gap-2">{(['sphere','star','icicle'] as const).map(v => <button type="button" key={v} onClick={() => setShape(v)} className={`rounded-xl border px-3 py-3 text-sm ${shape===v?'border-amber-300 bg-amber-300/15':'border-white/15 bg-white/5'}`}>{v==='sphere'?'Шар':v==='star'?'Звезда':'Сосулька'}</button>)}</div>
      <label className="mb-2 block text-sm text-white/70">Цвет</label>
      <div className="mb-4 flex flex-wrap gap-3">{colors.map(c => <button type="button" key={c} aria-label={`Цвет ${c}`} onClick={() => setColor(c)} className={`h-8 w-8 rounded-full border-2 ${color===c?'border-white ring-2 ring-amber-300':'border-white/20'}`} style={{backgroundColor:c}}/>)}</div>
      <label className="mb-2 block text-sm text-white/70">Поверхность</label>
      <select value={material} onChange={e => setMaterial(e.target.value as OrnamentMaterial)} className="mb-6 w-full rounded-xl border border-white/15 bg-[#1b342e] px-4 py-3"><option value="glossy">Глянцевая</option><option value="matte">Матовая</option><option value="metallic">Металлическая</option></select>
      <button type="submit" className="w-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-6 py-4 font-semibold text-slate-950 transition hover:brightness-110">Повесить на ёлку</button>
    </motion.form>
  </motion.div>}</AnimatePresence>;
}
