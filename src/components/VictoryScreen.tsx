import { useState } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Home, RotateCcw, ThumbsUp, Medal, Send } from 'lucide-react';
import { sound } from '../utils/sound';

interface VictoryScreenProps {
  score: number;
  zipCollected: number;
  maxScore: number;
  onRestart: () => void;
  onGoToMenu: () => void;
  onSaveScore: (name: string) => void;
  currentLevel: number;
  onNextLevel: () => void;
}

export default function VictoryScreen({
  score,
  zipCollected,
  maxScore,
  onRestart,
  onGoToMenu,
  onSaveScore,
  currentLevel,
  onNextLevel
}: VictoryScreenProps) {
  const [userName, setUserName] = useState('');
  const [saved, setSaved] = useState(false);

  const finalRating = zipCollected >= 15 ? '⭐⭐⭐⭐⭐ Категория S' : zipCollected >= 7 ? '⭐⭐⭐⭐ Категория A' : '⭐⭐⭐ Категория B';

  const handleSave = () => {
    if (!userName.trim()) return;
    onSaveScore(userName);
    setSaved(true);
    sound.playCollect();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 font-sans select-none overflow-y-auto">
      <motion.div
        initial={{ scale: 0.8, rotate: 3, y: 100 }}
        animate={{ scale: 1, rotate: 0, y: 0 }}
        className="bg-white text-slate-900 border-4 border-black w-full max-w-sm rounded-[32px] p-5 relative shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between my-auto"
      >
        {/* Ribbon decoration */}
        <div className="absolute top-[-20px] left-1/2 transform -translate-x-1/2 bg-emerald-500 border-4 border-black text-white px-6 py-1.5 rounded-xl font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 animate-bounce">
          <Medal className="w-5 h-5 fill-current" />
          УРОВЕНЬ {currentLevel} ПРОЙДЕН!
        </div>

        {/* Comic Illustration Box */}
        <div className="mt-4 border-4 border-black rounded-2xl bg-emerald-50 overflow-hidden relative p-3 flex flex-col justify-between h-48 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-center bg-white border-2 border-black px-2 py-0.5 rounded-md self-start text-[9px] font-black text-emerald-800">
             ВинГараж ЛЕНТА ✔️
          </div>

          <div className="flex gap-2 items-center my-1.5">
            {/* Cashier representative avatar */}
            <div className="w-12 h-12 bg-blue-100 border-2 border-black rounded-full flex items-center justify-center text-xl shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
               👩‍💼
            </div>
            
            <div className="bg-white border-2 border-black p-2 rounded-xl text-[10px] font-black leading-tight relative flex-grow max-w-[80%] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
               «Сотрудник ИТП Ленты: Благодарю за работу, ICL вы лучшие!» 
               <span className="absolute left-[-6px] top-4 w-2 h-2 bg-white border-b-2 border-l-2 border-black rotate-45" />
            </div>
          </div>

          <div className="flex gap-2 items-center justify-end">
            <div className="bg-amber-100 border-2 border-black p-2 rounded-xl text-[10px] font-black leading-tight relative max-w-[80%] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
               «Сергей ICL: Контроль открытия магазина пройден. Все работает! Лайк!» 👍
               <span className="absolute right-[-6px] top-4 w-2 h-2 bg-amber-100 border-t-2 border-r-2 border-black rotate-45" />
            </div>
            
            {/* Sergey Avatar */}
            <div className="w-12 h-12 bg-amber-100 border-2 border-black rounded-full flex items-center justify-center text-xl shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
               👨‍💻
            </div>
          </div>
        </div>

        {/* Accomplishment Details */}
        <div className="my-3 p-3 bg-[#EEFDF3] border-2 border-black rounded-2xl text-xs font-bold text-slate-800 space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <div className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">📋 Протокол сдачи оборудования:</div>
          <div className="flex justify-between border-b border-black pb-1 border-dashed">
            <span>🏁 Целевая дистанция:</span>
            <span className="text-black font-black">{score} метров</span>
          </div>
          <div className="flex justify-between border-b border-black pb-1 border-dashed">
            <span>📦 Скомплектовано ЗИП:</span>
            <span className="text-black font-black">{zipCollected} деталей</span>
          </div>
          <div className="flex justify-between">
            <span>⭐️ Оценка контроля качества:</span>
            <span className="text-emerald-700 font-extrabold">{finalRating}</span>
          </div>
        </div>

        {/* Scoreboard saving layout */}
        {!saved ? (
          <div className="my-2 p-2.5 bg-yellow-50 border-2 border-black rounded-2xl flex flex-col gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <label className="text-[9px] font-black uppercase text-amber-900 tracking-wide">
              Записать имя в таблицу рекордов:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Инженер..."
                maxLength={12}
                value={userName}
                onChange={e => setUserName(e.target.value)}
                className="flex-grow bg-white border-2 border-black px-2 py-1 text-xs font-bold rounded-lg focus:outline-none focus:ring-1 focus:ring-yellow-500 text-black placeholder-gray-400"
              />
              <button
                onClick={handleSave}
                disabled={!userName.trim()}
                className={`px-3 bg-emerald-400 hover:bg-emerald-500 text-black border-2 border-black rounded-lg text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex items-center gap-1 ${
                  !userName.trim() ? 'opacity-40 cursor-not-allowed shadow-none' : ''
                }`}
              >
                <Send className="w-3 h-3" />
                Готово
              </button>
            </div>
          </div>
        ) : (
          <div className="my-2 p-2.5 bg-emerald-100 border-2 border-black text-center text-xs font-black text-emerald-900 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1.5 animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-emerald-800" />
            Ваш результат записан в архив ICL!
          </div>
        )}

        {/* Navigation Action Panel */}
        <div className="flex flex-col gap-2.5 mt-2">
          <button
            onClick={() => {
              sound.playBooster();
              onNextLevel();
            }}
            className="w-full bg-emerald-400 hover:bg-emerald-500 text-black border-3 border-black py-2.5 px-4 font-black uppercase text-sm rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-1 active:translate-y-1 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2"
          >
            <span>🚀</span> СЛЕДУЮЩИЙ УРОВЕНЬ {currentLevel + 1}!
          </button>

          <button
            onClick={() => {
              sound.playBooster();
              onRestart();
            }}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-black border-2 border-black py-2 px-4 font-black uppercase text-xs rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-1 active:translate-y-1 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-black stroke-[3]" />
            Переиграть уровень {currentLevel} 🔄
          </button>

          <button
            onClick={() => {
              sound.playSlide();
              onGoToMenu();
            }}
            className="w-full bg-white hover:bg-gray-100 text-black border-2 border-black py-2 px-4 font-extrabold uppercase text-xs rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-black" />
            Вернуться в Офис
          </button>
        </div>

        <p className="text-center text-[8px] uppercase font-bold text-gray-400 tracking-wider mt-2.5">
          Контроль успешного открытия • Все работает! Лайк!
        </p>
      </motion.div>
    </div>
  );
}
