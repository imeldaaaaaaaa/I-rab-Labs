"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { expectedAnswer, learningQuestions, type LearningExercise } from '@/data/curriculum';

type GameSound = 'dice' | 'correct' | 'wrong' | 'ladder' | 'snake' | 'win' | 'turn';
type Props = { onSound?: (sound: GameSound) => void };
type AnswerField = 'kind' | 'wordClass' | 'definiteness' | 'number' | 'state' | 'sign' | 'position' | 'full';
type Level = { title: string; focus: string; topics: string[]; field: AnswerField };
type Question = {
  tile: number;
  level: number;
  levelTitle: string;
  topic: string;
  prompt: string;
  sentence: string;
  translation: string;
  token: string;
  options: string[];
  correct: string;
  explanation: string;
  fullIrab: string;
  hint: string;
};
type Player = { id: number; name: string; position: number; score: number; color: string };
type Link = { from: number; to: number };

const LEVELS: Level[] = [
  { title: 'Mengenal Kalimah', focus: 'Isim · Fi‘il · Huruf', topics: [], field: 'kind' },
  { title: 'Mu‘rab & Mabnī', focus: 'Perubahan akhir kata', topics: [], field: 'wordClass' },
  { title: 'Ma‘rifah & Nakirah', focus: 'Kejelasan isim', topics: [], field: 'definiteness' },
  { title: 'Bentuk Isim', focus: 'Mufrad · Mutsanna · Jamak', topics: [], field: 'number' },
  { title: 'Status I‘rab', focus: 'Marfū‘ · Manṣūb · Majrūr · Majzūm', topics: [], field: 'state' },
  { title: 'Tanda I‘rab', focus: 'Tanda asli dan cabang', topics: [], field: 'sign' },
  { title: 'Jumlah Ismiyyah', focus: 'Mubtada’ · Khabar · Kāna · Inna', topics: ['Mubtada’ dan khabar', 'Khabar mufrad, jumlah, syibh jumlah', 'Khabar muqaddam dan mubtada’ mu’akhkhar', 'Kāna wa akhawātuhā', 'Inna wa akhawātuhā'], field: 'position' },
  { title: 'Jumlah Fi‘liyyah', focus: 'Fi‘il · Fā‘il · Maf‘ūl', topics: ['Fi‘il māḍī, muḍāri‘, amr', 'Fā‘il dan nā’ib al-fā‘il', 'Maf‘ūl bih', 'Maf‘ūl muṭlaq, li-ajlih, fīh'], field: 'position' },
  { title: 'Tawābi & Idhafah', focus: 'Na‘t · ‘Aṭaf · Taukīd · Badal', topics: ['Na‘t dan man‘ūt', '‘Aṭaf dan ma‘ṭūf', 'Taukīd', 'Badal', 'Muḍāf dan muḍāf ilaih'], field: 'position' },
  { title: 'Analisis I‘rab Lanjutan', focus: 'Analisis fungsi, status, dan tanda', topics: ['Huruf jar dan isim majrūr', 'Fi‘il muḍāri‘ manṣūb', 'Fi‘il muḍāri‘ majzūm', 'Ḥāl dan tamyīz', 'Istitsnā’ dan munādā'], field: 'full' },
];

const LADDERS: Link[] = [
  { from: 3, to: 21 }, { from: 8, to: 30 }, { from: 27, to: 46 },
  { from: 42, to: 63 }, { from: 58, to: 77 }, { from: 71, to: 91 },
];
const SNAKES: Link[] = [
  { from: 17, to: 7 }, { from: 35, to: 14 }, { from: 54, to: 31 },
  { from: 62, to: 40 }, { from: 88, to: 67 }, { from: 98, to: 79 },
];
const PLAYER_COLORS = ['#347DA5', '#D27A5E', '#6C9B7A', '#9A7BB5', '#C49A4B', '#548E9B', '#C16E91', '#7C8798'];
const BOARD_TILES = Array.from({ length: 10 }, (_, rowIndex) => {
  const band = 9 - rowIndex;
  return Array.from({ length: 10 }, (_, colIndex) => band * 10 + (band % 2 === 0 ? colIndex + 1 : 10 - colIndex));
}).flat();

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function answerValue(exercise: LearningExercise, index: number, field: AnswerField): string {
  const answer = expectedAnswer(exercise, index);
  if (field === 'full') return `${answer.position} · ${answer.state} · ${answer.sign}`;
  return String(answer[field] ?? '');
}

