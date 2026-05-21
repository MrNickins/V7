import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, BookOpen, AlertCircle, Award, CheckCircle2, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { sound } from '../utils/sound';
import { CharacterId, CHARACTERS } from '../types';

interface ComicStartScreenProps {
  onStartGame: () => void;
  highScores: Array<{ name: string; score: number; date: string }>;
  selectedCharacterId: CharacterId;
  onSelectCharacter: (id: CharacterId) => void;
}

export default function ComicStartScreen({ 
  onStartGame, 
  highScores,
  selectedCharacterId,
  onSelectCharacter
}: ComicStartScreenProps) {
  const [panelIndex, setPanelIndex] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showApkGuide, setShowApkGuide] = useState(false);
  const [muted, setMuted] = useState(sound.getMutedState());

  const toggleMute = () => {
    const isMuted = sound.toggleMute();
    setMuted(isMuted);
  };

  const selectedChar = CHARACTERS.find(c => c.id === selectedCharacterId) || CHARACTERS[0];

  const introPanels = [
    {
      title: `Эпизод 1: Сборы ${selectedChar.name}`,
      narrative: `Рабочие будни специалиста на ПНР.`,
      illustration: (
        <div className="relative w-full h-44 bg-blue-50 border-4 border-black font-sans overflow-hidden flex flex-col justify-between p-3 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="absolute top-2 right-2 px-2 py-0.5 bg-red-600 border-2 border-black text-[10px] text-white uppercase font-bold tracking-wider rounded">Офис ICL</div>
          
          <div className="flex gap-4 items-center mt-3">
            <div className="w-16 h-16 bg-amber-100 border-2 border-black rounded-full flex-shrink-0 flex items-center justify-center relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-3xl">{selectedChar.avatar}</span>
              <div className="absolute bottom-[-4px] bg-black text-white px-1.5 text-[8px] font-bold rounded">ICL</div>
            </div>
            <div>
              <div className="font-extrabold text-sm text-balance text-black">{selectedChar.name}</div>
              <p className="text-[10px] text-gray-700 font-semibold leading-snug">{selectedChar.storyIntro}</p>
            </div>
          </div>

          <div className="bg-white text-black border-2 border-black p-2 rounded-lg text-xs relative max-w-[90%] font-semibold self-start shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="absolute left-3 top-[-8px] w-3 h-3 bg-white border-t-2 border-l-2 border-black rotate-45"></span>
            Так, регламенты готовы, инструменты уложены. Всё по регламенту!
          </div>
        </div>
      )
    },
    {
      title: "Эпизод 2: Входящая заявка",
      narrative: "Звонок от координатора проекта.",
      illustration: (
        <div className="relative w-full h-44 bg-yellow-50 border-4 border-black font-sans overflow-hidden flex flex-col justify-between p-3 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="absolute top-2 right-2 px-2 py-0.5 bg-red-500 border-2 border-black text-[10px] text-white uppercase font-bold tracking-wider rounded animate-pulse">СРОЧНО 🚨</div>

          <div className="flex justify-between items-center mt-3">
            <div className="bg-white text-black border-2 border-black p-2 rounded-lg text-xs relative max-w-[70%] font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              {selectedChar.id === CharacterId.ELENA ? (
                "Елена, у инженеров на объекте возник затык с регламентами! Выдай им срочную координацию, чтобы сдать с первого раза!"
              ) : (
                `${selectedChar.name}, горит заявка! Магазин ЛЕНТА "ВинГараж". Помоги собрать и сдать без ошибок качества!`
              )}
            </div>
            {/* Phone ringing icon with comic vibrations */}
            <div className="w-14 h-14 bg-red-100 border-2 border-black rounded-xl flex items-center justify-center relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-bounce">
              <span className="text-2xl">📱</span>
              <span className="absolute -top-2 -right-2 text-red-650 font-extrabold text-xs animate-ping">ДЗИНЬ!</span>
            </div>
          </div>

          <div className="bg-emerald-400 text-black border-2 border-black py-0.5 px-3 rounded-lg text-xs font-black self-end shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
             Понял! Выдвигаюсь, ЗИП при мне! ✔️
          </div>
        </div>
      )
    },
    {
      title: "Эпизод 3: Модификаторы прохождения",
      narrative: "Уворачивайся от брака на пути!",
      illustration: (
        <div className="relative w-full h-44 bg-orange-50 border-4 border-black font-sans overflow-hidden flex flex-col justify-around p-3 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="grid grid-cols-2 gap-2 text-xs font-bold font-sans">
            <div className="flex items-center gap-1.5 bg-white border-2 border-black p-1.5 rounded shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-red-500 text-base font-black">❌</span>
              <div>
                <p className="text-[10px] leading-tight text-gray-800">Кабель по USB!</p>
                <p className="text-[9px] text-red-600">Только сеть!</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-white border-2 border-black p-1.5 rounded shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-red-500 text-base font-black">❌</span>
              <div>
                <p className="text-[10px] leading-tight text-gray-800">Чайники на ИБП!</p>
                <p className="text-[9px] text-red-600">Запрещено!</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-white border-2 border-black p-1.5 rounded shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-green-500 text-lg">✔️</span>
              <div>
                <p className="text-[10px] leading-tight text-gray-800">Коробки ЗИП</p>
                <p className="text-[9px] text-green-600">Копи детали!</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-white border-2 border-black p-1.5 rounded shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-green-500 text-lg">✔️</span>
              <div>
                <p className="text-[10px] leading-tight text-gray-800">Связь ТАС</p>
                <p className="text-[9px] text-teal-600">Защитный щит!</p>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#FDF9F0] text-slate-900 border-x-4 border-black flex flex-col justify-between py-6 px-4 select-none relative overflow-y-auto">
      {/* Hand drawn comic grid borders */}
      <div className="absolute inset-0 border-8 border-black pointer-events-none rounded-3xl" />

      {/* Comic Header Header */}
      <div className="text-center my-2 relative">
        <div className="inline-block bg-yellow-400 border-4 border-black px-6 py-2 rotate-[-2deg] rounded-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <h1 className="text-2xl font-black tracking-tighter text-black uppercase select-none">
            ICL ЛЕНТА РАННЕР
          </h1>
          <p className="text-[10px] uppercase tracking-wider text-black font-extrabold">
            Беги на заявку • Будь Профи
          </p>
        </div>
        
        {/* Mute toggle button */}
        <button 
          onClick={toggleMute}
          className="absolute right-2 top-2 p-2 bg-white border-2 border-black rounded-lg hover:bg-yellow-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-gray-800" /> : <Volume2 className="w-4 h-4 text-gray-800" />}
        </button>
      </div>

      {/* Main Comic Panel Slider */}
      <div className="my-4 flex-grow flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={panelIndex}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            <div className="bg-white border-4 border-black p-3 rounded-2xl relative shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-center mb-2 border-b-2 border-black pb-1.5">
                <span className="text-xs font-black uppercase text-amber-600">
                  {introPanels[panelIndex].title}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-200 border-2 border-black rounded">
                  Кадр {panelIndex + 1}/3
                </span>
              </div>
              
              <p className="text-xs mb-3 font-semibold text-gray-800 italic">
                {introPanels[panelIndex].narrative}
              </p>

              {introPanels[panelIndex].illustration}

              {/* Navigation inside Comic Panels */}
              <div className="flex justify-between mt-4">
                <button
                  disabled={panelIndex === 0}
                  onClick={() => {
                    sound.playSlide();
                    setPanelIndex(prev => prev - 1);
                  }}
                  className={`px-3 py-1 border-2 border-black text-xs font-extrabold rounded-md shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                    panelIndex === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' : 'bg-white hover:bg-gray-100'
                  }`}
                >
                  Назад
                </button>
                <div className="flex gap-1 items-center">
                  {[0, 1, 2].map(dot => (
                    <div
                      key={dot}
                      onClick={() => setPanelIndex(dot)}
                      className={`w-2.5 h-2.5 rounded-full border border-black cursor-pointer transition-colors ${
                        dot === panelIndex ? 'bg-yellow-400' : 'bg-white'
                      }`}
                    />
                  ))}
                </div>
                {panelIndex < 2 ? (
                  <button
                    onClick={() => {
                      sound.playSlide();
                      setPanelIndex(prev => prev + 1);
                    }}
                    className="px-3 py-1 bg-yellow-300 hover:bg-yellow-400 border-2 border-black text-xs font-extrabold rounded-md shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1"
                  >
                    Далее <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="w-16" /> /* spacer */
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* CHARACTER SELECTION DECK */}
      <div className="my-3 bg-[#1E293B] text-white border-4 border-black p-3.5 rounded-2xl shadow-[5px_5px_0px_0px_rgba(225,29,72,1)] relative font-sans">
        <div className="absolute top-[-11px] left-4 bg-red-600 border-2 border-black text-white px-2.5 py-0.5 text-[9px] font-black uppercase rounded tracking-wider shadow-[1px_1px_0px_0px_black]">
          ВЫБЕРИ ГЕРОЯ ICL
        </div>

        <div className="grid grid-cols-3 gap-2 mt-2">
          {CHARACTERS.map(char => {
            const isSelected = char.id === selectedCharacterId;
            return (
              <button
                key={char.id}
                onClick={() => {
                  sound.playCollect();
                  onSelectCharacter(char.id);
                }}
                className={`p-2 rounded-xl border-3 flex flex-col items-center justify-between text-center transition-all cursor-pointer relative ${
                  isSelected 
                    ? 'bg-yellow-400 border-black text-black scale-102 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                    : 'bg-slate-800 border-slate-700 text-slate-350 hover:bg-slate-750'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-[-7px] right-2 bg-red-600 text-white px-1 text-[7px] font-black rounded uppercase tracking-wider">
                    PRO
                  </span>
                )}
                <span className="text-2xl mb-1">{char.avatar}</span>
                <span className="text-[10px] font-extrabold leading-none uppercase truncate w-full">{char.name}</span>
                <span className={`text-[7.5px] leading-tight font-bold mt-1 max-w-full truncate ${
                  isSelected ? 'text-slate-800' : 'text-slate-450'
                }`}>
                  {char.specialization.replace(' ICL', '')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected character description & specific perk power gauge */}
        <div className="mt-2.5 bg-slate-955/70 p-2.5 rounded-xl border-2 border-slate-800 text-[10px] leading-snug">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className="text-yellow-400 font-extrabold uppercase">Навык:</span>
            <span className="text-[8px] text-white bg-red-650 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
              {selectedChar.perkTitle}
            </span>
          </div>
          <p className="text-slate-300 font-medium leading-relaxed">{selectedChar.perkDescription}</p>
        </div>
      </div>

      {/* Big Action Buttons */}
      <div className="flex flex-col gap-3 my-2 w-full">
        <button
          onClick={() => {
            sound.playBooster();
            sound.startMusic();
            onStartGame();
          }}
          className="w-full bg-emerald-400 hover:bg-emerald-500 text-black border-4 border-black py-4.5 px-6 font-black text-xl tracking-wide uppercase rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-3 cursor-pointer"
        >
          <Play className="w-7 h-7 fill-current text-black" />
          ПОБЕЖАТЬ НА ЗАЯВКУ!
        </button>

        <div className="grid grid-cols-2 gap-3 w-full animate-fade-in">
          <button
            onClick={() => {
              sound.playSlide();
              setShowInstructions(true);
            }}
            className="bg-white hover:bg-yellow-100 text-black border-2 border-black py-2.5 px-4 font-black text-[10px] uppercase rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-black" />
            Как играть
          </button>
          
          <button
            onClick={() => {
              sound.playSlide();
              setShowApkGuide(true);
            }}
            className="bg-rose-50 hover:bg-rose-100 text-rose-950 border-2 border-black py-2.5 px-4 font-black text-[10px] uppercase rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="text-black">📱</span> Инструкция APK
          </button>
        </div>

        <div className="bg-amber-100 border-2 border-black py-2 px-3 text-center rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-center">
          <div className="text-[9px] font-black uppercase text-amber-800 tracking-wider">Рекорд офисного архива ICL</div>
          <div className="text-xs font-black text-black">
            {highScores.length > 0 ? `${highScores[0].score} м` : "0 м"}
          </div>
        </div>
      </div>

      {/* Instruction Overlays */}
      <AnimatePresence>
        {showInstructions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 font-sans"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white border-4 border-black rounded-3xl p-5 max-w-sm w-full relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex items-center gap-2 mb-3 border-b-4 border-black pb-2">
                <AlertCircle className="w-6 h-6 text-yellow-500 stroke-[3]" />
                <h3 className="text-lg font-black uppercase tracking-tight">Регламент Прохождения</h3>
              </div>

              <div className="text-xs space-y-3 font-semibold text-gray-800 overflow-y-auto max-h-80 pr-1">
                <p className="font-extrabold text-amber-700">Твоя цель: Добежать до супермаркета ЛЕНТА (1000 метров) и сдать смонтированное оборудование без ошибок качества!</p>
                
                <div className="border-l-4 border-emerald-500 pl-2 space-y-1">
                  <div className="font-black text-emerald-700">Жесты и Управление:</div>
                  <ul className="list-disc pl-4 space-y-0.5 font-bold">
                    <li>Свайп влево / вправо (или стрелки 💻/клавиши A,D): Смена полосы</li>
                    <li>Свайп вверх (или стрелка Вверх 💻/Space/W): Прыжок</li>
                    <li>Свайп вниз (или стрелка Вниз 💻/S): Сесть / Слайд</li>
                  </ul>
                </div>

                <div className="border-l-4 border-red-500 pl-2 space-y-1">
                  <div className="font-black text-red-700">Опасные Объекты (❌ снижают здоровье):</div>
                  <ul className="list-none space-y-1">
                    <li className="flex items-start gap-1">❌ <span><strong className="text-black">Электрочайник на ИБП</strong> — запрещено подключать бытовую технику!</span></li>
                    <li className="flex items-start gap-1">❌ <span><strong className="text-black">Панк в дырявых шортах</strong> — мешает нормальной коммуникации!</span></li>
                    <li className="flex items-start gap-1">❌ <span><strong className="text-black">Кабели к принтеру по USB</strong> — только по сети!</span></li>
                    <li className="flex items-start gap-1">❌ <span><strong className="text-black">Спутанные кабели</strong> — враг профессионального монтажа!</span></li>
                  </ul>
                </div>

                <div className="border-l-4 border-blue-500 pl-2 space-y-1">
                  <div className="font-black text-blue-700">Полезные Бонусы (✔️ собирай их):</div>
                  <ul className="list-none space-y-1">
                    <li className="flex items-start gap-1">📦 <span><strong className="text-teal-900">Коробка ЗИП</strong> — восстанавливает здоровье и дает детали!</span></li>
                    <li className="flex items-start gap-1">📱 <span><strong className="text-teal-900">Запрос координатора</strong> — временный щит (неуязвимость) и магнит!</span></li>
                    <li className="flex items-start gap-1">🖼️ <span><strong className="text-teal-900">QR-Код (ТСД)</strong> — ускоряет заполнение акта и бег!</span></li>
                  </ul>
                </div>

                <p className="bg-yellow-100 p-2 border-2 border-black rounded text-[10px] leading-tight font-bold">
                   С каждым уровнем сложность возрастает! Препятствия движутся быстрее, а плотность бракованных элементов увеличивается. Проверь свои рефлексы!
                </p>
              </div>

              <button
                onClick={() => {
                  sound.playSlide();
                  setShowInstructions(false);
                }}
                className="w-full mt-4 bg-yellow-400 hover:bg-yellow-500 text-black border-2 border-black py-2 px-4 rounded-xl font-extrabold text-sm uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
              >
                Всё понятно, закрыть!
              </button>
            </motion.div>
          </motion.div>
        )}
        {showApkGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 font-sans"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-slate-900 text-white border-4 border-black rounded-3xl p-5 max-w-sm w-full relative shadow-[8px_8px_0px_0px_rgba(225,29,72,1)]"
            >
              <div className="flex items-center gap-2 mb-3 border-b-4 border-black pb-2">
                <span className="text-xl">📱</span>
                <h3 className="text-sm font-black uppercase tracking-tight text-white">Веб-сборка APK без ПК</h3>
              </div>

              <div className="text-[10px] space-y-3 font-medium text-slate-300 overflow-y-auto max-h-80 pr-1">
                <p className="font-bold text-yellow-400">
                  Если сторонние автоматические конвертеры и PWABuilder не подходят, вот 2 лучших 100% онлайн-метода создать APK без кода и без установки программ через визуальные конструкторы:
                </p>
                
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-extrabold text-[#EF4444] block uppercase text-[9px]">Метод 1: Kodular (Рекомендуемый)</span>
                  <p className="text-[9.5px] leading-relaxed text-slate-350">
                    Удобный онлайн-конструктор приложений на русском языке. Работает в браузере:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-300 text-[9px] leading-normal font-sans">
                    <li>Войдите на <strong className="text-white">c.kodular.io</strong> и создайте пустой проект.</li>
                    <li>Перетащите компонент <strong className="text-emerald-400">Web Viewer</strong> на экран телефона.</li>
                    <li>В настройках компонента справа вставьте URL игры в поле <strong className="text-yellow-400">Home URL</strong>.</li>
                    <li>Сверху нажмите <strong className="text-white">Export &gt; Android App (.apk)</strong>. Конструктор соберет APK в облаке и даст QR-код на скачивание!</li>
                  </ol>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-extrabold text-[#EF4444] block uppercase text-[9px]">Метод 2: MIT App Inventor</span>
                  <p className="text-[9.5px] leading-relaxed text-slate-350">
                    Стабильная бесплатная веб-среда для создания Android приложений:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-300 text-[9px] leading-normal font-sans">
                    <li>Перейдите на <strong className="text-white">ai2.appinventor.mit.edu</strong>.</li>
                    <li>Добавьте элемент <strong className="text-emerald-400">WebViewer</strong> на центральный экран.</li>
                    <li>Укажите URL предпросмотра на этой игре в поле <strong className="text-yellow-400">Home URL</strong>.</li>
                    <li>Сверху выберите <strong className="text-white">Build &gt; App (provide QR code for .apk)</strong> для мгновенного скачивания!</li>
                  </ol>
                </div>

                <div className="bg-slate-955/50 p-2 rounded-xl border border-slate-850">
                  <p className="text-[9px] text-slate-400 font-sans leading-relaxed">
                    💡 Ссылку на запущенную игру можно скопировать прямо из адресной строки вашего текущего предпросмотра в браузере.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  sound.playSlide();
                  setShowApkGuide(false);
                }}
                className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white border-2 border-black py-2.5 px-4 rounded-xl font-extrabold text-xs uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
              >
                Понятно, спасибо!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
