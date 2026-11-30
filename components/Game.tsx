'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, DECK, MAX_YEAR, MIN_YEAR, canPlace, shuffle } from '@/lib/deck';

type Player = { name: string; cards: Card[]; tokens: number; correct: number; steals: number };
type Phase = 'guess' | 'steal' | 'correct' | 'wrong';
type Result = { ok: boolean; year: number; extra: string[] };

const TARGETS = [7, 10, 12];

type Found = { url: string; source: string };

const STOP = new Set(['the', 'a', 'an', 'of', 'in', 'to', 'is', 'and', 'guy', 'meme', 'memes']);
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const tokens = (t: string) => norm(t).split(' ').filter((w) => w && !STOP.has(w));
const nameParts = (name: string) => name.split(/\s+\/\s+/);

// Imgflip's template list (free, CORS-enabled, no key) is fetched once per page load.
let imgflipList: Promise<{ name: string; url: string }[]> | null = null;
const loadImgflip = () =>
  (imgflipList ??= fetch('https://api.imgflip.com/get_memes')
    .then((r) => r.json())
    .then((j) => (j?.data?.memes ?? []) as { name: string; url: string }[])
    .catch(() => {
      imgflipList = null;
      return [];
    }));

const fromImgflip = async (card: Card): Promise<Found | undefined> => {
  const list = await loadImgflip();
  for (const part of nameParts(card.name)) {
    const n = norm(part);
    const t = new Set(tokens(part));
    if (!t.size) continue;
    const hit = list.find((m) => {
      const mn = norm(m.name);
      if (mn === n) return true;
      const mt = tokens(m.name);
      return mt.length > 0 && mt.length === t.size && mt.every((w) => t.has(w));
    });
    if (hit) return { url: hit.url, source: 'Imgflip' };
  }
};

// Wikipedia's API (free, CORS-enabled via origin=*) as a broad fallback.
const fromWikipedia = async (card: Card): Promise<Found | undefined> => {
  for (const part of nameParts(card.name)) {
    const t = tokens(part);
    if (!t.length) continue;
    const api =
      'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=5&prop=pageimages&piprop=thumbnail&pithumbsize=700&format=json&origin=*&gsrsearch=' +
      encodeURIComponent(`${part} meme`);
    const res = await fetch(api);
    if (!res.ok) continue;
    const pages: { index: number; title: string; thumbnail?: { source: string } }[] = Object.values(
      (await res.json())?.query?.pages ?? {},
    );
    const hit = pages
      .sort((x, y) => x.index - y.index)
      .find((pg) => pg.thumbnail && tokens(pg.title).some((w) => t.includes(w)));
    if (hit?.thumbnail) return { url: hit.thumbnail.source, source: 'Wikipedia' };
  }
};

const IMAGE_LOOKUPS = [fromImgflip, fromWikipedia];

