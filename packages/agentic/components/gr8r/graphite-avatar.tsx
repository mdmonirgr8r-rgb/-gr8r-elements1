'use client';
import { useState, type CSSProperties } from 'react';
import { I } from '@/components/gr8r/graphite-ui';
import { person } from '@/lib/gr8r/graphite-people';

/** Tinted pairs: a soft fill and a deep ink of the same hue. A name always maps to the same pair. */
const TONES = [['#ffe4da', '#b8330c'], ['#fcebc7', '#8a5200'], ['#d8f1e4', '#11704b'], ['#dce8ff', '#1d56c4'], ['#e9e2ff', '#5236c9'], ['#ffe1ee', '#a82a64'], ['#e5e8ee', '#414b60'], ['#d5f1f3', '#0a6f7b']];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export const toneOf = (name: string) => TONES[hash(name) % TONES.length];

export type Presence = 'online' | 'away' | 'busy' | 'offline';
/** A person's photo when there is one, tinted initials when there is not. Icons stand in for teams and bots. */
export function Avatar({ name, size = 40, presence, square, icon, speaking, photo = true, style }: { name: string; size?: number; presence?: Presence; square?: boolean; icon?: string; speaking?: boolean; photo?: boolean; style?: CSSProperties }) {
  const [bg, fg] = toneOf(name), small = size < 24, src = photo && !icon ? person(name)?.photo : undefined;
  return <span role="img" aria-label={[name, presence, speaking && 'speaking'].filter(Boolean).join(', ')} className="k-av" data-sq={square || !!icon} data-speak={speaking}
    style={{ width: size, height: size, fontSize: Math.round(size * (small ? .42 : .36)), background: bg, color: fg, ['--d' as string]: `${Math.max(7, Math.round(size * .27))}px`, ...style }}>
    {src ? <img src={src} alt="" width={size} height={size} loading="lazy" draggable={false} className="k-av-img" /> : icon ? <I n={icon} size={Math.round(size * .5)} style="duotone" color={fg} /> : <span aria-hidden>{small ? initials(name)[0] : initials(name)}</span>}
    {presence && <i className="k-av-dot" data-s={presence} aria-hidden />}
  </span>;
}

export function AvatarStack({ names, size = 34, max = 4 }: { names: string[]; size?: number; max?: number }) {
  const shown = names.slice(0, max), rest = names.slice(max);
  return <div className="k-stack" role="group" aria-label={`${names.length} people: ${names.join(', ')}`}>
    {shown.map((n) => <span key={n} className="k-stack-item" data-tip={n}><Avatar name={n} size={size} /></span>)}
    {rest.length > 0 && <span className="k-stack-item" data-tip={rest.join(', ')}><span className="k-stack-more" style={{ height: size, minWidth: size }}>+{rest.length}</span></span>}
  </div>;
}

export type AgentState = 'idle' | 'thinking' | 'working' | 'waiting' | 'done';
export function AgentOrb({ state = 'idle', size = 44 }: { state?: AgentState; size?: number }) {
  return <span className="k-orb" data-s={state} role="img" aria-label={`Agent, ${state}`} style={{ width: size, height: size, ['--blur' as string]: `${Math.max(3, size / 8)}px` }}>
    <span className="k-orb-core" />{state === 'done' && <span className="k-orb-mark"><I n="check" size={Math.round(size * .42)} stroke={2.4} /></span>}
  </span>;
}

const TEAM = ['Lena Ortiz', 'Peter Hale', 'Sofia Reyes', 'Omar Haddad', 'Iris Lind', 'Kai Santos', 'Emma Novak', 'Daniel Weiss'];
const SIZES = [20, 24, 32, 40, 52, 64];
const PRES: [Presence][] = [['online'], ['away'], ['busy'], ['offline']];

