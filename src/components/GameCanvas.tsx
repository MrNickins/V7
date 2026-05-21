import React, { useEffect, useRef, useState } from 'react';
import { Heart, Trophy, Zap, MapPin, Volume2, VolumeX } from 'lucide-react';
import { 
  Lane, 
  PlayerAction, 
  Obstacle, 
  ObstacleType, 
  Collectible, 
  CollectibleType, 
  ComicBubble,
  CharacterId
} from '../types';
import { sound } from '../utils/sound';

interface GameCanvasProps {
  onTriggerMicroGame: (type: any) => void;
  onGameOver: (score: number, obstacle: ObstacleType) => void;
  onVictory: (score: number, zipCount: number) => void;
  isPaused: boolean;
  zipCount: number;
  setZipCount: React.Dispatch<React.SetStateAction<number>>;
  selectedCharacterId: CharacterId;
  currentLevel: number;
}

export default function GameCanvas({
  onTriggerMicroGame,
  onGameOver,
  onVictory,
  isPaused,
  zipCount,
  setZipCount,
  selectedCharacterId,
  currentLevel
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startHealth = selectedCharacterId === CharacterId.SERGEY ? 4 : 3;

  // Score states
  const [distance, setDistance] = useState(0);
  const [health, setHealth] = useState(startHealth);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [isCoordinatorActive, setIsCoordinatorActive] = useState(false); // Booster invincibility shield
  const [coordinatorTimeLeft, setCoordinatorTimeLeft] = useState(0);
  const [muted, setMuted] = useState(sound.getMutedState());

  // Game values held in refs to prevent closure bugs in continuous animation loop
  const stateRef = useRef({
    distance: 0,
    health: startHealth,
    zipCount: 0,
    playerLane: Lane.MIDDLE,
    currentLaneX: 1.0, // lerped lane offset for smooth horizontal movement
    playerAction: PlayerAction.RUNNING,
    jumpTimer: 0,
    slideTimer: 0,
    stumbleTimer: 0,
    obstacles: [] as Obstacle[],
    collectibles: [] as Collectible[],
    bubbles: [] as ComicBubble[],
    frameCount: 0,
    lastObstacleSpawn: 0,
    lastCollectibleSpawn: 0,
    lastCheckpoint: 0,
    isCoordinatorActive: false,
    coordinatorTimer: 0,
    invincibleTimer: 0, // Flashing recovery timer after hit
    runTime: 0
  });

  // Touch control tracking
  const touchStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    stateRef.current.zipCount = zipCount;
  }, [zipCount]);

  // Handle Mute
  const handleMute = () => {
    const isMuted = sound.toggleMute();
    setMuted(isMuted);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const state = stateRef.current;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') {
        if (state.playerLane > Lane.LEFT) {
          state.playerLane--;
          sound.playSlide();
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') {
        if (state.playerLane < Lane.RIGHT) {
          state.playerLane++;
          sound.playSlide();
        }
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'ц' || e.key === 'Ц' || e.key === ' ') {
        if (state.playerAction === PlayerAction.RUNNING) {
          state.playerAction = PlayerAction.JUMPING;
          state.jumpTimer = 22; // frame duration of jump
          sound.playJump();
          addComicBubble('ВЖУХ JUMP!', state.playerLane);
        }
        e.preventDefault();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') {
        if (state.playerAction === PlayerAction.RUNNING) {
          state.playerAction = PlayerAction.SLIDING;
          state.slideTimer = 20; // frame duration of slide
          sound.playSlide();
          addComicBubble('СЛАЙД!', state.playerLane);
        }
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused]);

  // Touch controls / swipes
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isPaused) return;
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isPaused) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    const state = stateRef.current;

    // Minimum swipe distance
    const threshold = 35;

    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal swipe
      if (dx > threshold && state.playerLane < Lane.RIGHT) {
        state.playerLane++;
        sound.playSlide();
      } else if (dx < -threshold && state.playerLane > Lane.LEFT) {
        state.playerLane--;
        sound.playSlide();
      }
    } else {
      // Vertical swipe
      if (dy < -threshold && state.playerAction === PlayerAction.RUNNING) {
        state.playerAction = PlayerAction.JUMPING;
        state.jumpTimer = 22;
        sound.playJump();
        addComicBubble('ПРЫЖОК!', state.playerLane);
      } else if (dy > threshold && state.playerAction === PlayerAction.RUNNING) {
        state.playerAction = PlayerAction.SLIDING;
        state.slideTimer = 20;
        sound.playSlide();
        addComicBubble('ПОДКАТ!', state.playerLane);
      }
    }
  };

  // Push floating comic exclamation text directly on canvas
  const addComicBubble = (text: string, lane: Lane) => {
    const laneStrings = [60, 200, 340];
    stateRef.current.bubbles.push({
      id: Math.random().toString(),
      text,
      x: laneStrings[lane] + (Math.random() * 40 - 20),
      y: 350 + (Math.random() * 30 - 15),
      duration: 35, // life duration
      color: ['#FBBF24', '#34D399', '#F87171', '#60A5FA'][Math.floor(Math.random() * 4)]
    });
  };

  // Main Canvas Setup and Render Engine Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const state = stateRef.current;

    const render = () => {
      if (isPaused) {
        animId = requestAnimationFrame(render);
        return;
      }

      state.frameCount++;
      state.runTime += 0.016;

      // Increase distance based on player speed
      const baseDistanceStep = 0.45 * speedMultiplier;
      const coordinatorBuff = state.isCoordinatorActive ? 1.3 : 1.0;
      const step = baseDistanceStep * coordinatorBuff;
      state.distance += step;
      setDistance(Math.min(1000, Math.floor(state.distance)));

      // Win Condition check
      if (state.distance >= 1000) {
        sound.playWin();
        onVictory(1000, state.zipCount);
        return;
      }

      // Handling interactive player state timelines (jump, slide, recovery)
      if (state.playerAction === PlayerAction.JUMPING) {
        state.jumpTimer--;
        if (state.jumpTimer <= 0) {
          state.playerAction = PlayerAction.RUNNING;
        }
      } else if (state.playerAction === PlayerAction.SLIDING) {
        state.slideTimer--;
        if (state.slideTimer <= 0) {
          state.playerAction = PlayerAction.RUNNING;
        }
      }

      if (state.stumbleTimer > 0) {
        state.stumbleTimer--;
        state.playerAction = PlayerAction.STUMBLING;
        if (state.stumbleTimer <= 0) {
          state.playerAction = PlayerAction.RUNNING;
        }
      }

      // Recovery flashes
      if (state.invincibleTimer > 0) {
        state.invincibleTimer--;
      }

      // Shield timer
      if (state.isCoordinatorActive) {
        state.coordinatorTimer--;
        setCoordinatorTimeLeft(Math.ceil(state.coordinatorTimer / 60));
        if (state.coordinatorTimer <= 0) {
          state.isCoordinatorActive = false;
          setIsCoordinatorActive(false);
          addComicBubble('КОНЕЦ СВЯЗИ!', state.playerLane);
        }
      }

      // Spawn elements (Obstacles & Collectibles)
      const baseLevelSpeed = 0.0052 + (currentLevel - 1) * 0.001;
      const currentSpeed = baseLevelSpeed + (state.distance / 35000); // gets progressively faster but gentler
      
      // Spawn obstacles with difficulty scaling per level (faster spawn = more obstacles)
      const spawnCooldown = Math.max(
        38, 
        (105 - (currentLevel * 7)) - (state.distance / (12 + currentLevel))
      );
      if (state.frameCount - state.lastObstacleSpawn > spawnCooldown) {
        const lane = Math.floor(Math.random() * 3) as Lane;
        const types = [
          ObstacleType.KETTLE_ON_UPS, 
          ObstacleType.PUNK, 
          ObstacleType.TANGLED_CABLES, 
          ObstacleType.USB_PRINTER
        ];
        // Don't spawn same lane collectibles and obstacles instantly
        const type = types[Math.floor(Math.random() * types.length)];
        state.obstacles.push({ id: Math.random().toString(), type, lane, z: 1.0 });
        state.lastObstacleSpawn = state.frameCount;
      }

      // Spawn collectibles
      if (state.frameCount - state.lastCollectibleSpawn > Math.max(40, 70 - state.distance / 20)) {
        const lane = Math.floor(Math.random() * 3) as Lane;
        const types = [
          CollectibleType.ZIP_BOX, 
          CollectibleType.QR_CODE, 
          CollectibleType.PATCH_CORD
        ];
        // Occasional Coordinator calls
        if (Math.random() < 0.12 && !state.isCoordinatorActive) {
          types.push(CollectibleType.COORDINATOR_CALL);
        }
        const type = types[Math.floor(Math.random() * types.length)];
        
        // Ensure no overlapping lane items
        const isOverlap = state.obstacles.some(o => o.lane === lane && Math.abs(o.z - 1.0) < 0.1);
        if (!isOverlap) {
          state.collectibles.push({ id: Math.random().toString(), type, lane, z: 1.0, collected: false });
          state.lastCollectibleSpawn = state.frameCount;
        }
      }

      // Update Obstacles positions
      state.obstacles = state.obstacles.filter(o => {
        // move closer
        o.z -= currentSpeed;
        
        // Collision boundary check when object reaches player position (z around 0.0)
        if (o.z < 0.12 && o.z > -0.05) {
          const isSameLane = o.lane === state.playerLane;
          if (isSameLane) {
            // Check if player evaded via jump/slide rules
            let hit = true;
            if (o.type === ObstacleType.TANGLED_CABLES && state.playerAction === PlayerAction.JUMPING) {
              hit = false; // jumped over successfully!
              addComicBubble('ПЕРЕПРЫГНУЛ! ✔️', state.playerLane);
            } else if (o.type === ObstacleType.USB_PRINTER && state.playerAction === PlayerAction.SLIDING) {
              hit = false; // slid underneath USB wire!
              addComicBubble('ПРОСКОЛЬЗНУЛ! ✔️', state.playerLane);
            }

            // Coordinator Invincibility shields from all damage
            if (state.isCoordinatorActive) {
              hit = false;
              addComicBubble('ЩИТ КООРДИНАТОРА!🛡️', state.playerLane);
            }

            if (hit && state.invincibleTimer <= 0) {
              // Hit registered!
              sound.playCrash();
              state.health--;
              setHealth(state.health);
              state.stumbleTimer = 18; // stumble animation frames
              state.invincibleTimer = selectedCharacterId === CharacterId.SERGEY ? 120 : 85; // Sergey has longer recovery time
              addComicBubble('ОЙ-ОЙ-ОЙ! 💥', state.playerLane);

              if (state.health <= 0) {
                onGameOver(Math.floor(state.distance), o.type);
                return false;
              }
            }
          }
        }
        return o.z > -0.1; // remove when passed behind camera
      });

      // Update Collectibles positions
      state.collectibles = state.collectibles.filter(c => {
        c.z -= currentSpeed;

        // Coordinator call active magnet effect pulls all collectibles automatically to Sergey's lane
        if (state.isCoordinatorActive && c.z < 0.7 && c.z > 0.05) {
          c.lane = state.playerLane;
        }

        if (!c.collected && c.z < 0.15 && c.z > -0.05) {
          const isSameLane = c.lane === state.playerLane;
          if (isSameLane) {
            c.collected = true;
            sound.playCollect();

            if (c.type === CollectibleType.ZIP_BOX) {
              state.zipCount++;
              setZipCount(state.zipCount);
              addComicBubble('ЗИП ПРИВЕЗЕН! 📦', c.lane);
              // restore one heart up to 3
              if (state.health < 3 && Math.random() < 0.45) {
                state.health++;
                setHealth(state.health);
                addComicBubble('+1 РАБОТОСПОСОБНОСТЬ!', c.lane);
              }
            } else if (c.type === CollectibleType.QR_CODE) {
              addComicBubble('ТСД НАСТРОЕН! 📱', c.lane);
              // score bonus
              state.distance += 45; 
            } else if (c.type === CollectibleType.PATCH_CORD) {
              const bonusMetres = selectedCharacterId === CharacterId.ARTEM ? 50 : 25; // Artem is a network engineer
              addComicBubble(`СЕТЬ ПОДКЛЮЧЕНА! +${bonusMetres}м 🌐`, c.lane);
              state.distance += bonusMetres;
            } else if (c.type === CollectibleType.COORDINATOR_CALL) {
              sound.playBooster();
              state.isCoordinatorActive = true;
              setIsCoordinatorActive(true);
              state.coordinatorTimer = selectedCharacterId === CharacterId.ELENA ? 600 : 360; // Elena has a direct line to TAC coordination
              addComicBubble('УТОЧНЯЮ У КООРДИНАТОРОВ!📞🛡️', c.lane);
            }
          }
        }
        return c.z > -0.1;
      });

      // Clean expired floating bubbles
      state.bubbles = state.bubbles.filter(b => {
        b.duration--;
        return b.duration > 0;
      });

      // RENDER SECTION
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. SKY & DISTANT HORIZON BACKDROP
      ctx.fillStyle = '#C0E5FA'; // Bright daylight sky
      ctx.fillRect(0, 0, canvas.width, 160);

      // Paint some stylized clouds
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 4; i++) {
        const cx = (state.frameCount / 10 + i * 160) % (canvas.width + 100) - 50;
        ctx.beginPath();
        ctx.arc(cx, 40 + i * 10, 18, 0, Math.PI * 2);
        ctx.arc(cx + 15, 36 + i * 10, 24, 0, Math.PI * 2);
        ctx.arc(cx - 15, 42 + i * 10, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw stylized distant mountain skyline/silhouettes
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(0, 160);
      ctx.quadraticCurveTo(100, 100, 200, 160);
      ctx.quadraticCurveTo(300, 80, 400, 160);
      ctx.fill();

      // Draw big LENTA yellow signboard/building in background
      ctx.fillStyle = '#1D4ED8'; // Blue front
      ctx.fillRect(40, 120, 120, 40);
      ctx.fillStyle = '#FBBF24'; // Yellow roof line
      ctx.fillRect(45, 115, 110, 5);
      
      // Paint little sunflower logo placeholder on building
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(100, 138, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(100, 138, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '8px "Inter", sans-serif';
      ctx.fillStyle = 'white';
      ctx.fillText('ЛЕНТА Супермаркет', 60, 155);

      // 2. THE ROAD (PSEUDO-3D PROJECTION LANES)
      const horizonY = 160;
      const roadBottomLeft = -100;
      const roadBottomRight = canvas.width + 100;
      const roadTopLeft = canvas.width / 2 - 30;
      const roadTopRight = canvas.width / 2 + 30;

      // Draw gray asphalt path
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(roadTopLeft, horizonY);
      ctx.lineTo(roadTopRight, horizonY);
      ctx.lineTo(roadBottomRight, canvas.height);
      ctx.lineTo(roadBottomLeft, canvas.height);
      ctx.closePath();
      ctx.fill();

      // Comic-book ink outline edge borders for the highway
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(roadTopLeft, horizonY);
      ctx.lineTo(roadBottomLeft, canvas.height);
      ctx.moveTo(roadTopRight, horizonY);
      ctx.lineTo(roadBottomRight, canvas.height);
      ctx.stroke();

      // Draw scrolling side walks / yellow tiles representing store corridors
      const linesSpeed = (state.frameCount * 0.12) % 1.0;
      
      // Drawing pseudo-3D perspective lane dividers/lines
      ctx.strokeStyle = '#FCD34D'; // Yellow dashed lines
      ctx.lineWidth = 2.5;
      
      const drawPerspectiveLine = (laneRatio: number) => {
        ctx.beginPath();
        for (let j = 0.0; j <= 1.0; j += 0.1) {
          // coordinate alignment
          const zOffset = (j - linesSpeed / 10 + 1.0) % 1.0;
          const factor = zOffset;
          const scaleOffset = 0.12 + factor * 0.88;
          const px = (canvas.width / 2) + laneRatio * 110 * factor;
          const py = horizonY + (canvas.height - horizonY) * factor;

          if (j % 0.2 < 0.1) {
            ctx.lineTo(px, py);
          } else {
            ctx.moveTo(px, py);
          }
        }
        ctx.stroke();
      };

      // Draw left lane separator
      drawPerspectiveLine(-0.43);
      // Draw right lane separator
      drawPerspectiveLine(0.43);

      // Decorative cabling on structural pylons along the street matching the IT theme
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 100);
      ctx.bezierCurveTo(100, 140, 300, 140, 400, 100);
      ctx.stroke();

      // 3. DRAW COLLECTIBLES
      state.collectibles.forEach(c => {
        if (c.collected) return;

        const factor = 1.0 - c.z;
        const scale = 0.15 + factor * 0.85;
        const lanesX = [-145, 0, 145];
        const px = (canvas.width / 2) + lanesX[c.lane] * factor;
        const py = horizonY + (canvas.height - 90 - horizonY) * factor;
        const size = 32 * scale;

        ctx.save();
        ctx.translate(px, py);

        // Highlight backlights for boosters
        if (c.type === CollectibleType.COORDINATOR_CALL) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)'; // Blue halo
          ctx.beginPath();
          ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sketch border outlines matching comics
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2 * scale + 1;

        if (c.type === CollectibleType.ZIP_BOX) {
          // Draw neat yellow cardboard box representing ZIП
          ctx.fillStyle = '#F59E0B'; // Carton brown
          ctx.fillRect(-size/2, -size/2, size, size);
          ctx.strokeRect(-size/2, -size/2, size, size);

          // Draw blue packing tape crossing the box
          ctx.fillStyle = '#2563EB';
          ctx.fillRect(-size/6, -size/2, size/3, size);

          // Write ZIП text
          ctx.fillStyle = 'white';
          ctx.font = `black ${Math.max(6, 9 * scale)}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('ЗИП', 0, size/5);
        }
        else if (c.type === CollectibleType.QR_CODE) {
          // Draw TSD scanning card
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(-size/2, -size/1.5, size, size * 1.3);
          ctx.strokeRect(-size/2, -size/1.5, size, size * 1.3);

          // Draw little barcode grid
          ctx.fillStyle = 'black';
          ctx.fillRect(-size/3, -size/2.2, size * 0.65, size * 0.35);
          ctx.fillStyle = '#10B981'; // Green indicator dot
          ctx.beginPath();
          ctx.arc(size/3.5, size/2, size/8, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = 'black';
          ctx.font = `bold ${Math.max(5, 7 * scale)}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('QR-TSD', 0, -size/8);
        }
        else if (c.type === CollectibleType.PATCH_CORD) {
          // Draw circular network ring matching the comic network setups
          ctx.fillStyle = '#3B82F6';
          ctx.beginPath();
          ctx.arc(0, 0, size/2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'white';
          ctx.font = `9px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('🌐', 0, 3);
        }
        else if (c.type === CollectibleType.COORDINATOR_CALL) {
          // Draw shiny radio transceiver/shield target
          ctx.fillStyle = '#06B6D4';
          ctx.beginPath();
          ctx.arc(0, -size/6, size/1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Spark waves
          ctx.strokeStyle = '#22D3EE';
          ctx.beginPath();
          ctx.arc(0, -size/6, size/1.2, -Math.PI/3, Math.PI/3);
          ctx.stroke();

          ctx.fillStyle = 'white';
          ctx.font = `${Math.max(6, 12 * scale)}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('📞', 0, size/5);
        }

        ctx.restore();
      });

      // 4. DRAW OBSTACLES
      state.obstacles.forEach(o => {
        const factor = 1.0 - o.z;
        const scale = 0.15 + factor * 0.85;
        const lanesX = [-145, 0, 145];
        const px = (canvas.width / 2) + lanesX[o.lane] * factor;
        const py = horizonY + (canvas.height - 90 - horizonY) * factor;
        const size = 38 * scale;

        ctx.save();
        ctx.translate(px, py);

        // Standard Comic black outline stroke
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2 * scale + 1.5;

        if (o.type === ObstacleType.KETTLE_ON_UPS) {
          // Draw black ups block and boiling tea kettle sitting on top
          ctx.fillStyle = '#1E293B'; // UPS box
          ctx.fillRect(-size/1.5, 0, size * 1.3, size/1.2);
          ctx.strokeRect(-size/1.5, 0, size * 1.3, size/1.2);

          // LED dots on UPS
          ctx.fillStyle = '#EF4444'; // Red alarm blinking
          ctx.beginPath();
          ctx.arc(-size/4, size/4, size/12, 0, Math.PI * 2);
          ctx.fill();
          
          // Electric Kettle on top
          ctx.fillStyle = '#EF4444'; // Red body Kettle
          ctx.fillRect(-size/3, -size/1.4, size/1.5, size/1.5);
          ctx.strokeRect(-size/3, -size/1.4, size/1.5, size/1.5);

          // Kettle handle
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 3 * scale;
          ctx.beginPath();
          ctx.arc(size/4, -size/2.5, size/4, -Math.PI/2, Math.PI/2);
          ctx.stroke();

          // Steam cloud warning above
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
          ctx.beginPath();
          ctx.arc(0, -size, size/2, 0, Math.PI*2);
          ctx.fill();

          // Giant crossing Red warning mark
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 4 * scale;
          ctx.beginPath();
          ctx.moveTo(-size/1.2, -size/1.2);
          ctx.lineTo(size/1.2, size/1.2);
          ctx.moveTo(size/1.2, -size/1.2);
          ctx.lineTo(-size/1.2, size/1.2);
          ctx.stroke();
        }
        else if (o.type === ObstacleType.PUNK) {
          // Draw punk caricature: tall purple hair, torn vest, crocs
          // Spiky hair outline
          ctx.fillStyle = '#A855F7'; // Purple spikes
          ctx.beginPath();
          ctx.moveTo(-size/2, -size/1.2);
          ctx.lineTo(0, -size * 1.5);
          ctx.lineTo(size/2, -size/1.2);
          ctx.lineTo(size/3, -size/2);
          ctx.lineTo(-size/3, -size/2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Flesh head
          ctx.fillStyle = '#FFE4E6';
          ctx.beginPath();
          ctx.arc(0, -size/2, size/2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Angry face eyes
          ctx.fillStyle = 'black';
          ctx.fillRect(-size/8, -size/1.8, 2, 2);
          ctx.fillRect(size/8 - 2, -size/1.8, 2, 2);

          // "ПАНКИ ХОЙ" t-shirt body
          ctx.fillStyle = '#111827';
          ctx.fillRect(-size/2, -size/8, size, size/1.5);
          ctx.strokeRect(-size/2, -size/8, size, size/1.5);

          // Text on t-shirt
          ctx.fillStyle = '#EF4444';
          ctx.font = `${Math.max(4, 6 * scale)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('ПАНКИ', 0, size/6);
          ctx.fillText('ХОЙ', 0, size/3);

          // Red crossing warning indicator
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, -size/2, size, 0, Math.PI*2);
          ctx.stroke();
        }
        else if (o.type === ObstacleType.USB_PRINTER) {
          // Network warning printer connected with massive USB plug
          ctx.fillStyle = '#D1D5DB';
          ctx.fillRect(-size/2, -size/4, size, size/2);
          ctx.strokeRect(-size/2, -size/4, size, size/2);

          // Floating USB symbol blocker hanging above
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-size*0.7, -size*0.8);
          ctx.lineTo(size*0.7, -size*0.8);
          ctx.stroke();

          ctx.fillStyle = 'white';
          ctx.font = `${Math.max(7, 10 * scale)}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('🚫 USB', 0, -size/2);
        }
        else if (o.type === ObstacleType.TANGLED_CABLES) {
          // Tangled pile of fibers and wires in red/blue/coils
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(-10 * scale, size/3, 15 * scale, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#3B82F6';
          ctx.beginPath();
          ctx.arc(10 * scale, size/3, 12 * scale, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = 'black';
          ctx.lineWidth = 2 * scale;
          ctx.beginPath();
          ctx.arc(0, size/2, 18 * scale, 0, Math.PI * 2);
          ctx.stroke();

          // Flashing warning arrow jump icon
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.moveTo(0, -size/2);
          ctx.lineTo(-size/4, -size/4);
          ctx.lineTo(size/4, -size/4);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      });

      // 5. DRAW PLAYING CHARACTER (SERGEY THE ICL ENGINEER)
      // Smooth lane lerping calculation
      const targetLaneX = [60, 200, 340][state.playerLane];
      state.currentLaneX += (targetLaneX - state.currentLaneX) * 0.22;

      // Sergey's dynamic vertical jump parabola coordinate
      let playerY = canvas.height - 110;
      if (state.playerAction === PlayerAction.JUMPING) {
        // Jump progress goes from 22 frames to 0
        const progress = (22 - state.jumpTimer) / 11; // 0.0 to 2.0
        const jumpHeight = 85 * (1.0 - Math.pow(progress - 1.0, 2)); // inverted parabola
        playerY -= jumpHeight;
      }

      // Scaling and flickering indicators (recovery phase)
      let shouldDrawPlayer = true;
      if (state.invincibleTimer > 0 && Math.floor(state.invincibleTimer / 4) % 2 === 0) {
        shouldDrawPlayer = false; // short intervals blink
      }

      if (shouldDrawPlayer) {
        ctx.save();
        ctx.translate(state.currentLaneX, playerY);

        // Sub-shadow circle at baseline
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        // Squeeze shadow when jumping high
        const shadowSqueeze = state.playerAction === PlayerAction.JUMPING ? 0.4 : 1.0;
        ctx.ellipse(0, 80, 26, 8 * shadowSqueeze, 0, 0, Math.PI * 2);
        ctx.fill();

        // Safe recovery shield overlay circle
        if (state.isCoordinatorActive) {
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#06B6D4';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 15, 62 + Math.sin(state.frameCount * 0.1) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0; // reset
        }

        // Setup character dimensions based on state Action (Slide is squashed)
        const scaleY = state.playerAction === PlayerAction.SLIDING ? 0.55 : 1.0;
        const scaleX = state.playerAction === PlayerAction.SLIDING ? 1.15 : 1.0;

        // Thick comic outline
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3.5;

        // 5a. JEANS / LEGS
        const pantsColor = selectedCharacterId === CharacterId.SERGEY 
          ? '#2563EB' // Blue jeans
          : selectedCharacterId === CharacterId.ARTEM 
            ? '#EA580C' // Orange cargo
            : '#1E1B4B'; // Elena indigo trousers
        
        ctx.fillStyle = pantsColor; // Blue jeans
        if (state.playerAction === PlayerAction.SLIDING) {
          // Draw legs sliding forward
          ctx.fillRect(-22, 50, 44, 20);
          ctx.strokeRect(-22, 50, 44, 20);
          // sneakers
          ctx.fillStyle = selectedCharacterId === CharacterId.ARTEM ? '#10B981' : '#94A3B8';
          ctx.fillRect(22, 52, 12, 15);
          ctx.strokeRect(22, 52, 12, 15);
        } else {
          // Alternating running legs bounce
          const legSwing = Math.sin(state.frameCount * 0.28) * 16;
          
          // Left Leg
          ctx.fillRect(-15, 45, 10, 30 + (legSwing > 0 ? legSwing * 0.5 : 0));
          ctx.strokeRect(-15, 45, 10, 30 + (legSwing > 0 ? legSwing * 0.5 : 0));
          // Left sneaker
          ctx.fillStyle = selectedCharacterId === CharacterId.ARTEM ? '#10B981' : '#94A3B8';
          ctx.fillRect(-17, 72 + (legSwing > 0 ? legSwing * 0.5 : 0), 12, 10);
          ctx.strokeRect(-17, 72 + (legSwing > 0 ? legSwing * 0.5 : 0), 12, 10);
 
          // Right Leg
          ctx.fillStyle = pantsColor;
          ctx.fillRect(5, 45, 10, 30 + (legSwing < 0 ? -legSwing * 0.5 : 0));
          ctx.strokeRect(5, 45, 10, 30 + (legSwing < 0 ? -legSwing * 0.5 : 0));
          // Right sneaker
          ctx.fillStyle = selectedCharacterId === CharacterId.ARTEM ? '#10B981' : '#94A3B8';
          ctx.fillRect(3, 72 + (legSwing < 0 ? -legSwing * 0.5 : 0), 12, 10);
          ctx.strokeRect(3, 72 + (legSwing < 0 ? -legSwing * 0.5 : 0), 12, 10);
        }

        // 5b. TORSO (THE ICL BLACK T-SHIRT)
        ctx.fillStyle = '#111827'; // Dark graphite/black
        ctx.save();
        ctx.scale(scaleX, scaleY);
        ctx.fillRect(-20, 0, 40, 50);
        ctx.strokeRect(-20, 0, 40, 50);

        // Hand text "ICL" in bold clean white letters
        ctx.fillStyle = 'white';
        ctx.font = 'bold 15px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ICL', 0, 32);
        ctx.restore();

        // 5c. SHOULDER & HANDS
        ctx.fillStyle = '#111827'; // sleeve color
        const handBobLeft = Math.cos(state.frameCount * 0.2) * 8;
        const handBobRight = Math.sin(state.frameCount * 0.2) * 8;

        // Left Arm
        ctx.fillRect(-30, 4, 10, 18);
        ctx.strokeRect(-30, 4, 10, 18);
        ctx.fillStyle = '#FFE4E6'; // skin
        ctx.fillRect(-30, 22, 8, 12 + handBobLeft);
        ctx.strokeRect(-30, 22, 8, 12 + handBobLeft);

        // Right Arm (Hold mobile phone or tool sometimes!)
        ctx.fillStyle = '#111827';
        ctx.fillRect(20, 4, 10, 18);
        ctx.strokeRect(20, 4, 10, 18);
        ctx.fillStyle = '#FFE4E6';
        ctx.fillRect(22, 22, 8, 12 + handBobRight);
        ctx.strokeRect(22, 22, 8, 12 + handBobRight);

        // Draw custom tools based on choice
        if (selectedCharacterId === CharacterId.ELENA) {
          ctx.fillStyle = '#DC2626'; // Red clipboard
          ctx.fillRect(24, 25, 11, 15);
          ctx.strokeRect(24, 25, 11, 15);
          ctx.fillStyle = 'white';
          ctx.fillRect(26, 28, 7, 10);
        } else if (selectedCharacterId === CharacterId.ARTEM) {
          ctx.fillStyle = '#F59E0B'; // Network Tester
          ctx.fillRect(23, 26, 9, 13);
          ctx.strokeRect(23, 26, 9, 13);
          ctx.fillStyle = '#10B981'; // green blinking LED
          ctx.fillRect(26, 28, 3, 3);
        }

        // 5d. HEAD
        ctx.fillStyle = '#FFE4E6'; // Peach-flesh skin tone
        ctx.beginPath();
        ctx.arc(0, -22, 17 * scaleY, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 5e. SMART IT-ENGINEER HAIRCUT & GLASSES
        if (selectedCharacterId === CharacterId.SERGEY) {
          ctx.fillStyle = '#78350F'; // Chestnut brown
          ctx.beginPath();
          ctx.arc(0, -32, 18, Math.PI, 0); // top cap
          ctx.fill();
          ctx.stroke();
          
          ctx.fillRect(-17, -32, 8, 12); // left bangs
          ctx.fillRect(9, -32, 8, 12); // right bangs

          // Simple professional smart glasses
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(-12, -26, 9, 6);
          ctx.strokeRect(3, -26, 9, 6);
          ctx.beginPath();
          ctx.moveTo(-3, -23);
          ctx.lineTo(3, -23);
          ctx.stroke();
        } 
        else if (selectedCharacterId === CharacterId.ARTEM) {
          // Artem: cool dark spikes + baseball reversed cap
          ctx.fillStyle = '#111827'; // Black hair spikes
          ctx.beginPath();
          ctx.moveTo(-16, -32);
          ctx.lineTo(-12, -43);
          ctx.lineTo(-4, -34);
          ctx.lineTo(1, -45);
          ctx.lineTo(6, -34);
          ctx.lineTo(12, -43);
          ctx.lineTo(16, -32);
          ctx.fill();
          ctx.stroke();

          // Cap body
          ctx.fillStyle = '#EF4444'; // Corporate Red Cap
          ctx.beginPath();
          ctx.arc(0, -32, 13, Math.PI, 0);
          ctx.fill();
          ctx.stroke();

          // Cap advisor backwards Left
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(-21, -34, 9, 4);
          ctx.strokeRect(-21, -34, 9, 4);
        }
        else if (selectedCharacterId === CharacterId.ELENA) {
          // Elena: blonde ponytail and professional headset
          ctx.fillStyle = '#D97706'; // Golden yellow hair ponytail
          ctx.beginPath();
          ctx.arc(-16, -18, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, -32, 18, Math.PI, 0); // main hair top
          ctx.fill();
          ctx.stroke();

          ctx.fillRect(-17, -32, 9, 13); // hair bang curves
          ctx.fillRect(8, -32, 9, 13);

          // Headband wrap
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, -22, 18, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();

          // Headset earpad
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(14, -26, 4, 9);
          ctx.strokeRect(14, -26, 4, 9);

          // Headset voice mic wire
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(14, -21);
          ctx.lineTo(4, -15);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 6. DRAW FLOATING COMIC SOUND EXCLAMATIONS
      state.bubbles.forEach(b => {
        ctx.save();
        ctx.translate(b.x, b.y - (35 - b.duration) * 1.5);
        
        // Draw spiked star splash backdrop behind font for a genuine action feel
        ctx.fillStyle = b.color;
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        const spikes = 9;
        const outerRad = 48;
        const innerRad = 28;
        let rot = Math.PI / 2 * 3;
        let cx = 0;
        let cy = 0;
        const stepSpike = Math.PI / spikes;

        ctx.moveTo(0, -outerRad);
        for (let idx = 0; idx < spikes; idx++) {
          cx = Math.cos(rot) * outerRad;
          cy = Math.sin(rot) * outerRad;
          ctx.lineTo(cx, cy);
          rot += stepSpike;

          cx = Math.cos(rot) * innerRad;
          cy = Math.sin(rot) * innerRad;
          ctx.lineTo(cx, cy);
          rot += stepSpike;
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bold comic text centering
        ctx.fillStyle = 'black';
        ctx.font = 'black 11px "Impact", sans-serif';
        // Fallback to Inter uppercase
        if (ctx.font.includes('sans-serif')) {
          ctx.font = 'bold 9px "Inter", sans-serif';
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.text, 0, 0);

        ctx.restore();
      });

      // Keep animation going
      animId = requestAnimationFrame(render);
    };

    // Begin Animation Frame loop
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPaused, speedMultiplier]);

  // Accelerate speed dynamically over distance to increase excitement!
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      const speedStep = selectedCharacterId === CharacterId.ARTEM ? 0.032 : 0.045;
      const maxMultiplier = 1.0 + (currentLevel * 0.15); // Higher levels have a higher peak speed limit
      setSpeedMultiplier(prev => Math.min(maxMultiplier, prev + speedStep));
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, selectedCharacterId, currentLevel]);

  return (
    <div className="w-full max-w-sm mx-auto bg-slate-100 flex flex-col font-sans select-none relative rounded-3xl overflow-hidden border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      
      {/* 1. TOP GAME STATUS BAR */}
      <div className="bg-white border-b-4 border-black p-3.5 flex items-center justify-between z-10">
        
        {/* Quality Health checklist */}
        <div className="flex gap-1.5 items-center">
          <div className="text-[10px] font-black text-slate-500 uppercase leading-none">Качество:</div>
          <div className="flex gap-1">
            {[1, 2, 3].map(h => (
              <Heart
                key={h}
                className={`w-5.5 h-5.5 stroke-[3] transition-colors ${
                  h <= health 
                    ? 'text-red-500 fill-red-500 animate-pulse' 
                    : 'text-slate-300 fill-none'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Mute button & Level Badge */}
        <div className="flex items-center gap-1.5">
          <div className="bg-blue-650 text-white border-2 border-black px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
            УРОВЕНЬ {currentLevel}
          </div>
          <button 
            onClick={handleMute}
            className="p-1.5 bg-slate-50 border-2 border-black rounded-lg hover:bg-slate-100 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-gray-700" /> : <Volume2 className="w-3.5 h-3.5 text-gray-700" />}
          </button>
        </div>

        {/* ZIP score badges */}
        <div className="flex items-center gap-1 bg-amber-50 border-2 border-black px-2 py-1 rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <span className="text-sm">📦</span>
          <span className="text-xs font-black text-amber-950">ЗИП: {zipCount}</span>
        </div>
      </div>

      {/* 2. BOOSTER STATUS GAUGE CONTROL */}
      {isCoordinatorActive && (
        <div className="absolute top-16 left-4 right-4 z-20 bg-cyan-400 text-black border-2 border-black px-3 py-1.5 rounded-xl font-bold text-xs flex items-center justify-between shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] animate-pulse">
          <div className="flex items-center gap-1">
            <Zap className="w-4 h-4 fill-current text-yellow-300 animate-spin" />
            <span>СВЯЗЬ С КООРДИНАТОРОМ (ЩИТ)</span>
          </div>
          <span className="font-black bg-white/40 px-1 py-0.5 rounded text-[10px]">
             {coordinatorTimeLeft} с
          </span>
        </div>
      )}

      {/* 3. CORE INTERACTIVE CANVAS STAGE */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={550}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="w-full h-auto block bg-blue-100 cursor-pointer"
        />

        {/* Overlay instructions overlay box at bottom of track */}
        <div className="absolute bottom-2 left-2 right-2 p-2 bg-black/60 backdrop-blur-xs text-white rounded-xl text-[9px] font-bold text-center pointer-events-none flex justify-around">
           <span>💻 КЛАВИШИ: [A/D] - Влево/Вправо</span>
           <span>•</span>
           <span>[W/S] - Прыжок/Подкат</span>
        </div>
      </div>

      {/* 4. FOOTER RUNNING STATISTICS */}
      <div className="bg-yellow-300 border-t-4 border-black p-3.5 flex justify-between items-center bg-radial">
        
        {/* Progress meters bar */}
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-red-600 fill-current animate-bounce" />
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-amber-950 uppercase tracking-wide">До магазина ЛЕНТА</span>
            <span className="text-lg font-black text-black leading-none">{1000 - distance} м</span>
          </div>
        </div>

        {/* Visual progress bar */}
        <div className="flex-grow max-w-[120px] mx-2 h-3.5 bg-amber-950/20 border-2 border-black rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-emerald-500 border-r-2 border-black transition-all"
            style={{ width: `${(distance / 10) || 0}%` }}
          />
        </div>

        {/* Current score panel */}
        <div className="bg-white border-2 border-black px-2.5 py-1 rounded-xl text-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <div className="text-[8px] font-extrabold text-slate-500 uppercase">Дистанция</div>
          <span className="text-base font-black text-black">{distance} м</span>
        </div>
      </div>
    </div>
  );
}