function buildQuestion(tile: number, usedKeys: Set<string>): Question {
  const levelNumber = Math.ceil(tile / 10);
  const level = LEVELS[levelNumber - 1];
  const topicQuestions = learningQuestions.filter((question) => level.topics.length === 0 || level.topics.includes(question.topic));
  let pool = topicQuestions.flatMap((exercise) => exercise.words.map((word, index) => ({ exercise, index, word })));
  pool = pool.filter(({ exercise, index }) => {
    const value = answerValue(exercise, index, level.field);
    return value !== '' && value !== 'Tidak berlaku' && !value.includes('Tidak berlaku');
  });
  if (pool.length === 0) {
    pool = learningQuestions.flatMap((exercise) => exercise.words.map((word, index) => ({ exercise, index, word })));
  }

  const unusedPool = pool.filter(({ exercise, index }) => !usedKeys.has(`${exercise.id}:${index}`));
  const answerCategories = [...new Set(pool.map(({ exercise, index }) => answerValue(exercise, index, level.field)))];
  const categoryForThisTile = answerCategories[(tile - 1) % 10 % answerCategories.length];
  const categoryPool = unusedPool.filter(({ exercise, index }) => answerValue(exercise, index, level.field) === categoryForThisTile);
  const selectionPool = categoryPool.length ? categoryPool : (unusedPool.length ? unusedPool : pool);
  const selected = selectionPool[Math.floor(Math.random() * selectionPool.length)];
  usedKeys.add(`${selected.exercise.id}:${selected.index}`);
  const correct = answerValue(selected.exercise, selected.index, level.field);
  const candidates = [...new Set(pool.map(({ exercise, index }) => answerValue(exercise, index, level.field)).filter((value) => value && value !== 'Tidak berlaku' && !value.includes('Tidak berlaku')))];
  const options = shuffle([correct, ...shuffle(candidates.filter((value) => value !== correct)).slice(0, 3)]);
  const prompts: Record<AnswerField, string> = {
    kind: `Kata ${selected.word.token} pada kalimat berikut termasuk jenis kata apa?`,
    wordClass: `Kata ${selected.word.token} termasuk mu‘rab atau mabnī?`,
    definiteness: `Isim ${selected.word.token} termasuk ma‘rifah atau nakirah?`,
    number: `Isim ${selected.word.token} berbentuk mufrad, mutsanna, atau jamak?`,
    state: `Bagaimana status i‘rab kata ${selected.word.token}?`,
    sign: `Apa tanda i‘rab yang digunakan pada kata ${selected.word.token}?`,
    position: `Apa kedudukan nahwu kata ${selected.word.token} dalam kalimat?`,
    full: `Pilih analisis i‘rab yang paling tepat untuk kata ${selected.word.token}.`,
  };

  return {
    tile,
    level: levelNumber,
    levelTitle: level.title,
    topic: selected.exercise.topic,
    prompt: prompts[level.field],
    sentence: selected.exercise.sentence,
    translation: selected.exercise.translation,
    token: selected.word.token,
    options,
    correct,
    explanation: selected.word.explanation,
    fullIrab: selected.word.fullIrab,
    hint: selected.word.hint || selected.exercise.context,
  };
}

function tilePoint(tile: number) {
  const band = Math.floor((tile - 1) / 10);
  const indexInBand = (tile - 1) % 10;
  const column = band % 2 === 0 ? indexInBand : 9 - indexInBand;
  const row = 9 - band;
  return { x: column * 100 + 50, y: row * 100 + 50 };
}