const canLoad = (url: string) =>
  new Promise<boolean>((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
const TOKENS = [1, 2, 3];
const validYear = (y: number) => Number.isInteger(y) && y >= MIN_YEAR && y <= MAX_YEAR;
const byYear = (a: Card, b: Card) => a.year - b.year;

export default function Game() {
  const [started, setStarted] = useState(false);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [names, setNames] = useState(['Player 1', 'Player 2']);
  const [baseTarget, setTarget] = useState(7);
  const [quickGame, setQuickGame] = useState(false);
  // Everyone starts with one card, so a 1-card game is won by placing one more.
  const target = quickGame ? 2 : baseTarget;
  const [tokenCount, setTokenCount] = useState(2);

  const [players, setPlayers] = useState<Player[]>([]);
  const [deck, setDeck] = useState<Card[]>([]);
  const [current, setCurrent] = useState<Card | null>(null);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>('guess');
  const [result, setResult] = useState<Result | null>(null);
  const [resultPlayer, setResultPlayer] = useState('');
  const [stealQueue, setStealQueue] = useState<number[]>([]);
  const [activeGuess, setActiveGuess] = useState<number | null>(null);
  const [stealGuesses, setStealGuesses] = useState<{ idx: number; year: number }[]>([]);
  const [yearInput, setYearInput] = useState('');
  const [winner, setWinner] = useState<number | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [image, setImage] = useState<Found | null>(null);
  const imageCache = useRef(new Map<number, Found>());

  const pickImage = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setBgImage((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });
  };

  useEffect(() => {
    setImage(null);
    if (!current) return;
    const card = current;
    const cached = imageCache.current.get(card.id);
    if (cached) {
      setImage(cached);
      return;
    }
    let cancelled = false;
    (async () => {
      for (const lookup of IMAGE_LOOKUPS) {
        try {
          const found = await lookup(card);
          if (!found || !/^https:\/\//i.test(found.url) || !(await canLoad(found.url))) continue;
          imageCache.current.set(card.id, found);
          if (!cancelled) setImage(found);
          return;
        } catch {
          // Try the next provider; the image block simply stays empty if none work.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [current]);

  const draw = (from: Card[]) => {
    const d = from.length ? from : shuffle([...DECK]);
    const next = d[d.length - 1];
    setDeck(d.slice(0, -1));
    setCurrent(next);
    setPhase('guess');
    setResult(null);
    setStealQueue([]);
    setYearInput('');
  };

  const start = (keepPlayers = false) => {
    const ps: Player[] = (keepPlayers ? players.map((p) => p.name) : names).map((n, i) => ({ name: n.trim() || `Player ${i + 1}`, cards: [], tokens: tokenCount, correct: 0, steals: 0 }));
    const d = shuffle([...DECK]);
    ps.forEach((p) => p.cards.push(d.pop()!));
    setPlayers(ps);
    setTurn(0);
    setRound(1);
    setWinner(null);
    setStarted(true);
    draw(d);
  };

  const finish = (idx: number) => setWinner(idx);

  const submitGuess = () => {
    const y = Number(yearInput);
    if (phase !== 'guess' || !current || !validYear(y)) return;
    setActiveGuess(y);
    setStealGuesses([]);
    setYearInput('');
    const queue = players.map((_, i) => (turn + 1 + i) % players.length).filter((i) => i !== turn && players[i].tokens > 0);
    if (queue.length) {
      setStealQueue(queue);
      setPhase('steal');
    } else {
      resolve(y, []);
    }
  };

  // Reveal: the active player keeps the card if placed correctly, otherwise the first correct stealer wins it.
  const resolve = (guess: number, steals: { idx: number; year: number }[]) => {
    if (!current) return;
    const p = players[turn];
    const ok = canPlace(p.cards, current, guess);
    const extra: string[] = [];
    let recipient = ok ? turn : -1;
    for (const s of steals) {
      const sp = players[s.idx];
      const good = canPlace(sp.cards, current, s.year);
      if (ok) extra.push(`${sp.name} guessed ${s.year} and spent a steal token, but ${p.name} kept the card.`);
      else if (good && recipient < 0) {
        recipient = s.idx;
        extra.push(`${sp.name} guessed ${s.year} and stole the card!`);
      } else extra.push(`${sp.name} guessed ${s.year}; the placement was wrong. The steal token is spent.`);
    }
    const updated = players.map((x, i) => {
      const spent = steals.some((s) => s.idx === i);
      return {
        ...x,
        tokens: spent ? x.tokens - 1 : x.tokens,
        cards: i === recipient ? [...x.cards, current].sort(byYear) : x.cards,
        correct: i === recipient && i === turn ? x.correct + 1 : x.correct,
        steals: i === recipient && i !== turn ? x.steals + 1 : x.steals,
      };
    });
    setPlayers(updated);
    setResultPlayer(recipient >= 0 ? players[recipient].name : p.name);
    setResult({ ok, year: guess, extra });
    setStealQueue([]);
    setYearInput('');
    setPhase(recipient === turn ? 'correct' : 'wrong');
    if (recipient >= 0 && updated[recipient].cards.length >= target) finish(recipient);
  };

  const advanceSteal = (attempt?: number) => {
    const idx = stealQueue[0];
    const steals = attempt === undefined ? stealGuesses : [...stealGuesses, { idx, year: attempt }];
    const rest = stealQueue.slice(1);
    setYearInput('');
    if (rest.length) {
      setStealGuesses(steals);
      setStealQueue(rest);
    } else {
      resolve(activeGuess!, steals);
    }
  };

  const attemptSteal = () => {
    const y = Number(yearInput);
    if (!validYear(y)) return;
    advanceSteal(y);
  };

  const nextTurn = () => {
    const nt = (turn + 1) % players.length;
    setTurn(nt);
    if (nt === 0) setRound((r) => r + 1);
    draw(deck);
  };

  const stealer = phase === 'steal' ? players[stealQueue[0]] : null;
  const stolen = phase === 'wrong' && !!result?.extra.some((e) => e.endsWith('stole the card!'));
  const done = phase === 'correct' || phase === 'wrong';

  if (!started) {
    return (
      <main className="wrap">
        <Header />
        <section className="panel setup">
          <div className="center">
            <div className="eyebrow">The internet, in order</div>
            <h1>Can you date<br />the meme?</h1>
            <p>Build a timeline of internet culture. Recognise the meme, place it in history, and steal your friends’ cards.</p>
          </div>
          <div className="field">
            <label>PLAYER NAMES (2–6)</label>
            <div className="player-inputs">
              {names.map((n, i) => (
                <input key={i} placeholder={`Player ${i + 1}`} value={n} onChange={(e) => setNames(names.map((x, j) => (j === i ? e.target.value : x)))} />
              ))}
            </div>
            <div className="actions">
              <button className="secondary" onClick={() => names.length < 6 && setNames([...names, `Player ${names.length + 1}`])}>+ Add player</button>
              <button className="secondary" onClick={() => names.length > 2 && setNames(names.slice(0, -1))}>− Remove player</button>
            </div>
          </div>
          <div className="field">
            <label>WIN CONDITION</label>
            <div className="choices">
              {TARGETS.map((t) => (
                <button key={t} className={`secondary${t === baseTarget ? ' active' : ''}`} onClick={() => setTarget(t)}>{t} cards</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>STEAL TOKENS PER PLAYER</label>
            <div className="choices">
              {TOKENS.map((t) => (
                <button key={t} className={`secondary${t === tokenCount ? ' active' : ''}`} onClick={() => setTokenCount(t)}>{t}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>CUSTOMISE (OPTIONAL)</label>
            <div className="upload-row">
              <label className="upload-btn secondary">
                {bgImage ? 'Change image' : '🖼 Upload an image'}
                <input type="file" accept="image/*" hidden onChange={(e) => { pickImage(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {bgImage && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="upload-preview" src={bgImage} alt="Your uploaded image" />
                  <button className="secondary" onClick={() => setBgImage(null)}>Remove</button>
                </>
              )}
            </div>
            <span className="hint">Your image becomes a collage background during the game. It stays on your device.</span>
          </div>
          <button className="pink" style={{ width: '100%', fontSize: 17 }} onClick={() => start()}>Start the game →</button>
          <details className="dev-tools">
            <summary>Dev tools</summary>
            <label className="dev-option">
              <input type="checkbox" checked={quickGame} onChange={(e) => setQuickGame(e.target.checked)} />
              <span>
                1 card game
                <small>Win by placing a single card (target overrides the win condition above). Other settings stay as selected.</small>
              </span>
            </label>
          </details>
          <p className="hint">Pass-and-play on one screen. Keep the screen visible to everyone; the answer is revealed after each guess.</p>
        </section>
        <Footer />
      </main>
    );
  }

  const active = players[turn];
  const pct = Math.min(100, (active.cards.length / target) * 100);

  return (
    <main className="wrap">
      {bgImage && <Collage src={bgImage} />}
      <Header />
      <section>
        <div className="game-head">
          <div>
            <div className="turn">
              {active.name}’s turn <small>Round {round} · {deck.length} cards left in deck</small>
            </div>
            <small className="hint">First to {target} cards wins</small>
            <div className="progress"><i style={{ width: pct + '%' }} /></div>
          </div>
          <button className="secondary" onClick={() => setShowRules(true)}>How to play</button>
        </div>
        <div className="players">
          {players.map((p, i) => (
            <span key={i} className={`player-chip${i === turn ? ' active' : ''}`}>
              {p.name} · <b>{p.cards.length}/{target}</b> · ✦ {p.tokens}
            </span>
          ))}
        </div>
        <div className="layout">
          <section className="panel card-stage">
            <div className="eyebrow">
              {phase === 'guess' ? 'New meme card' : phase === 'steal' ? 'Steal window' : phase === 'correct' || stolen ? 'Timeline updated' : 'The year is revealed'}
            </div>
            <h2 className="meme-title">{current!.name}</h2>
            <div className="meme-art">
              {image && (
                <a href={current!.kymUrl} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={`Image for ${current!.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImage(null)}
                  />
                </a>
              )}
              <div className="era">{current!.era.toUpperCase()}</div>
            </div>
            <div className="card-label">
              {phase === 'guess'
                ? 'When did this meme first appear?'
                : phase === 'steal'
                ? `${active.name} has locked in a guess. Opponents can try to steal.`
                : phase === 'correct'
                ? `${resultPlayer} placed it correctly.`
                : `${active.name} missed the date.`}
            </div>
            <a className="source-link" href={current!.kymUrl} target="_blank" rel="noopener noreferrer">{image ? `Image: ${image.source} · ` : ''}Know Your Meme ↗</a>

            {phase === 'guess' && (
              <div className="guess-area choices">
                <input
                  type="number"
                  inputMode="numeric"
                  min={MIN_YEAR}
                  max={MAX_YEAR}
                  placeholder="e.g. 2012"
                  style={{ maxWidth: 170 }}
                  value={yearInput}
                  onChange={(e) => setYearInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
                />
                <button onClick={submitGuess}>Lock in year</button>
              </div>
            )}

            {result && (
              <div className={`result ${result.ok ? 'good' : 'bad'}`}>
                <h3>{result.ok ? 'Correct placement!' : 'Not quite!'}</h3>
                <p><b>{current!.name}</b> first appeared around <b>{current!.year}</b>.</p>
                <p>{active.name} chose {result.year}. {current!.note}</p>
                {result.extra.map((e, i) => (
                  <p key={i}>{e.endsWith('stole the card!') ? <b>{e}</b> : e}</p>
                ))}
              </div>
            )}

            {stealer && (
              <div className="steal-box" key={stealQueue[0]}>
                <b>{stealer.name}, want to steal this meme?</b>
                <p className="small">Spend 1 token to guess a year for this card in your own timeline. If {active.name} misses, the first correct steal wins it. The answer stays hidden until everyone has chosen.</p>
                <div className="field">
                  <label>YOUR YEAR GUESS</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    placeholder="e.g. 2014"
                    autoFocus
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && attemptSteal()}
                  />
                </div>
                <div className="actions">
                  <button className="gold" onClick={attemptSteal}>Lock in steal</button>
                  <button className="secondary" onClick={() => advanceSteal()}>Pass</button>
                </div>
              </div>
            )}

            <div className="actions">
              {phase === 'guess' && <span className="small">Place this card somewhere in your timeline by choosing its year.</span>}
              {done && winner === null && (
                <button onClick={nextTurn}>
                  Next player →
                </button>
              )}
            </div>
          </section>

          <aside className="panel timeline">
            <h2>Timelines</h2>
            <p className="hint" style={{ marginTop: -5 }}>Cards are shown oldest → newest.</p>
            <div className="timeline-list timeline-panels">
              {players.map((p, i) => (
                <div key={i} style={{ marginBottom: 8 }}>
                  <b style={{ fontSize: 13 }}>{p.name}</b>
                  <div className="timeline-list">
                    {[...p.cards].sort(byYear).map((c) => (
                      <div key={c.id} className="timeline-card">
                        <div><strong>{c.name}</strong><small>{c.era}</small></div>
                        <span className="year">{c.year}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="small">First player to reach the target number of cards wins.</div>
          </aside>
        </div>
      </section>
      <Footer />

      {winner !== null && (
        <div className="modal-back">
          <Confetti src={bgImage} />
          <div className="modal center">
            <div className="eyebrow">Meme historian crowned</div>
            <h1>🏆 {players[winner].name} wins!</h1>
            <p>They built a timeline of {players[winner].cards.length} memes in {round} rounds and proved their internet-era knowledge.</p>
            <table className="standings">
              <thead>
                <tr><th>#</th><th>Player</th><th>Cards</th><th>Correct</th><th>Steals</th><th>✦ left</th></tr>
              </thead>
              <tbody>
                {players
                  .map((p, i) => ({ p, i }))
                  .sort((a, b) => (a.i === winner ? -1 : b.i === winner ? 1 : b.p.cards.length - a.p.cards.length))
                  .map(({ p, i }, rank) => (
                    <tr key={i} className={i === winner ? 'win' : ''}>
                      <td>{rank + 1}</td><td>{p.name}</td><td>{p.cards.length}</td><td>{p.correct}</td><td>{p.steals}</td><td>{p.tokens}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <div className="actions">
              <button className="pink" onClick={() => start(true)}>Rematch (same players)</button>
              <button className="secondary" onClick={() => { setStarted(false); setWinner(null); setCurrent(null); }}>New game</button>
            </div>
          </div>
        </div>
      )}

      {showRules && (
        <div className="modal-back" onClick={() => setShowRules(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>How to play MemeTime</h2>
            <ol>
              <li>Each player starts with one random meme card already dated in their timeline.</li>
              <li>On your turn, identify the meme and choose a year. The year is hidden until you answer.</li>
              <li>Your card must fit chronologically between the cards already in your timeline. Exact year ties are allowed.</li>
              <li>After you lock in a year, opponents with tokens may each spend one to guess a year for the card in their own timeline, before the answer is revealed. If you miss, the first correct steal wins the card; if you are right, you keep it and their tokens are lost.</li>
              <li>First player to reach the chosen card target wins. If nobody steals a missed card, it is discarded.</li>
            </ol>
            <p className="small">Dates represent approximate first emergence of a meme format, not necessarily its peak popularity. Some origins are disputed or gradual.</p>
            <button onClick={() => setShowRules(false)}>Got it</button>
          </div>
        </div>
      )}
    </main>
  );
}

function Header() {
  return (
    <header className="top">
      <div className="brand">MEME<span>TIME</span> ✦</div>
      <div className="tag">A chronological meme party game</div>
    </header>
  );
}

function Footer() {
  return <footer>MEMETIME · A fan-made party game concept. Not affiliated with Hitster or Imgflip.</footer>;
}

function Collage({ src }: { src: string }) {
  return (
    <div className="collage" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <i
          key={i}
          style={{
            backgroundImage: `url(${src})`,
            transform: `rotate(${((i * 37) % 21) - 10}deg) scale(${0.92 + ((i * 13) % 10) / 50})`,
          }}
        />
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ['#ff6b9d', '#6de4df', '#ffd166', '#8ce99a', '#ff8787', '#b197fc'];

function Confetti({ src }: { src: string | null }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 120 + Math.random() * 360;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 80,
          fall: 500 + Math.random() * 400,
          rot: (Math.random() - 0.5) * 1440,
          size: src ? 18 + Math.random() * 22 : 7 + Math.random() * 7,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          delay: Math.random() * 0.25,
          dur: 2.6 + Math.random() * 1.8,
        };
      }),
    [src],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((c, i) => (
        <i
          key={i}
          style={
            {
              ...(src ? { backgroundImage: `url(${src})` } : { backgroundColor: c.color }),
              width: c.size,
              height: src ? c.size : c.size * 1.6,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.dur}s`,
              '--dx': `${c.dx}px`,
              '--dy': `${c.dy}px`,
              '--fall': `${c.fall}px`,
              '--rot': `${c.rot}deg`,
            } as unknown as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
