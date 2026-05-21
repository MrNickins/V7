export enum GameState {
  MENU = 'MENU',
  COMIC_INTRO = 'COMIC_INTRO',
  PLAYING = 'PLAYING',
  MICRO_GAME = 'MICRO_GAME',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY'
}

export enum CharacterId {
  SERGEY = 'SERGEY',
  ARTEM = 'ARTEM',
  ELENA = 'ELENA'
}

export interface Character {
  id: CharacterId;
  name: string;
  specialization: string;
  description: string;
  avatar: string;
  perkTitle: string;
  perkDescription: string;
  storyIntro: string; // special role story
}

export const CHARACTERS: Character[] = [
  {
    id: CharacterId.SERGEY,
    name: "Сергей",
    specialization: "Сервис-инженер ICL",
    description: "Надёжный эксперт выездной поддержки. Знает регламенты ПНР наизусть, спасает кассы ЛЕНТЫ одной рукой.",
    avatar: "👨‍💻",
    perkTitle: "Защитный Шлем ПНР 🔧",
    perkDescription: "Стартует с 4 жизнями вместо 3. Время реабилитации после аварий увеличено на 30%.",
    storyIntro: "Сергей готовит полный комплект инструментов и флешки с WinPE TAC Edition для выезда на объект ЛЕНТА..."
  },
  {
    id: CharacterId.ARTEM,
    name: "Артём",
    specialization: "Проектировщик Cisco/ICL",
    description: "Молодой сетевой инженер. Обожает обжимать кабели Cat6 и настраивать коммутаторы MikroTik/Cudy.",
    avatar: "🧑‍🔧",
    perkTitle: "Гигабитный Линк 📶",
    perkDescription: "Патч-корды прибавляют +50 метров вместо +25. Скорость игры растёт на 20% медленнее.",
    storyIntro: "Артём загружает свежие чертежи СКС и схемы серверной стойки, чтобы уложить кабели идеально без брака..."
  },
  {
    id: CharacterId.ELENA,
    name: "Елена",
    specialization: "Координатор ТАС ICL",
    description: "Предотвращает любой простой ИТ-инфраструктуры, оперативно согласовывая регламенты и доставку ЗИП.",
    avatar: "👩‍💼",
    perkTitle: "Прямой Созвон ☎️",
    perkDescription: "Длительность звонка координатора (неуязвимость) увеличена до 10 сек (вместо 6 сек). ЗИП повышает щиты.",
    storyIntro: "Елена координирует срочную заявку в чате ТАС, согласовывая акты выполненных работ (АВР) напрямую с заказчиком..."
  }
];

export enum Lane {
  LEFT = 0,
  MIDDLE = 1,
  RIGHT = 2
}

export enum PlayerAction {
  RUNNING = 'RUNNING',
  JUMPING = 'JUMPING',
  SLIDING = 'SLIDING',
  STUMBLING = 'STUMBLING'
}

export enum ObstacleType {
  KETTLE_ON_UPS = 'KETTLE_ON_UPS', // Chaynik on UPS (cross)
  PUNK = 'PUNK',                   // Messy Punk (cross)
  TANGLED_CABLES = 'TANGLED_CABLES', // Messy cables (cross)
  USB_PRINTER = 'USB_PRINTER'       // Router/printer connected via USB (cross)
}

export enum CollectibleType {
  ZIP_BOX = 'ZIP_BOX',             // Spare parts (box with ICL/ZIP)
  QR_CODE = 'QR_CODE',             // TSD config QR (green check helper)
  PATCH_CORD = 'PATCH_CORD',       // Ethernet patch cord
  COORDINATOR_CALL = 'COORDINATOR_CALL' // Coordinator help (invincibility shield)
}

export interface Collectible {
  id: string;
  type: CollectibleType;
  lane: Lane;
  z: number; // 0.0 near player, 1.0 at horizon
  collected: boolean;
}

export interface Obstacle {
  id: string;
  type: ObstacleType;
  lane: Lane;
  z: number; // 0.0 near player, 1.0 at horizon
}

export interface ComicBubble {
  id: string;
  text: string;
  x: number;
  y: number;
  duration: number; // ms to live
  color: string;
}

export interface HighScore {
  name: string;
  score: number;
  date: string;
}

export enum MicroGameType {
  CONNECT_CABLING = 'CONNECT_CABLING', // Connect Ethernet to Printer and not USB
  UPS_SETUP = 'UPS_SETUP',             // Put only PC on UPS, drag Kettle to Trash
  TSD_SCANNER = 'TSD_SCANNER'          // Scan QR Code by holding target over screen
}

export interface MicroGameState {
  type: MicroGameType;
  instructions: string;
  completed: boolean;
  timeLeft: number; // in seconds
}