export function AvatarDemo() {
  const [sq, setSq] = useState(false), [talk, setTalk] = useState(1), [card, setCard] = useState(false), lena = person('Lena Ortiz')!;
  return <div className="k-sheetset">
    <section className="k-sheet"><div className="k-sheet-head"><h5>Sizes</h5><div className="k-seg k-seg-sm" role="radiogroup" aria-label="Shape"><span className="k-seg-thumb" style={{ transform: sq ? 'translateX(100%)' : 'none' }} />{([['Round', false], ['Square', true]] as const).map(([l, v]) => <button key={l} role="radio" aria-checked={sq === v} onClick={() => setSq(v)}>{l}</button>)}</div></div>
      <div className="k-av-row" style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>{SIZES.map((s, i) => <Avatar key={s} name={TEAM[i]} size={s} square={sq} />)}</div></section>
    <section className="k-sheet"><div className="k-sheet-head"><h5>Presence</h5><h5>Group</h5></div><div className="k-av-row" style={{ justifyContent: 'space-between' }}><div className="k-av-row" style={{ gap: 10 }}>{PRES.map(([p], i) => <Avatar key={p} name={TEAM[i + 2]} size={34} presence={p} square={sq} />)}</div><AvatarStack names={TEAM} size={30} /></div></section>
    <section className="k-sheet"><div className="k-sheet-head"><h5>In a call</h5><h5>No photo</h5></div>
      <div className="k-av-row" style={{ justifyContent: 'space-between' }}><div className="k-av-row" style={{ gap: 6 }}>{TEAM.slice(0, 4).map((n, i) => <button key={n} className="k-call-p k-press" aria-pressed={talk === i} aria-label={`${n}${talk === i ? ', speaking' : ''}`} onClick={() => setTalk(i)}><Avatar name={n} size={36} speaking={talk === i} square={sq} /></button>)}</div>
        <div className="k-av-row" style={{ gap: 8 }}><Avatar name="Ravi Kumar" size={34} square={sq} /><Avatar name="Design team" icon="palette" size={34} /><Avatar name="Billing bot" icon="robot" size={34} /></div></div></section>
    <p className="k-line">Assigned to <span className="k-hc-wrap" onMouseEnter={() => setCard(true)} onMouseLeave={() => setCard(false)}><button className="k-chip" onFocus={() => setCard(true)} onBlur={() => setCard(false)}><Avatar name="Lena Ortiz" size={20} />Lena Ortiz</button>
      {card && <span className="k-hc" role="tooltip"><Avatar name="Lena Ortiz" size={40} presence="online" /><span><b>{lena.name}</b><small>{lena.role}, Lisbon</small><small className="k-hc-time"><I n="clock" size={12} />4:12 pm local time</small></span></span>}</span>
      and <span className="k-chip"><AgentOrb size={20} state="working" />Scout</span></p>
  </div>;
}

const STATES: { s: AgentState; label: string; line: string }[] = [
  { s: 'idle', label: 'Resting', line: 'Ready when you are' },
  { s: 'thinking', label: 'Thinking', line: 'Reading 14 quotes from suppliers' },
  { s: 'working', label: 'Working', line: 'Writing the order, step 3 of 5' },
  { s: 'waiting', label: 'Needs you', line: 'Waiting for your approval on $2,400' },
  { s: 'done', label: 'Done', line: 'Order sent to Nordpak' },
];
export function AgentAvatarDemo() {
  const [at, setAt] = useState(1), cur = STATES[at];
  return <div className="k-agents">
    <div className="k-agent-hero"><AgentOrb state={cur.s} size={56} /><div style={{ minWidth: 0 }}><b>Scout</b><p key={cur.s} className="k-in">{cur.line}</p></div></div>
    <div className="k-states" role="radiogroup" aria-label="Agent state">{STATES.map((x, i) => <button key={x.s} role="radio" className="k-press" aria-checked={i === at} onClick={() => setAt(i)}><AgentOrb state={x.s} size={30} />{x.label}</button>)}</div>
  </div>;
}
