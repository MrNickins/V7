import { useState, useEffect } from 'react';
import { GameState, ObstacleType, CharacterId, CHARACTERS } from './types';
import ComicStartScreen from './components/ComicStartScreen';
import GameCanvas from './components/GameCanvas';
import GameOverModal from './components/GameOverModal';
import VictoryScreen from './components/VictoryScreen';
import { sound } from './utils/sound';
import { Shield, Award, ClipboardCheck, BookOpen, Heart, Landmark, CheckSquare, Sparkles } from 'lucide-react';

interface Leader {
  name: string;
  score: number;
  date: string;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [selectedCharacterId, setSelectedCharacterId] = useState<CharacterId>(CharacterId.SERGEY);
  const [score, setScore] = useState(0);
  const [zipCount, setZipCount] = useState(0);
  const [selectedObstacle, setSelectedObstacle] = useState<ObstacleType | null>(null);
  
  // Custom Level state
  const [currentLevel, setCurrentLevel] = useState<number>(() => {
    const saved = localStorage.getItem('icl_lenta_runner_level');
    return saved ? parseInt(saved, 10) : 1;
  });

  // Save level whenever it changes
  useEffect(() => {
    localStorage.setItem('icl_lenta_runner_level', currentLevel.toString());
  }, [currentLevel]);

  // Leaderboard lists
  const [highScores, setHighScores] = useState<Leader[]>([]);

  // Load Leaderboards upon mounting
  useEffect(() => {
    const saved = localStorage.getItem('icl_lenta_runner_scores');
    if (saved) {
      setHighScores(JSON.parse(saved));
    } else {
      // Default mock highscore items to prevent empty scoreboard
      const defaults: Leader[] = [
        { name: 'Сергей ICL', score: 980, date: '21.05.2026' },
        { name: 'Елена (Коорд)', score: 720, date: '20.05.2026' },
        { name: 'Директор Ленты', score: 550, date: '19.05.2026' },
        { name: 'Артем ICL', score: 410, date: '18.05.2026' }
      ];
      localStorage.setItem('icl_lenta_runner_scores', JSON.stringify(defaults));
      setHighScores(defaults);
    }
  }, []);

  // Save leaderboards
  const saveHighScore = (name: string) => {
    const newRecord: Leader = {
      name: name || 'Инженер',
      score: 1000, // Reaching victory always gives 1000m
      date: new Date().toLocaleDateString('ru-RU')
    };
    
    const updated = [...highScores, newRecord]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    setHighScores(updated);
    localStorage.setItem('icl_lenta_runner_scores', JSON.stringify(updated));
  };