const SNAKE_COLORS: Array<[string, string]> = [['#2f9e44', '#a6e07a'], ['#d6342c', '#f7a85a'], ['#7b3fb8', '#c79df0'], ['#2478c8', '#8cc8f5'], ['#e8801c', '#ffd27a'], ['#16988a', '#8ae6d4']];
function snakePoints(link: Link) {
  const s = tilePoint(link.from); const e = tilePoint(link.to);
  const dx = e.x - s.x; const dy = e.y - s.y; const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = -dy / len; const ny = dx / len;
  const waves = Math.max(2, Math.round(len / 150)); const amp = Math.min(48, len * 0.14);
  const N = 40;
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N; const envelope = Math.min(1, t * 5, (1 - t) * 5);
    const off = Math.sin(t * waves * Math.PI) * amp * envelope;
    return { x: s.x + dx * t + nx * off, y: s.y + dy * t + ny * off };
  });
}
function SnakeArt({ link, index }: { link: Link; index: number }) {
  const pts = snakePoints(link); const N = pts.length - 1; const [base, light] = SNAKE_COLORS[index % SNAKE_COLORS.length];
  const head = pts[0]; const next = pts[2];
  const angle = (Math.atan2(head.y - next.y, head.x - next.x) * 180) / Math.PI;
  const width = (i: number) => 26 - 17 * (i / N);
  return (
    <g className="snakes-art-snake">
      <g transform="translate(4 6)" opacity=".28">{pts.slice(1).map((p, i) => <line key={i} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke="#000" strokeWidth={width(i)} strokeLinecap="round"/>)}</g>
      {pts.slice(1).map((p, i) => <line key={`o${i}`} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke="#14290f" strokeWidth={width(i) + 5} strokeLinecap="round"/>)}
      {pts.slice(1).map((p, i) => <line key={`b${i}`} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke={Math.floor(i / 2) % 2 === 0 ? base : light} strokeWidth={width(i)} strokeLinecap="round"/>)}
      {pts.slice(1).map((p, i) => <line key={`h${i}`} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke="#fff" strokeOpacity=".28" strokeWidth={width(i) * 0.25} strokeLinecap="round" transform="translate(-2 -3)"/>)}
      <g transform={`translate(${head.x} ${head.y}) rotate(${angle})`}>
        <path d="M18 0 L38 0 M38 0 L47 -6 M38 0 L47 6" stroke="#e0202c" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <ellipse cx="2" cy="0" rx="24" ry="19" fill="#14290f"/>
        <ellipse cx="2" cy="0" rx="21" ry="16" fill={base}/>
        <ellipse cx="6" cy="0" rx="13" ry="9" fill={light} opacity=".55"/>
        <circle cx="9" cy="-9" r="6.5" fill="#fff" stroke="#14290f" strokeWidth="1.5"/><circle cx="9" cy="9" r="6.5" fill="#fff" stroke="#14290f" strokeWidth="1.5"/>
        <circle cx="11" cy="-9" r="3.2" fill="#111"/><circle cx="11" cy="9" r="3.2" fill="#111"/>
        <circle cx="19" cy="-4" r="1.6" fill="#14290f"/><circle cx="19" cy="4" r="1.6" fill="#14290f"/>
      </g>
    </g>
  );
}
function LadderArt({ link }: { link: Link }) {
  const s = tilePoint(link.from); const e = tilePoint(link.to);
  const dx = e.x - s.x; const dy = e.y - s.y; const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const px = (-dy / len) * 15; const py = (dx / len) * 15;
  const rungs = Math.max(3, Math.floor(len / 36));
  const rails = [[s.x - px, s.y - py, e.x - px, e.y - py], [s.x + px, s.y + py, e.x + px, e.y + py]];
  return (
    <g className="snakes-art-ladder">
      <g transform="translate(5 7)" opacity=".28" stroke="#000" strokeLinecap="round">{rails.map((r, i) => <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} strokeWidth="10"/>)}</g>
      {Array.from({ length: rungs }, (_, i) => { const t = (i + 0.7) / (rungs + 0.4); const x = s.x + dx * t; const y = s.y + dy * t; return <line key={`r${i}`} x1={x - px} y1={y - py} x2={x + px} y2={y + py} stroke="#5a3210" strokeWidth="9" strokeLinecap="round"/>; })}
      {rails.map((r, i) => <line key={`ro${i}`} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke="#5a3210" strokeWidth="13" strokeLinecap="round"/>)}
      {Array.from({ length: rungs }, (_, i) => { const t = (i + 0.7) / (rungs + 0.4); const x = s.x + dx * t; const y = s.y + dy * t; return <line key={`rr${i}`} x1={x - px} y1={y - py} x2={x + px} y2={y + py} stroke="#d9a050" strokeWidth="5.5" strokeLinecap="round"/>; })}
      {rails.map((r, i) => <line key={`rl${i}`} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke="#b9772e" strokeWidth="8" strokeLinecap="round"/>)}
      {rails.map((r, i) => <line key={`rh${i}`} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke="#f0c47a" strokeWidth="2.5" strokeLinecap="round" transform="translate(-1.5 -1.5)"/>)}
    </g>
  );
}

