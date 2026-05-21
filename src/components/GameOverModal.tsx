import { motion } from 'motion/react';
import { RefreshCw, Home, Skull, AlertOctagon } from 'lucide-react';
import { ObstacleType } from '../types';
import { sound } from '../utils/sound';

interface GameOverModalProps {
  score: number;
  maxScore: number;
  zipCollected: number;
  obstacleType: ObstacleType | null;
  onRestart: () => void;
  onGoToMenu: () => void;
}

export default function GameOverModal({
  score,
  maxScore,
  zipCollected,
  obstacleType,
  onRestart,
  onGoToMenu
}: GameOverModalProps) {
  
  // Custom comic narrative explanation depending on what the player hit
  const getFailureComic = () => {
    switch (obstacleType) {
      case ObstacleType.KETTLE_ON_UPS:
        return {
          title: "Перегрузка ИБП! ❌",
          desc: "Вы подключили электрический чайник к разъему источника бесперебойного питания (ИБП).",
          moral: "Запрещено подключать принтеры, чайники и бытовую технику к ИБП! Защищайте исключительно ПК администратора и монитор.",
          bubbleText: "Ой-ой! Чайник закипел, а касса Ленты вырубилась!",
          avatar: "🫖🔌"
        };
      case ObstacleType.PUNK:
        return {
          title: "Проблемы с коммуникацией! ❌",
          desc: "Вы решили вступить в спор с подозрительными посторонними людьми в магазине.",
          moral: "Не пытайтесь решать проблемы силой. Помните: «Я уточню у координаторов, кто может помочь решить вашу проблему!» Будьте вежливым инженером.",
          bubbleText: "Панки-хой, а у меня акт не подписан! Что делать?!",
          avatar: "🧟‍♂️"
        };
      case ObstacleType.USB_PRINTER:
        return {
          title: "Принтер подключен по USB! ❌",
          desc: "Вы подключили сетевой принтер напрямую через USB-шнур.",
          moral: "Принтер подключается только по сети через Ethernet кабель! Никаких USB-подключений без согласования.",
          bubbleText: "Компьютер директора не видит принтер! Директор в гневе!",
          avatar: "🖨️🔌"
        };
      case ObstacleType.TANGLED_CABLES:
        return {
          title: "Спутанные провода! ❌",
          desc: "Вы зацепились за паутину неуложенных кабелей в серверном шкафу.",
          moral: "Аккуратный монтаж и маркировка кабелей (MikroTik, Cudy) в серверном шкафу обязательны для сдачи отчета!",
          bubbleText: "Я запутался в проводах и выдернул кабель СКС!",
          avatar: "🧥🕷️"
        };
      default:
        return {
          title: "Отчет отклонен! ❌",
          desc: "Непредвиденное нарушение регламента при монтаже оборудования.",
          moral: "Всегда согласовывайте действия с Вашим координатором ICL и держите ЗИП готовым к интеграции.",
          bubbleText: "Отчет не принят в системе контроля! Придётся переделать.",
          avatar: "📋🤖"
        };
    }
  };

  const failureDetails = getFailureComic();

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans select-none overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white text-slate-900 border-4 border-black w-full max-w-sm rounded-[32px] p-5 relative shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between my-auto"
      >
        {/* Big Alert Red Flag */}
        <div className="absolute top-[-20px] left-1/2 transform -translate-x-1/2 bg-red-600 border-4 border-black text-white px-5 py-1.5 rounded-xl font-black uppercase text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5">
          <Skull className="w-4 h-4 fill-current" />
          ОТЧЕТ ОТКЛОНЕН!
        </div>

        {/* Comic Illustration Box */}
        <div className="mt-4 border-4 border-black rounded-2xl bg-orange-50 overflow-hidden relative p-3 flex flex-col justify-between h-44 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] bg-red-100 border-2 border-black text-red-800 font-extrabold px-1.5 py-0.5 rounded">
              {failureDetails.title}
            </span>
            <span className="text-4xl">{failureDetails.avatar}</span>
          </div>

          {/* Dialog Bubble */}
          <div className="bg-white border-2 border-black p-1.5 rounded-lg text-[10px] font-bold leading-tight relative mt-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="absolute bottom-[-6px] right-4 w-2.5 h-2.5 bg-white border-b-2 border-r-2 border-black rotate-45" />
            "{failureDetails.bubbleText}"
          </div>

          <div className="text-[9px] bg-white border border-black p-1 rounded font-semibold text-gray-700 leading-snug">
             {failureDetails.desc}
          </div>
        </div>

        {/* Educational Section / Comic Info box */}
        <div className="my-4 p-3 bg-amber-50 border-2 border-black rounded-xl text-xs font-bold text-gray-800 leading-relaxed shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <span className="text-red-600 uppercase font-black tracking-wide block mb-1">💡 Как нужно было делать:</span>
          {failureDetails.moral}
        </div>

        {/* Numeric stats section */}
        <div className="grid grid-cols-2 gap-2 text-center py-1">
          <div className="bg-slate-50 border-2 border-black rounded-xl p-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="text-[9px] font-black text-gray-500 uppercase">Дистанция</div>
            <div className="text-lg font-black text-black">{score} м</div>
          </div>
          <div className="bg-slate-50 border-2 border-black rounded-xl p-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="text-[9px] font-black text-gray-500 uppercase">Собрано ЗИП</div>
            <div className="text-lg font-black text-emerald-600">📦 {zipCollected}</div>
          </div>
        </div>

        {/* Best Highscore notice */}
        <div className="text-center font-extrabold text-[10px] text-gray-500 uppercase my-2">
          🏆 Личный рекорд: <span className="text-black font-black">{maxScore} метров</span>
        </div>

        {/* Interaction Action Panel */}
        <div className="flex flex-col gap-2.5 mt-2">
          <button
            onClick={() => {
              sound.playBooster();
              onRestart();
            }}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-black border-3 border-black py-2.5 px-4 font-black uppercase text-sm rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-1 active:translate-y-1 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-black stroke-[3]" />
            Начать заново 🏃‍♂️💨
          </button>

          <button
            onClick={() => {
              sound.playSlide();
              onGoToMenu();
            }}
            className="w-full bg-white hover:bg-gray-100 text-black border-2 border-black py-2 px-4 font-extrabold uppercase text-xs rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-gray-900" />
            Выйти в Офис (Меню)
          </button>
        </div>

        <p className="text-center text-[8px] uppercase font-bold text-gray-400 tracking-wider mt-3">
          «Самостоятельные решения инженера на объекте могут быть отклонены»
        </p>
      </motion.div>
    </div>
  );
}