  const handleStartGame = () => {
    setScore(0);
    setZipCount(0);
    setSelectedObstacle(null);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (finalMeters: number, obstacle: ObstacleType) => {
    setScore(finalMeters);
    setSelectedObstacle(obstacle);
    setGameState(GameState.GAME_OVER);
    
    // Save record if higher than existing
    const isNewPersonalBest = highScores.length === 0 || finalMeters > highScores[0].score;
    if (isNewPersonalBest) {
      const updated = [
        { name: 'Вы (Рекорд)', score: finalMeters, date: new Date().toLocaleDateString('ru-RU') },
        ...highScores.filter(s => s.name !== 'Вы (Рекорд)')
      ].sort((a, b) => b.score - a.score).slice(0, 5);
      
      setHighScores(updated);
      localStorage.setItem('icl_lenta_runner_scores', JSON.stringify(updated));
    }
  };

  const handleVictory = (finalMeters: number, finalZip: number) => {
    setScore(finalMeters);
    setZipCount(finalZip);
    setGameState(GameState.VICTORY);
  };

  const handleNextLevel = () => {
    setCurrentLevel(prev => prev + 1);
    handleStartGame();
  };

  const maxScore = highScores.length > 0 ? highScores[0].score : 0;

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-gray-100 flex items-center justify-center p-0 md:p-6 overflow-x-hidden">
      
      {/* Dynamic desktop structure grid layout */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: GUIDELINES & CHEAT SHEETS (Only visible on wide desktop) */}
        <div className="hidden lg:block lg:col-span-3 bg-slate-800 border-3 border-black p-4 rounded-3xl shadow-[5px_5px_0px_0px_rgba(251,191,36,1)] text-xs text-slate-300">
          
          {/* Active specialist profile panel */}
          {(() => {
            const activeChar = CHARACTERS.find(c => c.id === selectedCharacterId) || CHARACTERS[0];
            return (
              <div className="mb-4 bg-slate-900/80 p-3 rounded-2xl border-2 border-black flex flex-col gap-2 relative font-sans">
                <span className="absolute top-[-9px] left-3 bg-red-600 border border-black text-white px-1.5 py-0.5 text-[8px] font-black uppercase rounded">
                  Дежурный Специалист ICL
                </span>
                
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-4xl bg-slate-800 p-1.5 rounded-xl border border-slate-700">{activeChar.avatar}</span>
                  <div>
                    <h3 className="font-extrabold text-white text-sm uppercase leading-tight">{activeChar.name}</h3>
                    <p className="text-[9px] text-slate-400 font-bold">{activeChar.specialization}</p>
                  </div>
                </div>

                <div className="border-t border-slate-700 pt-2 mt-1">
                  <span className="text-[8.5px] font-bold text-yellow-400 uppercase tracking-wider block mb-0.5">Встроенный навык:</span>
                  <p className="text-[10.5px] text-white font-black leading-tight">{activeChar.perkTitle}</p>
                  <p className="text-[10px] text-slate-300 mt-1 leading-normal">{activeChar.perkDescription}</p>
                </div>
              </div>
            );
          })()}

          <div className="flex items-center gap-2 border-b-2 border-black pb-2 mb-3">
            <ClipboardCheck className="w-5 h-5 text-yellow-500" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Памятка Инженера</h2>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-700">
              <span className="text-[10px] font-black uppercase text-yellow-400 block mb-1">Монтаж касс ЛЕНТА:</span>
              <p className="leading-relaxed">
                Отчеты о выгрузке ОС проверяются координатором. Безответственные действия ведут к отклонению акта.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-red-400 block">Запрещено ❌:</span>
              <ul className="space-y-1.5 list-none font-semibold">
                <li className="flex items-start gap-1">
                  <span>🔴</span> <span>Чайники на ИБП</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🔴</span> <span>Принтеры по USB</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🔴</span> <span>Кабельный хаос</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-emerald-400 block">Разрешено ✔️:</span>
              <ul className="space-y-1.5 list-none font-semibold">
                <li className="flex items-start gap-1">
                  <span>🟢</span> <span>Связь с Координатором</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🟢</span> <span>Сетевые принтеры по LAN</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🟢</span> <span>Заполнение Актов</span>
                </li>
              </ul>
            </div>

            <div className="text-[10px] bg-yellow-400/10 border border-yellow-400/30 text-yellow-300 p-2 rounded-lg text-center font-bold">
               «Все работает! Лайк!» — Главный девиз сдачи ЛЕНТЕ.
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: ACTIVE SMARTPHONE GAME VIEWPORT */}
        <div className="lg:col-span-6 flex justify-center w-full">
          <div className="relative w-full max-w-sm">
            {/* Retro frame effect decorations */}
            <div className="absolute inset-x-0 top-[-8px] h-2 bg-yellow-400 rounded-t-xl z-20 hidden md:block border-t-2 border-black" />
            
            {/* Core Router */}
            {gameState === GameState.MENU && (
              <ComicStartScreen 
                onStartGame={handleStartGame} 
                highScores={highScores} 
                selectedCharacterId={selectedCharacterId}
                onSelectCharacter={setSelectedCharacterId}
              />
            )}

            {gameState === GameState.PLAYING && (
              <GameCanvas
                onTriggerMicroGame={() => {}}
                onGameOver={handleGameOver}
                onVictory={handleVictory}
                isPaused={false}
                zipCount={zipCount}
                setZipCount={setZipCount}
                selectedCharacterId={selectedCharacterId}
                currentLevel={currentLevel}
              />
            )}

            {gameState === GameState.GAME_OVER && (
              <GameOverModal
                score={score}
                maxScore={maxScore}
                zipCollected={zipCount}
                obstacleType={selectedObstacle}
                onRestart={handleStartGame}
                onGoToMenu={() => setGameState(GameState.MENU)}
              />
            )}

            {gameState === GameState.VICTORY && (
              <VictoryScreen
                score={score}
                zipCollected={zipCount}
                maxScore={maxScore}
                onRestart={handleStartGame}
                onGoToMenu={() => setGameState(GameState.MENU)}
                onSaveScore={saveHighScore}
                currentLevel={currentLevel}
                onNextLevel={handleNextLevel}
              />
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: HIGH SCORES (Only visible on wide desktop) */}
        <div className="hidden lg:col-span-3 bg-slate-800 border-3 border-black p-4 rounded-3xl shadow-[5px_5px_0px_0px_rgba(52,211,153,1)]">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2 mb-3">
            <Award className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Офисный архив ICL</h2>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-extrabold text-[#94A3B8] uppercase block mb-1">Таблица рекордов выдачи:</span>
            
            <div className="space-y-1.5">
              {highScores.map((h, i) => (
                <div 
                  key={i} 
                  className={`flex justify-between items-center p-2 rounded-lg border font-bold text-xs ${
                    i === 0 
                      ? 'bg-yellow-400/10 border-yellow-400 text-yellow-300' 
                      : 'bg-slate-900/40 border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] bg-slate-700 text-white w-4 h-4 flex items-center justify-center rounded-full font-black">
                      {i + 1}
                    </span>
                    <span className="truncate max-w-[90px]">{h.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold">{h.score} м</div>
                    <div className="text-[8px] text-gray-500 font-medium">{h.date}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-2 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-[11px] font-bold text-emerald-300 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Доберись до 1000 метров для успешной сдачи!</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