function PawnSvg({ color, id, label }: { color: string; id: number; label: string }) {
  const g = `pawn-${id}`;
  return (
    <svg viewBox="0 0 40 60" aria-hidden="true">
      <defs>
        <radialGradient id={`${g}-b`} cx="34%" cy="28%" r="90%">
          <stop offset="0" stopColor={color} style={{ stopColor: `color-mix(in srgb, ${color} 38%, #ffffff)` }} />
          <stop offset=".5" stopColor={color} />
          <stop offset="1" stopColor={color} style={{ stopColor: `color-mix(in srgb, ${color} 55%, #000000)` }} />
        </radialGradient>
      </defs>
      <ellipse cx="20" cy="56" rx="16" ry="3.6" fill="#000" opacity=".38" />
      <path d="M4 54 Q4 47 12 46 H28 Q36 47 36 54 Q36 57 20 57 Q4 57 4 54Z" fill={`url(#${g}-b)`} stroke="rgba(0,0,0,.35)" strokeWidth=".8" />
      <path d="M11 47 Q15 31 17.5 25 H22.5 Q25 31 29 47Z" fill={`url(#${g}-b)`} stroke="rgba(0,0,0,.3)" strokeWidth=".8" />
      <ellipse cx="20" cy="25" rx="10" ry="3.4" fill={`url(#${g}-b)`} stroke="rgba(0,0,0,.3)" strokeWidth=".8" />
      <circle cx="20" cy="14.5" r="10" fill={`url(#${g}-b)`} stroke="rgba(0,0,0,.3)" strokeWidth=".8" />
      <ellipse cx="16.2" cy="10.6" rx="4" ry="2.8" fill="#fff" opacity=".55" />
      <path d="M13 47 Q15 38 17 33" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".3" />
      <text x="20" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" stroke="rgba(0,0,0,.35)" strokeWidth=".6" fontFamily="Georgia,serif">{label}</text>
    </svg>
  );
}
const DICE_BASE: Record<number, [number, number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function DiceCube({ value, spin, rolling }: { value: number; spin: number; rolling: boolean }) {
  const [bx, by] = DICE_BASE[value] ?? [0, 0];
  return (
    <div className={`dice-scene ${rolling ? 'is-hopping' : ''}`}>
      <div className="dice-tilt">
        <div className="dice-cube" style={{ transform: `rotateX(${bx + 720 * spin}deg) rotateY(${by + 720 * spin}deg)` }}>
          {[1, 2, 3, 4, 5, 6].map((face) => (
            <div key={face} className={`dice-face face-${face}`}>
              {Array.from({ length: 9 }, (_, cell) => <span key={cell} className={PIPS[face].includes(cell) ? (face === 1 ? 'pip pip-red' : 'pip') : 'pip-empty'} />)}
            </div>
          ))}
        </div>
      </div>
      <div className="dice-shadow" />
    </div>
  );
}

function ladderRungs(link: Link) {
  const start = tilePoint(link.from);
  const end = tilePoint(link.to);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  const px = (-dy / length) * 11;
  const py = (dx / length) * 11;
  return Array.from({ length: 6 }, (_, index) => {
    const t = (index + 1) / 7;
    const x = start.x + dx * t;
    const y = start.y + dy * t;
    return { x1: x - px, y1: y - py, x2: x + px, y2: y + py };
  });
}

export default function SnakesAndLadders({ onSound }: Props) {
  const [playerCount, setPlayerCount] = useState(2);
  const [playerNames, setPlayerNames] = useState<string[]>(Array.from({ length: 8 }, (_, index) => `Pemain ${index + 1}`));
  const [players, setPlayers] = useState<Player[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [started, setStarted] = useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [dice, setDice] = useState(1);
  const [diceSpin, setDiceSpin] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerCorrect, setAnswerCorrect] = useState<boolean | null>(null);
  const [feedback, setFeedback] = useState('');
  const [winner, setWinner] = useState<Player | null>(null);
  const [lastLanding, setLastLanding] = useState<number | null>(null);
  const rollTimerRef = useRef<number | null>(null);
  useEffect(() => { if (started) document.querySelector('.snakes-game-shell')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [started]);

  const currentPlayer = players[currentPlayerIndex];
  const ladderFrom = useMemo(() => new Map<number, number>(LADDERS.map((link) => [link.from, link.to] as const)), []);
  const snakeFrom = useMemo(() => new Map<number, number>(SNAKES.map((link) => [link.from, link.to] as const)), []);
  const playerOnTile = (tile: number) => players.filter((player) => player.position === tile || (tile === 1 && player.position === 0));

  useEffect(() => () => {
    if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
  }, []);

  function updatePlayerCount(value: number) {
    setPlayerCount(value);
    setPlayerNames((previous) => Array.from({ length: 8 }, (_, index) => previous[index] || `Pemain ${index + 1}`));
  }

  function startGame() {
    if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
    rollTimerRef.current = null;
    const nextPlayers = Array.from({ length: playerCount }, (_, index) => ({
      id: index,
      name: playerNames[index]?.trim() || `Pemain ${index + 1}`,
      position: 0,
      score: 0,
      color: PLAYER_COLORS[index],
    }));
    setPlayers(nextPlayers);
    const usedByLevel = Array.from({ length: 10 }, () => new Set<string>());
    setQuestions(Array.from({ length: 100 }, (_, index) => buildQuestion(index + 1, usedByLevel[Math.floor(index / 10)])));
    setCurrentPlayerIndex(0);
    setDice(1);
    setActiveQuestion(null);
    setSelectedAnswer(null);
    setAnswerCorrect(null);
    setFeedback('');
    setWinner(null);
    setLastLanding(null);
    setStarted(true);
    onSound?.('turn');
  }

  function rollDice() {
    if (!currentPlayer || rolling || activeQuestion || winner) return;
    const rolled = Math.floor(Math.random() * 6) + 1;
    setDice(rolled);
    setDiceSpin((value) => value + 1);
    setRolling(true);
    onSound?.('dice');
    rollTimerRef.current = window.setTimeout(() => {
      rollTimerRef.current = null;
      setRolling(false);
      const destination = currentPlayer.position + rolled;
      if (destination > 100) {
        setFeedback(`${currentPlayer.name} membutuhkan angka tepat untuk mencapai kotak 100. Posisi tetap.`);
        setAnswerCorrect(null);
        setSelectedAnswer(null);
        setActiveQuestion({
          tile: 0, level: 0, levelTitle: 'Giliran selesai', topic: '', prompt: '', sentence: '', translation: '', token: '', options: [], correct: '', explanation: '', fullIrab: '', hint: '',
        });
        return;
      }
      setLastLanding(destination);
      setPlayers((previous) => previous.map((player, index) => index === currentPlayerIndex ? { ...player, position: destination } : player));
      setSelectedAnswer(null);
      setAnswerCorrect(null);
      setFeedback('');
      setActiveQuestion(questions[destination - 1] || buildQuestion(destination, new Set<string>()));
    }, 620);
  }

  function submitAnswer(option: string) {
    if (!activeQuestion || activeQuestion.tile === 0 || selectedAnswer !== null || !currentPlayer) return;
    const isCorrect = option === activeQuestion.correct;
    const tile = activeQuestion.tile;
    const ladderDestination = ladderFrom.get(tile);
    const snakeDestination = snakeFrom.get(tile);
    let newPosition = tile;
    let message = '';

    if (isCorrect) {
      if (tile === 100) onSound?.('win');
      else if (ladderDestination) onSound?.('ladder');
      else onSound?.('correct');
      if (ladderDestination) {
        newPosition = ladderDestination;
        message = `Tepat! ${currentPlayer.name} naik tangga dari ${tile} ke ${ladderDestination}.`;
      } else if (snakeDestination) {
        message = `Tepat! ${currentPlayer.name} berhasil menghindari ular di kotak ${tile}.`;
      } else {
        message = 'Jawaban benar! Kamu berhasil mempertahankan posisi dan mendapat 10 poin.';
      }
    } else {
      if (snakeDestination) onSound?.('snake');
      else onSound?.('wrong');
      if (snakeDestination) {
        newPosition = snakeDestination;
        message = `Belum tepat. Ular membawa ${currentPlayer.name} turun dari ${tile} ke ${snakeDestination}.`;
      } else if (ladderDestination) {
        message = `Belum tepat. Tangga di kotak ${tile} belum bisa dinaiki.`;
      } else {
        newPosition = Math.max(0, tile - 1);
        message = `Belum tepat. ${currentPlayer.name} mundur satu kotak dan perlu mencoba lagi.`;
      }
    }

    const updatedPlayer: Player = { ...currentPlayer, position: newPosition, score: currentPlayer.score + (isCorrect ? 10 : 0) };
    setPlayers((previous) => previous.map((player, index) => index === currentPlayerIndex ? updatedPlayer : player));
    setSelectedAnswer(option);
    setAnswerCorrect(isCorrect);
    setFeedback(message);

    if (isCorrect && tile === 100) setWinner(updatedPlayer);
  }

  function finishTurn() {
    if (!activeQuestion || winner) return;
    setActiveQuestion(null);
    setSelectedAnswer(null);
    setAnswerCorrect(null);
    setFeedback('');
    setLastLanding(null);
    setCurrentPlayerIndex((previous) => (previous + 1) % players.length);
    onSound?.('turn');
  }

  function resetGame() {
    if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
    rollTimerRef.current = null;
    setRolling(false);
    setStarted(false);
    setPlayers([]);
    setQuestions([]);
    setActiveQuestion(null);
    setWinner(null);
    setSelectedAnswer(null);
    setAnswerCorrect(null);
    setFeedback('');
    setLastLanding(null);
  }

  return (
    <section className="mini-games-page snakes-page">
      <div className="snakes-hero">
        <div className="snakes-hero-copy">
          <span className="section-kicker">MINI GAME · PETUALANGAN NAHWU</span>
          <h2>Ular Tangga I‘rab</h2>
          <p>Lempar dadu, jelajahi 100 kotak, dan buktikan pemahaman i‘rabmu. Setiap kotak menyimpan tantangan yang diambil dari materi I‘rab Labs.</p>
          <div className="snakes-hero-tags"><span>1–8 pemain</span><span>100 kotak</span><span>10 tingkatan materi</span></div>
        </div>
        <div className="snakes-hero-art" aria-hidden="true"><span className="snakes-hero-die">⚄</span><span className="snakes-hero-ladder">🪜</span><span className="snakes-hero-snake">🐍</span></div>
      </div>

      <div className="snakes-levels-heading">
        <div><span className="section-kicker">JALUR TANTANGAN</span><h3>10 tingkatan, 10 fokus i‘rab</h3></div>
        <span className="snakes-bank-count">100 kotak pertanyaan</span>
      </div>
      <div className="snakes-level-grid">
        {LEVELS.map((level, index) => (
          <div className={`snakes-level-card tier-${index + 1}`} key={level.title}>
            <span className="snakes-level-number">{String(index + 1).padStart(2, '0')}</span>
            <div><strong>{level.title}</strong><small>{level.focus}</small><em>Kotak {index * 10 + 1}–{(index + 1) * 10}</em></div>
          </div>
        ))}
      </div>

      {!started ? (
        <div className="snakes-setup-card">
          <div className="snakes-setup-copy"><span className="section-kicker">SIAPKAN PERMAINAN</span><h3>Siapa saja yang ikut bermain?</h3><p>Pilih jumlah pemain dan isi nama. Permainan dimainkan bergantian pada satu perangkat.</p></div>
          <div className="snakes-setup-controls">
            <label className="snakes-player-count">Jumlah pemain<select value={playerCount} onChange={(event) => updatePlayerCount(Number(event.target.value))}>{Array.from({ length: 8 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? 'pemain' : 'pemain'}</option>)}</select></label>
            <div className="snakes-player-name-grid">
              {Array.from({ length: playerCount }, (_, index) => (
                <label key={index} className="snakes-player-name"><span style={{ background: PLAYER_COLORS[index] }}>{index + 1}</span>Nama pemain {index + 1}<input value={playerNames[index] || ''} maxLength={18} onChange={(event) => setPlayerNames((previous) => previous.map((name, nameIndex) => nameIndex === index ? event.target.value : name))} placeholder={`Pemain ${index + 1}`} /></label>
              ))}
            </div>
            <button className="button-primary snakes-start-button" onClick={startGame}>Mulai permainan <span>🎲</span></button>
          </div>
          <div className="snakes-rules"><strong>Cara bermain</strong><ol><li>Lempar dadu untuk menentukan langkah.</li><li>Jawab pertanyaan i‘rab di kotak tempatmu berhenti.</li><li>Jawaban benar memberi 10 poin dan membuatmu bisa naik tangga.</li><li>Jawaban salah membuatmu mundur satu kotak; jika berada di kepala ular, kamu meluncur turun. Di pangkal tangga, kamu belum bisa naik.</li><li>Pemain pertama yang menjawab benar di kotak 100 menjadi pemenang.</li></ol></div>
        </div>
      ) : (
        <div className="snakes-game-shell">
          <div className="snakes-game-toolbar"><div><span className="section-kicker">PERMAINAN SEDANG BERLANGSUNG</span><h3>{winner ? 'Permainan selesai!' : `Giliran ${currentPlayer?.name || 'Pemain'}`}</h3></div><div className="snakes-toolbar-actions"><span className="snakes-player-total">{players.length} pemain</span><button className="button-secondary small" onClick={resetGame}>Atur ulang</button></div></div>
          <div className="snakes-game-layout">
            <div className="snakes-board-column">
              <div className="snakes-board-legend"><span><i className="legend-ladder"/> Tangga</span><span><i className="legend-snake"/> Ular</span><span><i className="legend-player"/> Pion pemain</span></div>
              <div className="snakes-board-wrap">
                <svg className="snakes-board-links" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                  {LADDERS.map((link) => <LadderArt key={`ladder-${link.from}`} link={link} />)}
                  {SNAKES.map((link, index) => <SnakeArt key={`snake-${link.from}`} link={link} index={index} />)}
                </svg>
                <div className="snakes-board-grid">
                  {BOARD_TILES.map((tile, tileIndex) => {
                    const level = Math.ceil(tile / 10);
                    const ladder = ladderFrom.get(tile);
                    const snake = snakeFrom.get(tile);
                    const tilePlayers = playerOnTile(tile);
                    return <div key={tile} className={`snakes-tile tier-${level} tc-${((tileIndex % 10) + Math.floor(tileIndex / 10) * 2) % 5} ${tile === lastLanding ? 'tile-last-landing' : ''} ${tile === 100 ? 'tile-finish' : ''}`}>
                      <span className="snakes-tile-number">{tile}</span>
                      <span className="snakes-tile-question" aria-label="Ada pertanyaan">?</span>
                      {tile === 1 && <span className="snakes-tile-start">START</span>}
                      {tile === 100 && <span className="snakes-tile-finish">FINISH</span>}
                      {ladder && <span className="snakes-tile-event ladder-event" title={`Tangga ke ${ladder}`}>↗</span>}
                      {snake && <span className="snakes-tile-event snake-event" title={`Ular ke ${snake}`}>↘</span>}
                      <div className="snakes-tile-players">{tilePlayers.map((player) => <span key={player.id} className={`snakes-pawn ${currentPlayer?.id === player.id ? 'is-active' : ''}`} title={player.name}><PawnSvg color={player.color} id={player.id} label={player.name.slice(0, 1).toUpperCase()} /></span>)}</div>
                    </div>;
                  })}
                </div>
              </div>
              <div className="snakes-board-footer"><span>START · Kotak 1</span><span>FINISH · Kotak 100</span></div>
            </div>

            <aside className="snakes-side-panel">
              {winner ? (
                <div className="snakes-winner-card"><div className="snakes-winner-medal">🏆</div><span className="section-kicker">PEMENANG</span><h3>{winner.name}</h3><p>Berhasil mencapai kotak 100 dengan jawaban i‘rab yang tepat.</p><div className="snakes-winner-score">{winner.score}<small> poin</small></div><button className="button-primary" onClick={resetGame}>Main lagi</button></div>
              ) : activeQuestion?.tile === 0 ? (
                <div className="snakes-question-panel"><span className="section-kicker">GILIRAN SELESAI</span><h3>Belum mencapai kotak berikutnya</h3><p>{feedback}</p><button className="button-primary" onClick={finishTurn}>Lanjut giliran →</button></div>
              ) : activeQuestion ? (
                <div className="snakes-question-panel">
                  <div className="snakes-question-meta"><span>LEVEL {activeQuestion.level} · KOTAK {activeQuestion.tile}</span><span>{activeQuestion.levelTitle}</span></div>
                  <h3>{activeQuestion.prompt}</h3>
                  <div className="snakes-question-sentence" dir="rtl" lang="ar">{activeQuestion.sentence}</div>
                  <div className="snakes-question-token" dir="rtl" lang="ar">{activeQuestion.token}</div>
                  <p className="snakes-question-translation">{activeQuestion.translation}</p>
                  <div className="snakes-answer-options">{activeQuestion.options.map((option, index) => <button key={option} disabled={selectedAnswer !== null} className={`snakes-answer-option ${selectedAnswer !== null && option === activeQuestion.correct ? 'is-correct' : ''} ${selectedAnswer === option && answerCorrect === false ? 'is-wrong' : ''}`} onClick={() => submitAnswer(option)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
                  {selectedAnswer !== null && <div className={`snakes-answer-feedback ${answerCorrect ? 'success' : 'error'}`}><strong>{answerCorrect ? 'Jawaban benar! ✨' : 'Belum tepat, tetap semangat!'}</strong><p>{feedback}</p><p><b>Kunci jawaban:</b> {activeQuestion.correct}. {activeQuestion.explanation}</p><details><summary>Lihat uraian i‘rab</summary><p dir="rtl" lang="ar">{activeQuestion.fullIrab}</p><small>{activeQuestion.hint}</small></details></div>}
                  <div className="snakes-question-footer"><span>Skor {currentPlayer?.name}: <b>{currentPlayer?.score || 0}</b></span><button className="button-primary" disabled={selectedAnswer === null} onClick={finishTurn}>Lanjut giliran →</button></div>
                  <div className="snakes-score-list"><strong>Posisi pemain</strong>{players.map((player, index) => <div key={player.id} className={index === currentPlayerIndex ? 'is-current' : ''}><span className="snakes-score-pawn" style={{ background: player.color }}>{player.name.slice(0, 1).toUpperCase()}</span><span>{player.name}<small>{player.position === 0 ? 'Start' : `Kotak ${player.position}`}</small></span><b>{player.score} pts</b></div>)}</div>
                </div>
              ) : (
                <div className="snakes-dice-panel">
                  <div className="snakes-turn-indicator"><span className="snakes-active-pawn" style={{ background: currentPlayer?.color }}>{currentPlayer?.name?.slice(0, 1).toUpperCase() || 'P'}</span><div><small>GILIRAN SEKARANG</small><strong>{currentPlayer?.name}</strong><em>{currentPlayer?.position === 0 ? 'Mulai dari garis start' : `Kotak ${currentPlayer?.position}`}</em></div></div>
                  <div className={`snakes-dice snakes-dice-3d ${rolling ? 'is-rolling' : ''}`} aria-label={`Dadu menunjukkan ${dice}`} role="img"><DiceCube value={dice} spin={diceSpin} rolling={rolling} /></div>
                  <button className="button-primary snakes-roll-button" disabled={rolling} onClick={rollDice}>{rolling ? 'Mengocok dadu...' : 'Lempar dadu'} <span>🎲</span></button>
                  <p className="snakes-dice-help">Lempar dadu, bergerak ke kotak tujuan, lalu jawab tantangan i‘rab.</p>
                  <div className="snakes-score-list"><strong>Urutan pemain</strong>{players.map((player, index) => <div key={player.id} className={index === currentPlayerIndex ? 'is-current' : ''}><span className="snakes-score-pawn" style={{ background: player.color }}>{player.name.slice(0, 1).toUpperCase()}</span><span>{player.name}<small>{player.position === 0 ? 'Start' : `Kotak ${player.position}`}</small></span><b>{player.score} pts</b></div>)}</div>
                </div>
              )}
            </aside>
          </div>
          <div className="snakes-game-note"><span>ⓘ</span> Pertanyaan pada 100 kotak diambil dari bank materi dan latihan I‘rab Labs. Permainan ini dimainkan bergantian pada satu perangkat; skor permainan tidak mengubah XP atau progres latihan utama.</div>
        </div>
      )}
    </section>
  );
}
