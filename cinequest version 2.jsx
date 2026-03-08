import { useState, useEffect, useCallback } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────
const PRELOADED = [
  { id:'tt0111161', title:'The Shawshank Redemption', year:1994, genre:'Drama',     rating:9.3 },
  { id:'tt0068646', title:'The Godfather',             year:1972, genre:'Drama',     rating:9.2 },
  { id:'tt0468569', title:'The Dark Knight',           year:2008, genre:'Action',    rating:9.0 },
  { id:'tt0110912', title:'Pulp Fiction',              year:1994, genre:'Thriller',  rating:8.9 },
  { id:'tt1375666', title:'Inception',                 year:2010, genre:'Sci-Fi',    rating:8.8 },
  { id:'tt0133093', title:'The Matrix',                year:1999, genre:'Sci-Fi',    rating:8.7 },
  { id:'tt0137523', title:'Fight Club',                year:1999, genre:'Thriller',  rating:8.8 },
  { id:'tt0109830', title:'Forrest Gump',              year:1994, genre:'Drama',     rating:8.8 },
  { id:'tt0816692', title:'Interstellar',              year:2014, genre:'Sci-Fi',    rating:8.7 },
  { id:'tt0172495', title:'Gladiator',                 year:2000, genre:'Action',    rating:8.5 },
  { id:'tt0114369', title:'Se7en',                     year:1995, genre:'Thriller',  rating:8.6 },
  { id:'tt0099685', title:'Goodfellas',                year:1990, genre:'Drama',     rating:8.7 },
  { id:'tt0245429', title:'Spirited Away',             year:2001, genre:'Animation', rating:8.6 },
  { id:'tt0407887', title:'The Departed',              year:2006, genre:'Thriller',  rating:8.5 },
  { id:'tt0034583', title:'Casablanca',                year:1942, genre:'Romance',   rating:8.5 },
  { id:'tt0082971', title:'Raiders of the Lost Ark',  year:1981, genre:'Action',    rating:8.4 },
  { id:'tt0114709', title:'Toy Story',                 year:1995, genre:'Animation', rating:8.3 },
  { id:'tt0211915', title:'Amélie',                    year:2001, genre:'Romance',   rating:8.3 },
  { id:'tt0120689', title:'The Green Mile',            year:1999, genre:'Drama',     rating:8.6 },
  { id:'tt0102926', title:'Silence of the Lambs',      year:1991, genre:'Thriller',  rating:8.6 },
  { id:'tt0088763', title:'Back to the Future',        year:1985, genre:'Sci-Fi',    rating:8.5 },
  { id:'tt0108052', title:"Schindler's List",          year:1993, genre:'Drama',     rating:8.9 },
  { id:'tt0120815', title:'Saving Private Ryan',       year:1998, genre:'Drama',     rating:8.6 },
  { id:'tt0167260', title:'Return of the King',        year:2003, genre:'Fantasy',   rating:8.9 },
  { id:'tt0120737', title:'Fellowship of the Ring',   year:2001, genre:'Fantasy',   rating:8.8 },
  { id:'tt0317248', title:'City of God',               year:2002, genre:'Drama',     rating:8.6 },
  { id:'tt0071562', title:'The Godfather Part II',     year:1974, genre:'Drama',     rating:9.0 },
  { id:'tt0050083', title:'12 Angry Men',              year:1957, genre:'Drama',     rating:9.0 },
  { id:'tt0114814', title:'The Usual Suspects',        year:1995, genre:'Thriller',  rating:8.5 },
  { id:'tt0120586', title:'American History X',        year:1998, genre:'Drama',     rating:8.5 },
];

const GENRE_META = {
  Action:     { color:'#FF2D78', bg:'#2D0A15', emoji:'💥' },
  Drama:      { color:'#BF5AF2', bg:'#1A0B26', emoji:'🎭' },
  Comedy:     { color:'#FFE600', bg:'#262000', emoji:'😂' },
  Horror:     { color:'#FF4500', bg:'#2D0C00', emoji:'👻' },
  'Sci-Fi':   { color:'#00F5D4', bg:'#00261F', emoji:'🚀' },
  Romance:    { color:'#FF6FA8', bg:'#2D0A1C', emoji:'💕' },
  Thriller:   { color:'#A78BFA', bg:'#150D26', emoji:'🔪' },
  Animation:  { color:'#38BDF8', bg:'#0A1A2D', emoji:'✨' },
  Documentary:{ color:'#34D399', bg:'#062018', emoji:'📽️' },
  Fantasy:    { color:'#C084FC', bg:'#180E2D', emoji:'🧙' },
};

const AWARDS_CFG = [
  { id:'first_watch',   icon:'🎬', name:'First Scene',    desc:'Watch your first movie',      rarity:'common',    xpBonus:50,   check:s=>s.totalWatched>=1 },
  { id:'five_films',    icon:'🎞️', name:'Main Character', desc:'Watch 5 movies',              rarity:'common',    xpBonus:100,  check:s=>s.totalWatched>=5 },
  { id:'twenty_films',  icon:'🍿', name:'Popcorn Era',    desc:'Watch 20 movies',             rarity:'rare',      xpBonus:300,  check:s=>s.totalWatched>=20 },
  { id:'streak_3',      icon:'🔥', name:'On Fire',        desc:'3-day streak',                rarity:'common',    xpBonus:75,   check:s=>s.streak>=3 },
  { id:'streak_7',      icon:'💥', name:'Week Unlocked',  desc:'7-day streak',                rarity:'rare',      xpBonus:200,  check:s=>s.streak>=7 },
  { id:'streak_30',     icon:'⚡', name:'Unstoppable',    desc:'30-day streak',               rarity:'legendary', xpBonus:750,  check:s=>s.streak>=30 },
  { id:'marathon',      icon:'🏃', name:'No Days Off',    desc:'3+ movies in one day',        rarity:'rare',      xpBonus:250,  check:s=>s.maxDayCount>=3 },
  { id:'genre_exp',     icon:'🌍', name:'Genre Hopper',   desc:'Watch 5 different genres',    rarity:'rare',      xpBonus:200,  check:s=>s.genresWatched>=5 },
  { id:'classic',       icon:'🎥', name:'Old School',     desc:'Watch a pre-1980 film',       rarity:'uncommon',  xpBonus:150,  check:s=>s.watchedClassic },
  { id:'night_owl',     icon:'🦉', name:'Night Mode',     desc:'Log a movie after midnight',  rarity:'uncommon',  xpBonus:100,  check:s=>s.nightOwl },
  { id:'squad_goals',   icon:'🤝', name:'Squad Goals',    desc:'Add to shared watchlist',     rarity:'uncommon',  xpBonus:100,  check:s=>s.addedToShared },
  { id:'weekend_binge', icon:'🛋️', name:'Weekend Mode',   desc:'5 movies in one weekend',     rarity:'epic',      xpBonus:400,  check:s=>s.maxWeekendCount>=5 },
  { id:'hundred_films', icon:'👑', name:'Century',        desc:'Watch 100 movies',            rarity:'legendary', xpBonus:1000, check:s=>s.totalWatched>=100 },
];

const MOCK_FRIENDS = [
  { id:'f1', name:'Alex Chen',  handle:'@alex',  avatar:'🎯', xp:4200, streak:12, level:9,  totalWatched:47  },
  { id:'f2', name:'Maya J',     handle:'@mayaj', avatar:'🎬', xp:6800, streak:3,  level:14, totalWatched:89  },
  { id:'f3', name:'Sam Torres', handle:'@sammy', avatar:'🍿', xp:2100, streak:0,  level:5,  totalWatched:23  },
  { id:'f4', name:'Jamie Park', handle:'@jpxrk', avatar:'⭐', xp:9500, streak:21, level:20, totalWatched:134 },
  { id:'f5', name:'Riley Smith',handle:'@riley', avatar:'🎭', xp:3700, streak:5,  level:8,  totalWatched:38  },
];

const QUESTS_BASE = [
  { id:'q1', type:'daily',   name:'Daily Drop',       desc:'Watch any movie today',     target:1, xp:150, icon:'🎯', color:'#FFE600', genre:null },
  { id:'q2', type:'daily',   name:'Thriller Night',   desc:'Watch a Thriller today',    target:1, xp:200, icon:'🔪', color:'#A78BFA', genre:'Thriller' },
  { id:'q3', type:'weekly',  name:'Weekly Grind',     desc:'Watch 3 movies this week',  target:3, xp:400, icon:'📅', color:'#38BDF8', genre:null },
  { id:'q4', type:'weekly',  name:'Five a Week',      desc:'Watch 5 movies this week',  target:5, xp:700, icon:'⚡', color:'#FF2D78', genre:null },
  { id:'q5', type:'weekend', name:'Weekend Marathon', desc:'3 movies this weekend',     target:3, xp:500, icon:'🏃', color:'#00F5D4', genre:null },
  { id:'q6', type:'genre',   name:'Action Packed',    desc:'Watch 2 Action movies',     target:2, xp:300, icon:'💥', color:'#FF2D78', genre:'Action' },
  { id:'q7', type:'genre',   name:'Space Explorer',   desc:'Watch 2 Sci-Fi movies',     target:2, xp:300, icon:'🚀', color:'#00F5D4', genre:'Sci-Fi' },
  { id:'q8', type:'friend',  name:'Squad Sync',       desc:'Add a movie to squad list', target:1, xp:250, icon:'🤝', color:'#C084FC', genre:null },
];

const RARITY = {
  common:    { color:'#9CA3AF', label:'COMMON'    },
  uncommon:  { color:'#00F5D4', label:'UNCOMMON'  },
  rare:      { color:'#38BDF8', label:'RARE'      },
  epic:      { color:'#C084FC', label:'EPIC'      },
  legendary: { color:'#FFE600', label:'LEGENDARY' },
};

const ONBOARD_GENRES = ['Action','Drama','Sci-Fi','Horror','Comedy','Romance','Thriller','Animation','Fantasy','Documentary'];

const calcLevel = xp => Math.floor(xp / 500) + 1;
const xpInLevel = xp => { const l = calcLevel(xp); return { level:l, cur:xp-(l-1)*500, max:500 }; };

// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@400;500;700;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
  ::-webkit-scrollbar{width:0;height:0}
  input,button,textarea{font-family:'Plus Jakarta Sans',sans-serif}

  @keyframes orb1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-20px) scale(1.08)}66%{transform:translate(-15px,15px) scale(.95)}}
  @keyframes orb2{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-22px,18px) scale(.92)}66%{transform:translate(18px,-12px) scale(1.06)}}
  @keyframes orb3{0%,100%{transform:translate(0,0)}50%{transform:translate(12px,22px)}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pop{0%{transform:scale(.8);opacity:0}65%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
  @keyframes toastIn{from{opacity:0;transform:translateX(110%)}to{opacity:1;transform:translateX(0)}}
  @keyframes fireFlicker{0%,100%{transform:scaleY(1) rotate(-2deg)}50%{transform:scaleY(1.12) rotate(2deg)}}
  @keyframes glowPulse{0%,100%{box-shadow:0 0 10px 2px var(--gc,#FF2D78)}50%{box-shadow:0 0 24px 6px var(--gc,#FF2D78)}}
  @keyframes shimmerMove{0%{background-position:200% center}100%{background-position:-200% center}}
  @keyframes cardIn{from{opacity:0;transform:scale(.97) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
  @keyframes spin{to{transform:rotate(360deg)}}

  .page{animation:fadeUp .32s cubic-bezier(.25,.46,.45,.94) both}
  .card-in{animation:cardIn .25s cubic-bezier(.25,.46,.45,.94) both}
  .tap{transition:transform .12s;cursor:pointer}
  .tap:active{transform:scale(.95)}
  .gp{animation:glowPulse 3s ease-in-out infinite}
`;

// ─── SMALL REUSABLE COMPONENTS ───────────────────────────────────────────────
const Glass = ({ ch, s={}, cl='', onClick }) => (
  <div className={cl} onClick={onClick} style={{
    background:'rgba(18,18,28,.75)', backdropFilter:'blur(14px)',
    border:'1px solid rgba(255,255,255,.08)', borderRadius:22, ...s
  }}>{ch}</div>
);

const Pill = ({ ch, active, color='#FF2D78', onClick, s={} }) => (
  <button onClick={onClick} className="tap" style={{
    padding:'9px 18px', borderRadius:50, border:`1.5px solid ${active?color:'rgba(255,255,255,.1)'}`,
    background:active?`${color}20`:'rgba(255,255,255,.04)',
    color:active?color:'rgba(255,255,255,.45)', fontSize:12, fontWeight:700, cursor:'pointer',
    boxShadow:active?`0 0 14px ${color}40`:'none', transition:'all .18s', whiteSpace:'nowrap', ...s
  }}>{ch}</button>
);

const NBtn = ({ ch, color='#FF2D78', onClick, s={}, full=false, outline=false, disabled=false }) => (
  <button onClick={onClick} disabled={disabled} className="tap" style={{
    width:full?'100%':'auto', padding:'14px 28px', borderRadius:50,
    border: outline?`1.5px solid ${color}`:'none',
    background: outline?'transparent':color,
    color: outline?color:'#08080E', fontWeight:800, fontSize:15,
    cursor:disabled?'not-allowed':'pointer', opacity:disabled?.45:1,
    boxShadow:outline?'none':`0 0 20px ${color}50`,
    transition:'all .15s', ...s
  }}>{ch}</button>
);

function XPStrip({ xp, s={} }) {
  const { level, cur, max } = xpInLevel(xp);
  const pct = Math.round(cur/max*100);
  return (
    <div style={s}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
        <span style={{ fontFamily:"'Unbounded',cursive", fontSize:10, color:'#FF2D78', letterSpacing:.8 }}>LVL {level}</span>
        <span style={{ fontSize:10, color:'rgba(255,255,255,.3)', fontWeight:600 }}>{cur}/{max} XP</span>
      </div>
      <div style={{ height:5, background:'rgba(255,255,255,.07)', borderRadius:99, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, borderRadius:99,
          background:'linear-gradient(90deg,#FF2D78,#FF6FA8)',
          boxShadow:'0 0 8px #FF2D7880', transition:'width .7s cubic-bezier(.25,.46,.45,.94)' }}/>
      </div>
    </div>
  );
}

function ToastMsg({ msg, type }) {
  const bg = type==='award'?'linear-gradient(135deg,#7C3AED,#BF5AF2)':
             type==='info' ?'linear-gradient(135deg,#1E293B,#334155)':
                            'linear-gradient(135deg,#C2185B,#FF2D78)';
  return (
    <div style={{ position:'fixed', top:18, right:18, zIndex:9999,
      background:bg, borderRadius:16, padding:'12px 18px',
      maxWidth:300, boxShadow:'0 8px 32px rgba(0,0,0,.55)',
      animation:'toastIn .3s cubic-bezier(.25,.46,.45,.94)',
      fontSize:13, fontWeight:700, color:'#fff',
      border:'1px solid rgba(255,255,255,.15)', backdropFilter:'blur(10px)' }}>{msg}</div>
  );
}

// ─── ONBOARDING ──────────────────────────────────────────────────────────────
function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [genres, setGenres] = useState([]);
  const [name, setName] = useState('');
  const [focused, setFocused] = useState(false);

  const toggle = g => setGenres(p => p.includes(g)?p.filter(x=>x!==g):[...p,g]);

  return (
    <div style={{ position:'relative', width:'100%', height:'100%', overflow:'hidden', background:'#08080E' }}>
      {/* BG orbs */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', overflow:'hidden' }}>
        {[
          { w:320, h:320, top:'-8%', left:'-12%', c:'rgba(255,45,120,.22)', a:'orb1 8s ease-in-out infinite' },
          { w:260, h:260, top:'28%', right:'-8%', c:'rgba(0,245,212,.16)', a:'orb2 11s ease-in-out infinite' },
          { w:180, h:180, bottom:'12%', left:'18%', c:'rgba(255,230,0,.13)', a:'orb3 13s ease-in-out infinite' },
        ].map((o,i)=>(
          <div key={i} style={{ position:'absolute', width:o.w, height:o.h, borderRadius:'50%',
            top:o.top, left:o.left, right:o.right, bottom:o.bottom,
            background:`radial-gradient(circle,${o.c} 0%,transparent 70%)`,
            animation:o.a }}/>
        ))}
      </div>
      {/* Grain */}
      <div style={{ position:'absolute', inset:0, opacity:.035, pointerEvents:'none',
        backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }}/>

      {/* Step 0 – Hero */}
      {step===0&&(
        <div className="page" style={{ height:'100%', display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center', padding:'0 28px', textAlign:'center' }}>
          <div style={{ fontSize:60, marginBottom:18, animation:'pop .5s cubic-bezier(.25,.46,.45,.94)' }}>🎬</div>
          <h1 style={{ fontFamily:"'Unbounded',cursive", fontSize:36, fontWeight:900, lineHeight:1.05,
            marginBottom:18, letterSpacing:-1.5,
            background:'linear-gradient(135deg,#FF2D78 0%,#FF6FA8 40%,#FFE600 100%)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            backgroundSize:'200%', animation:'shimmerMove 4s linear infinite' }}>
            CINE<br/>QUEST
          </h1>
          <p style={{ fontSize:17, color:'rgba(255,255,255,.55)', lineHeight:1.6, marginBottom:10, fontWeight:600 }}>
            Cinema. But make it a game.
          </p>
          <p style={{ fontSize:13, color:'rgba(255,255,255,.28)', lineHeight:1.8, marginBottom:52, maxWidth:260 }}>
            Streaks · Quests · Squads<br/>Watch movies. Earn clout. 🏆
          </p>
          <NBtn ch="Let's Go 🚀" full onClick={()=>setStep(1)} s={{ fontSize:16, padding:'16px 0', borderRadius:50 }}/>
          <button onClick={()=>onDone('CinePlayer')} style={{ marginTop:20, background:'none',
            border:'none', color:'rgba(255,255,255,.3)', fontSize:13, cursor:'pointer', fontWeight:600 }}>
            Already have an account →
          </button>
        </div>
      )}

      {/* Step 1 – Genres */}
      {step===1&&(
        <div className="page" style={{ height:'100%', display:'flex', flexDirection:'column',
          padding:'60px 24px 32px', overflow:'auto' }}>
          <div style={{ fontFamily:"'Unbounded',cursive", fontSize:10, color:'#FF2D78', letterSpacing:2, marginBottom:10 }}>STEP 1 OF 2</div>
          <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:26, fontWeight:900, lineHeight:1.15,
            marginBottom:8, letterSpacing:-.5, color:'#F0F0FF' }}>What's your<br/>movie vibe?</h2>
          <p style={{ fontSize:14, color:'rgba(255,255,255,.38)', marginBottom:28, fontWeight:500 }}>Pick at least 2 genres</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:10, flex:1 }}>
            {ONBOARD_GENRES.map(g=>{
              const m=GENRE_META[g]||{ color:'#FF2D78', emoji:'🎬' };
              const sel=genres.includes(g);
              return (
                <button key={g} onClick={()=>toggle(g)} className="tap" style={{
                  padding:'11px 20px', borderRadius:50, border:`1.5px solid ${sel?m.color:'rgba(255,255,255,.1)'}`,
                  background:sel?`${m.color}20`:'rgba(255,255,255,.04)',
                  color:sel?m.color:'rgba(255,255,255,.5)', fontSize:14, fontWeight:700, cursor:'pointer',
                  boxShadow:sel?`0 0 16px ${m.color}44`:'none', transition:'all .18s' }}>
                  {m.emoji} {g}
                </button>
              );
            })}
          </div>
          <NBtn ch="Continue →" full onClick={()=>genres.length>=2&&setStep(2)}
            disabled={genres.length<2} s={{ marginTop:24, fontSize:16, padding:'16px 0' }}/>
        </div>
      )}

      {/* Step 2 – Username */}
      {step===2&&(
        <div className="page" style={{ height:'100%', display:'flex', flexDirection:'column',
          padding:'60px 24px 32px', justifyContent:'center' }}>
          <div style={{ fontFamily:"'Unbounded',cursive", fontSize:10, color:'#FF2D78', letterSpacing:2, marginBottom:10 }}>STEP 2 OF 2</div>
          <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:26, fontWeight:900, lineHeight:1.15,
            marginBottom:8, letterSpacing:-.5, color:'#F0F0FF' }}>What do we<br/>call you?</h2>
          <p style={{ fontSize:14, color:'rgba(255,255,255,.38)', marginBottom:32, fontWeight:500 }}>Your gamer tag on the leaderboard</p>
          <div style={{ position:'relative', marginBottom:10 }}>
            <span style={{ position:'absolute', left:18, top:'50%', transform:'translateY(-50%)',
              fontSize:14, color:'rgba(255,255,255,.3)', fontWeight:700 }}>@</span>
            <input value={name} onChange={e=>setName(e.target.value.replace(/\s/g,''))}
              onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
              placeholder="yourname" maxLength={20}
              style={{ width:'100%', padding:'16px 18px 16px 36px', background:'rgba(255,255,255,.06)',
                border:`1.5px solid ${focused?'#FF2D78':'rgba(255,255,255,.1)'}`,
                borderRadius:16, color:'#F0F0FF', fontSize:16, fontWeight:600, outline:'none',
                boxShadow:focused?'0 0 18px rgba(255,45,120,.22)':'none', transition:'all .2s' }}/>
          </div>
          <p style={{ fontSize:11, color:'rgba(255,255,255,.2)', marginBottom:40, fontWeight:600 }}>No spaces · max 20 chars</p>
          <NBtn ch="Enter the Arena 🎬" full onClick={()=>name.length>=2&&onDone(name)}
            disabled={name.length<2} s={{ fontSize:16, padding:'16px 0' }}/>
        </div>
      )}

      {/* Step dots */}
      {step>0&&(
        <div style={{ position:'absolute', bottom:36, left:'50%', transform:'translateX(-50%)',
          display:'flex', gap:7 }}>
          {[1,2].map(i=>(
            <div key={i} style={{ width:i===step?22:6, height:6, borderRadius:99, transition:'all .3s',
              background:i<=step?'#FF2D78':'rgba(255,255,255,.15)' }}/>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MOVIE CARD ───────────────────────────────────────────────────────────────
function MovieCard({ movie, onWatch, onAdd, onSquad, inList, isWatched, compact=false }) {
  const m = GENRE_META[movie.genre] || GENRE_META.Drama;
  if (compact) return (
    <div className="card-in tap" style={{ background:'#0F0F1A', borderRadius:18, overflow:'hidden',
      border:'1px solid rgba(255,255,255,.07)' }}>
      <div style={{ height:120, background:`linear-gradient(145deg,${m.bg},${m.color}28)`,
        display:'flex', alignItems:'center', justifyContent:'center', fontSize:34, position:'relative' }}>
        {m.emoji}
        {isWatched&&<div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.55)',
          display:'flex', alignItems:'center', justifyContent:'center', fontSize:26 }}>✅</div>}
        {movie.rating&&<div style={{ position:'absolute', top:7, right:7, background:'rgba(0,0,0,.72)',
          borderRadius:8, padding:'2px 7px', fontSize:10, fontWeight:800, color:'#FFE600' }}>⭐{movie.rating}</div>}
      </div>
      <div style={{ padding:'10px 12px 12px' }}>
        <div style={{ fontSize:12, fontWeight:700, color:'#F0F0FF', marginBottom:2,
          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{movie.title}</div>
        <div style={{ fontSize:10, color:'rgba(255,255,255,.3)', marginBottom:9 }}>{movie.year} · {movie.genre}</div>
        <div style={{ display:'flex', gap:6 }}>
          <button onClick={e=>{e.stopPropagation();onWatch(movie)}} disabled={isWatched}
            style={{ flex:1, padding:'7px 0', borderRadius:10, border:'none', fontSize:10, fontWeight:800,
              background:isWatched?'rgba(255,255,255,.06)':'#FF2D78',
              color:isWatched?'rgba(255,255,255,.25)':'#fff',
              cursor:isWatched?'default':'pointer',
              boxShadow:isWatched?'none':'0 0 10px #FF2D7840' }}>
            {isWatched?'SEEN ✅':'✓ SEEN'}
          </button>
          <button onClick={e=>{e.stopPropagation();onAdd(movie)}} disabled={!!inList||isWatched}
            style={{ padding:'7px 11px', borderRadius:10, fontSize:12, fontWeight:800, cursor:'pointer',
              background:inList?'rgba(0,245,212,.12)':'rgba(255,255,255,.06)',
              border:`1px solid ${inList?'rgba(0,245,212,.4)':'rgba(255,255,255,.1)'}`,
              color:inList?'#00F5D4':'rgba(255,255,255,.4)' }}>
            {inList?'✓':'＋'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="card-in" style={{ background:'#0F0F1A', borderRadius:24, overflow:'hidden',
      border:'1px solid rgba(255,255,255,.08)', marginBottom:14 }}>
      <div style={{ height:170, background:`linear-gradient(145deg,${m.bg} 0%,${m.color}30 100%)`,
        position:'relative', display:'flex', alignItems:'center', justifyContent:'center', fontSize:60 }}>
        <span style={{ filter:isWatched?'grayscale(.6)':'none' }}>{m.emoji}</span>
        <div style={{ position:'absolute', top:12, left:12, background:`${m.color}22`,
          border:`1px solid ${m.color}44`, borderRadius:20, padding:'4px 12px',
          fontSize:10, fontWeight:800, color:m.color, letterSpacing:.5 }}>{movie.genre.toUpperCase()}</div>
        {movie.rating&&<div style={{ position:'absolute', top:12, right:12, background:'rgba(0,0,0,.7)',
          borderRadius:10, padding:'4px 10px', fontSize:12, fontWeight:800, color:'#FFE600' }}>⭐ {movie.rating}</div>}
        {isWatched&&<div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.52)',
          display:'flex', alignItems:'center', justifyContent:'center', fontSize:38 }}>✅</div>}
      </div>
      <div style={{ padding:'16px 18px 18px' }}>
        <h3 style={{ fontFamily:"'Unbounded',cursive", fontSize:15, fontWeight:700, color:'#F0F0FF',
          marginBottom:4, letterSpacing:-.3, lineHeight:1.3 }}>{movie.title}</h3>
        <span style={{ fontSize:12, color:'rgba(255,255,255,.3)', fontWeight:600, display:'block', marginBottom:14 }}>{movie.year}</span>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <button onClick={()=>onWatch(movie)} disabled={isWatched} className="tap"
            style={{ flex:1, padding:'12px 0', borderRadius:50, border:'none', fontSize:13, fontWeight:800,
              background:isWatched?'rgba(255,255,255,.07)':'linear-gradient(90deg,#FF2D78,#FF6FA8)',
              color:isWatched?'rgba(255,255,255,.3)':'#fff', cursor:isWatched?'default':'pointer',
              boxShadow:isWatched?'none':'0 0 18px rgba(255,45,120,.38)' }}>
            {isWatched?'✅ Already watched':'✓ Mark as watched · +100 XP'}
          </button>
          <button onClick={()=>onAdd(movie)} disabled={!!inList||isWatched} className="tap"
            style={{ width:44, height:44, borderRadius:'50%', border:`1.5px solid ${inList?'rgba(0,245,212,.5)':'rgba(255,255,255,.12)'}`,
              background:inList?'rgba(0,245,212,.12)':'rgba(255,255,255,.06)',
              color:inList?'#00F5D4':'rgba(255,255,255,.4)', fontSize:19,
              cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {inList?'✓':'＋'}
          </button>
          {onSquad&&<button onClick={()=>onSquad(movie)} className="tap"
            style={{ width:44, height:44, borderRadius:'50%', border:'1.5px solid rgba(192,132,252,.3)',
              background:'rgba(192,132,252,.1)', color:'#C084FC', fontSize:18,
              cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>🤝</button>}
        </div>
      </div>
    </div>
  );
}

// ─── BOTTOM NAV ──────────────────────────────────────────────────────────────
function BottomNav({ tab, setTab, badge }) {
  const tabs = [
    { id:'home',     icon:'🏠', label:'Home'   },
    { id:'discover', icon:'🔍', label:'Find'   },
    { id:'list',     icon:'📋', label:'List',  badge },
    { id:'quests',   icon:'⚔️', label:'Quests' },
    { id:'social',   icon:'👥', label:'Social' },
  ];
  return (
    <nav style={{ position:'absolute', bottom:0, left:0, right:0, height:74,
      background:'rgba(8,8,14,.92)', backdropFilter:'blur(22px)',
      borderTop:'1px solid rgba(255,255,255,.07)',
      display:'flex', alignItems:'center', justifyContent:'space-around', padding:'0 6px 8px', zIndex:100 }}>
      {tabs.map(t=>{
        const active=tab===t.id;
        return (
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3,
            background:'none', border:'none', cursor:'pointer', padding:'7px 0', position:'relative' }}>
            <div style={{ width:38, height:30, borderRadius:18, display:'flex', alignItems:'center',
              justifyContent:'center', fontSize:19, background:active?'rgba(255,45,120,.2)':'transparent', transition:'all .2s' }}>
              {t.icon}
            </div>
            <span style={{ fontSize:9, fontWeight:800, letterSpacing:.4, transition:'color .2s',
              color:active?'#FF2D78':'rgba(255,255,255,.28)' }}>{t.label.toUpperCase()}</span>
            {t.badge>0&&<div style={{ position:'absolute', top:3, right:'12%', background:'#FF2D78',
              color:'#fff', borderRadius:20, minWidth:15, height:15, fontSize:8, fontWeight:900,
              display:'flex', alignItems:'center', justifyContent:'center', padding:'0 3px' }}>{t.badge}</div>}
            {active&&<div style={{ position:'absolute', bottom:0, width:18, height:2, borderRadius:99, background:'#FF2D78' }}/>}
          </button>
        );
      })}
    </nav>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function CineQuest() {
  const [onboarded, setOnboarded] = useState(false);
  const [tab, setTab] = useState('home');
  const [socialSub, setSocialSub] = useState('leaderboard');
  const [user, setUser] = useState({
    name:'CinePlayer', xp:350, streak:3, lastDate:null,
    totalWatched:4, maxDayCount:1, genresWatched:3,
    nightOwl:false, watchedClassic:false, maxWeekendCount:0,
    watchedGenres:['Drama','Action','Sci-Fi'], addedToShared:false, todayCount:0,
  });
  const [watchlist, setWatchlist]   = useState([PRELOADED[0], PRELOADED[4], PRELOADED[12]]);
  const [watched,   setWatched]     = useState([
    {...PRELOADED[3],  watchedAt:'2025-03-05T20:00:00'},
    {...PRELOADED[1],  watchedAt:'2025-03-06T21:00:00'},
    {...PRELOADED[9],  watchedAt:'2025-03-07T19:00:00'},
    {...PRELOADED[10], watchedAt:'2025-03-08T22:30:00'},
  ]);
  const [quests,     setQuests]     = useState(QUESTS_BASE.map(q=>({...q,progress:q.id==='q3'?1:0})));
  const [awards,     setAwards]     = useState({first_watch:'2025-03-05',streak_3:'2025-03-08'});
  const [shared,     setShared]     = useState([
    {...PRELOADED[9],  addedBy:'Alex Chen'},
    {...PRELOADED[13], addedBy:'Jamie Park'},
  ]);
  const [search,     setSearch]     = useState('');
  const [results,    setResults]    = useState(PRELOADED);
  const [omdbKey,    setOmdbKey]    = useState('');
  const [genre,      setGenre]      = useState('All');
  const [toast,      setToast]      = useState(null);
  const [sFocus,     setSFocus]     = useState(false);
  const [showProfile,setShowProfile]= useState(false);

  const pop = useCallback((msg, type='xp') => {
    setToast({msg,type});
    setTimeout(()=>setToast(null), 3100);
  }, []);

  const markWatched = useCallback(movie => {
    const now = new Date();
    setWatched(p=>[{...movie,watchedAt:now.toISOString()},...p.filter(m=>m.id!==movie.id)]);
    setWatchlist(p=>p.filter(m=>m.id!==movie.id));
    setUser(prev=>{
      const today=now.toDateString();
      const yday=new Date(now); yday.setDate(yday.getDate()-1);
      let ns=prev.streak;
      if(prev.lastDate!==today) ns=(prev.lastDate===yday.toDateString())?prev.streak+1:1;
      const ng=prev.watchedGenres.includes(movie.genre)?prev.watchedGenres:[...prev.watchedGenres,movie.genre];
      const tc=(prev.lastDate===today?prev.todayCount:0)+1;
      return{...prev,xp:prev.xp+100,totalWatched:prev.totalWatched+1,streak:ns,lastDate:today,
        watchedGenres:ng,genresWatched:ng.length,watchedClassic:prev.watchedClassic||movie.year<1980,
        nightOwl:prev.nightOwl||(now.getHours()<5),maxDayCount:Math.max(prev.maxDayCount,tc),todayCount:tc};
    });
    setQuests(p=>p.map(q=>{
      if(q.progress>=q.target) return q;
      if((!q.genre||q.genre===movie.genre)&&['daily','weekly','weekend','genre'].includes(q.type))
        return{...q,progress:Math.min(q.progress+1,q.target)};
      return q;
    }));
    pop(`+100 XP · "${movie.title}" watched! 🎬`);
  },[pop]);

  const addToList = useCallback(movie=>{
    if(watchlist.find(m=>m.id===movie.id)){pop('Already in your list','info');return;}
    if(watched.find(m=>m.id===movie.id)){pop('Already watched!','info');return;}
    setWatchlist(p=>[...p,movie]);
    setUser(p=>({...p,xp:p.xp+10}));
    pop('+10 XP · Saved ✓');
  },[watchlist,watched,pop]);

  const addSquad = useCallback(movie=>{
    if(shared.find(m=>m.id===movie.id)){pop('Already in squad list','info');return;}
    setShared(p=>[...p,{...movie,addedBy:user.name}]);
    setUser(p=>({...p,xp:p.xp+25,addedToShared:true}));
    setQuests(p=>p.map(q=>q.type==='friend'?{...q,progress:Math.min(q.progress+1,q.target)}:q));
    pop('+25 XP · Added to Squad 🤝');
  },[shared,user.name,pop]);

  useEffect(()=>{
    const st={totalWatched:user.totalWatched,streak:user.streak,maxDayCount:user.maxDayCount,
      genresWatched:user.genresWatched,nightOwl:user.nightOwl,watchedClassic:user.watchedClassic,
      maxWeekendCount:user.maxWeekendCount,addedToShared:user.addedToShared};
    AWARDS_CFG.forEach(a=>{
      if(!awards[a.id]&&a.check(st)){
        setAwards(p=>({...p,[a.id]:new Date().toISOString()}));
        setUser(p=>({...p,xp:p.xp+a.xpBonus}));
        pop(`🏆 "${a.name}" unlocked! +${a.xpBonus} XP`,'award');
      }
    });
  },[user.totalWatched,user.streak,user.genresWatched,user.watchedClassic,user.addedToShared]);

  const doSearch = async()=>{
    if(!search.trim()){setResults(PRELOADED);return;}
    const q=search.toLowerCase();
    let base=PRELOADED.filter(m=>m.title.toLowerCase().includes(q)||m.genre.toLowerCase().includes(q));
    if(omdbKey){
      try{
        const r=await fetch(`https://www.omdbapi.com/?apikey=${omdbKey}&s=${encodeURIComponent(search)}&type=movie`);
        const d=await r.json();
        if(d.Search){
          const om=d.Search.map(m=>({id:m.imdbID,title:m.Title,year:parseInt(m.Year)||0,genre:'Drama',rating:null,poster:m.Poster!=='N/A'?m.Poster:null}));
          base=[...om,...base.filter(m=>!om.find(o=>o.id===m.id))];
        }
      }catch{}
    }
    setResults(base.length?base:PRELOADED);
  };

  const allGenres=['All',...Array.from(new Set(PRELOADED.map(m=>m.genre))).sort()];
  const filtered=genre==='All'?results:results.filter(m=>m.genre===genre);
  const {level}=xpInLevel(user.xp);

  const board=[
    {id:'me',name:user.name,handle:`@${user.name.toLowerCase()}`,avatar:'🎮',xp:user.xp,streak:user.streak,level,isMe:true},
    ...MOCK_FRIENDS,
  ].sort((a,b)=>b.xp-a.xp).map((f,i)=>({...f,rank:i+1}));

  if(!onboarded) return (
    <div style={{ background:'#08080E', display:'flex', justifyContent:'center',
      minHeight:'100vh', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <style>{STYLES}</style>
      <div style={{ width:'100%', maxWidth:430, minHeight:'100vh', position:'relative' }}>
        <Onboarding onDone={n=>{setUser(p=>({...p,name:n||'CinePlayer'}));setOnboarded(true);}}/>
      </div>
    </div>
  );

  return (
    <div style={{ background:'#08080E', display:'flex', justifyContent:'center',
      minHeight:'100vh', fontFamily:"'Plus Jakarta Sans',sans-serif", color:'#F0F0FF' }}>
      <style>{STYLES}</style>
      {toast&&<ToastMsg msg={toast.msg} type={toast.type}/>}

      <div style={{ width:'100%', maxWidth:430, position:'relative', minHeight:'100vh',
        display:'flex', flexDirection:'column', background:'#08080E', overflow:'hidden' }}>

        {/* Ambient BG */}
        <div style={{ position:'fixed', inset:0, maxWidth:430, margin:'0 auto',
          pointerEvents:'none', zIndex:0, overflow:'hidden' }}>
          <div style={{ position:'absolute', top:'-15%', left:'-15%', width:'55%', height:'35%',
            borderRadius:'50%', background:'radial-gradient(circle,rgba(255,45,120,.07),transparent 70%)', filter:'blur(40px)' }}/>
          <div style={{ position:'absolute', bottom:'20%', right:'-10%', width:'45%', height:'25%',
            borderRadius:'50%', background:'radial-gradient(circle,rgba(0,245,212,.05),transparent 70%)', filter:'blur(40px)' }}/>
        </div>

        {/* HEADER */}
        <header style={{ position:'sticky', top:0, zIndex:50,
          background:'rgba(8,8,14,.88)', backdropFilter:'blur(22px)',
          borderBottom:'1px solid rgba(255,255,255,.07)',
          padding:'11px 20px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <span style={{ fontFamily:"'Unbounded',cursive", fontSize:17, fontWeight:900, letterSpacing:-.5,
            background:'linear-gradient(135deg,#FF2D78,#FF6FA8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            CINEQUEST
          </span>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:5, background:'rgba(255,68,68,.1)',
              border:'1px solid rgba(255,68,68,.22)', borderRadius:20, padding:'5px 12px' }}>
              <span style={{ animation:'fireFlicker .85s ease-in-out infinite', display:'inline-block', fontSize:14 }}>🔥</span>
              <span style={{ fontFamily:"'Unbounded',cursive", fontSize:13, color:'#FF6B6B', fontWeight:900 }}>{user.streak}</span>
            </div>
            <div onClick={()=>setShowProfile(p=>!p)} className="tap" style={{
              width:36, height:36, borderRadius:'50%',
              background:'linear-gradient(135deg,#FF2D78,#C2185B)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontFamily:"'Unbounded',cursive", fontSize:13, color:'#fff', fontWeight:900,
              boxShadow:'0 0 14px rgba(255,45,120,.4)', cursor:'pointer' }}>{level}</div>
          </div>
        </header>

        {/* MAIN SCROLL AREA */}
        <div style={{ flex:1, overflowY:'auto', paddingBottom:90, position:'relative', zIndex:1 }}>

          {/* ══ HOME ══ */}
          {tab==='home'&&!showProfile&&(
            <div className="page" style={{ padding:'20px 18px' }}>
              <div style={{ marginBottom:22 }}>
                <p style={{ fontSize:13, color:'rgba(255,255,255,.38)', marginBottom:3, fontWeight:500 }}>
                  {new Date().toLocaleDateString('en-US',{weekday:'long'})} 👋
                </p>
                <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:24, fontWeight:900, letterSpacing:-.5,
                  background:'linear-gradient(135deg,#FF2D78,#FF6FA8,#FFE600)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                  {user.name.toUpperCase()}
                </h2>
              </div>

              {/* XP Hero card */}
              <Glass s={{ padding:'20px', marginBottom:14, position:'relative', overflow:'hidden' }} ch={<>
                <div style={{ position:'absolute', top:-24, right:-24, width:110, height:110, borderRadius:'50%',
                  background:'radial-gradient(circle,rgba(255,45,120,.18),transparent 70%)' }}/>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
                  <div>
                    <div style={{ fontSize:10, color:'rgba(255,255,255,.35)', fontWeight:800, letterSpacing:1.2, marginBottom:5 }}>TOTAL XP</div>
                    <div style={{ fontFamily:"'Unbounded',cursive", fontSize:30, fontWeight:900, color:'#FF2D78',
                      textShadow:'0 0 24px rgba(255,45,120,.5)', lineHeight:1 }}>{user.xp.toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:10, color:'rgba(255,255,255,.35)', fontWeight:800, letterSpacing:1.2, marginBottom:5 }}>LEVEL</div>
                    <div style={{ fontFamily:"'Unbounded',cursive", fontSize:30, fontWeight:900, color:'#FFE600', lineHeight:1 }}>{level}</div>
                  </div>
                </div>
                <XPStrip xp={user.xp}/>
              </>}/>

              {/* Stats row */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:20 }}>
                {[
                  {label:'WATCHED', val:user.totalWatched, icon:'🎬', col:'#00F5D4'},
                  {label:'STREAK',  val:user.streak+'d',   icon:'🔥', col:'#FF2D78'},
                  {label:'GENRES',  val:user.genresWatched,icon:'🌍', col:'#FFE600'},
                ].map(s=>(
                  <Glass key={s.label} s={{ padding:'14px 12px', textAlign:'center' }} ch={<>
                    <div style={{ fontSize:20, marginBottom:5 }}>{s.icon}</div>
                    <div style={{ fontFamily:"'Unbounded',cursive", fontSize:20, fontWeight:900, color:s.col, marginBottom:2 }}>{s.val}</div>
                    <div style={{ fontSize:9, color:'rgba(255,255,255,.32)', fontWeight:800, letterSpacing:.8 }}>{s.label}</div>
                  </>}/>
                ))}
              </div>

              {/* Active quests */}
              <div style={{ marginBottom:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                  <h3 style={{ fontFamily:"'Unbounded',cursive", fontSize:12, color:'rgba(255,255,255,.55)', letterSpacing:.8 }}>ACTIVE QUESTS</h3>
                  <button onClick={()=>setTab('quests')} style={{ fontSize:12, color:'#FF2D78',
                    background:'none', border:'none', cursor:'pointer', fontWeight:800 }}>All →</button>
                </div>
                {quests.filter(q=>q.progress<q.target).slice(0,2).map(q=>(
                  <Glass key={q.id} s={{ padding:'13px 15px', marginBottom:10 }} ch={
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <div style={{ width:38, height:38, borderRadius:12, flexShrink:0,
                        background:`${q.color}18`, border:`1px solid ${q.color}35`,
                        display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>{q.icon}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:13, fontWeight:700, color:'#F0F0FF', marginBottom:6 }}>{q.name}</div>
                        <div style={{ height:4, background:'rgba(255,255,255,.07)', borderRadius:99, overflow:'hidden' }}>
                          <div style={{ height:'100%', width:`${Math.min(q.progress/q.target*100,100)}%`,
                            background:q.color, borderRadius:99, transition:'width .5s',
                            boxShadow:`0 0 6px ${q.color}66` }}/>
                        </div>
                      </div>
                      <span style={{ fontFamily:"'Unbounded',cursive", fontSize:11, color:q.color, fontWeight:900, flexShrink:0 }}>
                        {q.progress}/{q.target}
                      </span>
                    </div>
                  }/>
                ))}
              </div>

              {/* Recent watched */}
              <h3 style={{ fontFamily:"'Unbounded',cursive", fontSize:12, color:'rgba(255,255,255,.55)', letterSpacing:.8, marginBottom:12 }}>RECENTLY WATCHED</h3>
              {watched.slice(0,5).map((m,i)=>{
                const gm=GENRE_META[m.genre]||GENRE_META.Drama;
                return (
                  <div key={m.id+i} style={{ display:'flex', alignItems:'center', gap:14, marginBottom:12 }}>
                    <div style={{ width:46, height:46, borderRadius:14, flexShrink:0,
                      background:`linear-gradient(145deg,${gm.bg},${gm.color}30)`,
                      display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{gm.emoji}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:14, fontWeight:700, color:'#F0F0FF', overflow:'hidden',
                        textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:3 }}>{m.title}</div>
                      <span style={{ fontSize:11, color:'rgba(255,255,255,.3)', fontWeight:600 }}>
                        {m.year} · <span style={{ color:gm.color }}>{m.genre}</span>
                      </span>
                    </div>
                    <div style={{ background:'rgba(255,45,120,.12)', border:'1px solid rgba(255,45,120,.2)',
                      borderRadius:10, padding:'4px 10px', fontSize:11, fontWeight:800, color:'#FF6FA8', flexShrink:0 }}>+100 XP</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ══ PROFILE / BADGES (shown via avatar tap) ══ */}
          {showProfile&&(
            <div className="page" style={{ padding:'20px 18px' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
                <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:18, fontWeight:900, color:'#F0F0FF', letterSpacing:-.5 }}>Profile</h2>
                <button onClick={()=>setShowProfile(false)} style={{ background:'rgba(255,255,255,.07)',
                  border:'1px solid rgba(255,255,255,.1)', borderRadius:20, padding:'6px 14px',
                  color:'rgba(255,255,255,.5)', fontSize:12, fontWeight:700, cursor:'pointer' }}>Close ✕</button>
              </div>
              <Glass s={{ padding:'22px 20px', marginBottom:22, textAlign:'center', position:'relative', overflow:'hidden' }} ch={<>
                <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 0%,rgba(255,45,120,.12),transparent 55%)' }}/>
                <div style={{ width:70, height:70, borderRadius:'50%', background:'linear-gradient(135deg,#FF2D78,#C2185B)',
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:30,
                  margin:'0 auto 12px', boxShadow:'0 0 22px rgba(255,45,120,.5)' }}>🎮</div>
                <div style={{ fontFamily:"'Unbounded',cursive", fontSize:18, fontWeight:900, color:'#F0F0FF', marginBottom:3 }}>{user.name}</div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,.38)', marginBottom:16, fontWeight:600 }}>
                  @{user.name.toLowerCase()} · Level {level}
                </div>
                <XPStrip xp={user.xp}/>
              </>}/>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                <h3 style={{ fontFamily:"'Unbounded',cursive", fontSize:11, color:'rgba(255,255,255,.4)', letterSpacing:1 }}>
                  BADGES — {Object.keys(awards).length}/{AWARDS_CFG.length}
                </h3>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {AWARDS_CFG.map(a=>{
                  const earned=!!awards[a.id];
                  const r=RARITY[a.rarity];
                  return (
                    <Glass key={a.id} s={{ padding:'16px 12px', textAlign:'center', opacity:earned?1:.38,
                      borderColor:earned?`${r.color}30`:'rgba(255,255,255,.06)',
                      background:earned?`${r.color}06`:'rgba(18,18,28,.75)',
                      '--gc':r.color }} ch={<>
                      <div style={{ fontSize:30, marginBottom:7, filter:earned?'none':'grayscale(1)' }}
                        className={earned?'gp':''}>
                        {earned?a.icon:'🔒'}
                      </div>
                      <div style={{ fontSize:12, fontWeight:800, color:earned?'#F0F0FF':'rgba(255,255,255,.3)', marginBottom:4 }}>{a.name}</div>
                      <div style={{ fontSize:10, color:'rgba(255,255,255,.28)', marginBottom:8, lineHeight:1.55 }}>{a.desc}</div>
                      <div style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
                        <span style={{ fontSize:8, fontWeight:900, color:r.color, background:`${r.color}18`,
                          padding:'2px 8px', borderRadius:20, border:`1px solid ${r.color}30` }}>{r.label}</span>
                        <span style={{ fontSize:10, color:'#FFE600', fontWeight:800 }}>+{a.xpBonus}</span>
                      </div>
                    </>}/>
                  );
                })}
              </div>
            </div>
          )}

          {/* ══ DISCOVER ══ */}
          {tab==='discover'&&(
            <div className="page" style={{ padding:'20px 18px' }}>
              <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:20, fontWeight:900, letterSpacing:-.5, color:'#F0F0FF', marginBottom:4 }}>Discover</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.35)', marginBottom:20, fontWeight:500 }}>Find your next watch</p>
              <div style={{ position:'relative', marginBottom:10 }}>
                <span style={{ position:'absolute', left:16, top:'50%', transform:'translateY(-50%)', fontSize:15 }}>🔍</span>
                <input value={search} onChange={e=>setSearch(e.target.value)}
                  onKeyDown={e=>e.key==='Enter'&&doSearch()}
                  onFocus={()=>setSFocus(true)} onBlur={()=>setSFocus(false)}
                  placeholder="Search movies..."
                  style={{ width:'100%', padding:'13px 16px 13px 42px',
                    background:'rgba(255,255,255,.06)', border:`1.5px solid ${sFocus?'#FF2D78':'rgba(255,255,255,.1)'}`,
                    borderRadius:50, color:'#F0F0FF', fontSize:14, fontWeight:600, outline:'none',
                    boxShadow:sFocus?'0 0 18px rgba(255,45,120,.2)':'none', transition:'all .2s' }}/>
              </div>
              <Glass s={{ padding:'11px 16px', marginBottom:18 }} ch={
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontSize:14 }}>🔑</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:10, color:'#FFE600', fontWeight:800, letterSpacing:.5, marginBottom:4 }}>OMDB API — unlock live search (free)</div>
                    <input value={omdbKey} onChange={e=>setOmdbKey(e.target.value)} placeholder="omdbapi.com key"
                      style={{ width:'100%', background:'transparent', border:'none', color:'rgba(255,255,255,.45)',
                        fontSize:12, fontWeight:600, outline:'none' }}/>
                  </div>
                  {omdbKey&&<span style={{ fontSize:16 }}>✅</span>}
                </div>
              }/>
              {/* Genre chips */}
              <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:6, marginBottom:20, scrollbarWidth:'none' }}>
                {allGenres.map(g=>{
                  const gm=GENRE_META[g];
                  const sel=genre===g;
                  return (
                    <Pill key={g} ch={g==='All'?'All':`${gm?.emoji||''} ${g}`}
                      active={sel} color={gm?.color||'#FF2D78'} onClick={()=>setGenre(g)}/>
                  );
                })}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                {filtered.map(movie=>(
                  <MovieCard key={movie.id} movie={movie} compact
                    onWatch={markWatched} onAdd={addToList} onSquad={addSquad}
                    inList={!!watchlist.find(m=>m.id===movie.id)}
                    isWatched={!!watched.find(m=>m.id===movie.id)}/>
                ))}
              </div>
            </div>
          )}

          {/* ══ WATCHLIST ══ */}
          {tab==='list'&&(
            <div className="page" style={{ padding:'20px 18px' }}>
              <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:20, fontWeight:900, letterSpacing:-.5, color:'#F0F0FF', marginBottom:4 }}>Watchlist</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.35)', marginBottom:20, fontWeight:500 }}>
                {watchlist.length} queued · each worth +100 XP
              </p>
              {watchlist.length===0?(
                <div style={{ textAlign:'center', padding:'60px 0' }}>
                  <div style={{ fontSize:50, marginBottom:16 }}>📋</div>
                  <div style={{ fontFamily:"'Unbounded',cursive", fontSize:15, fontWeight:700, marginBottom:8, color:'rgba(255,255,255,.5)' }}>Empty list</div>
                  <div style={{ fontSize:13, color:'rgba(255,255,255,.28)', marginBottom:28 }}>Add movies from Discover</div>
                  <NBtn ch="Find Movies 🔍" onClick={()=>setTab('discover')}/>
                </div>
              ):watchlist.map(movie=>(
                <div key={movie.id}>
                  <MovieCard movie={movie} onWatch={markWatched} onAdd={addToList} onSquad={addSquad}
                    inList={true} isWatched={false}/>
                  <button onClick={()=>setWatchlist(p=>p.filter(m=>m.id!==movie.id))}
                    style={{ width:'100%', marginTop:-8, marginBottom:14, padding:'8px',
                      background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.06)',
                      borderTopLeftRadius:0, borderTopRightRadius:0, borderRadius:16,
                      color:'rgba(255,68,68,.55)', fontSize:12, fontWeight:700, cursor:'pointer' }}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ══ QUESTS ══ */}
          {tab==='quests'&&(
            <div className="page" style={{ padding:'20px 18px' }}>
              <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:20, fontWeight:900, letterSpacing:-.5, color:'#F0F0FF', marginBottom:4 }}>Quests</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.35)', marginBottom:24, fontWeight:500 }}>Complete to earn bonus XP</p>
              {['daily','weekly','weekend','genre','friend'].map(type=>{
                const tq=quests.filter(q=>q.type===type);
                if(!tq.length) return null;
                const labels={daily:'🌅 Daily',weekly:'📅 Weekly',weekend:'🎉 Weekend',genre:'🎭 Genre',friend:'🤝 Friend'};
                return (
                  <div key={type} style={{ marginBottom:26 }}>
                    <h3 style={{ fontFamily:"'Unbounded',cursive", fontSize:10, color:'rgba(255,255,255,.35)',
                      letterSpacing:1.5, marginBottom:12 }}>{labels[type].toUpperCase()}</h3>
                    {tq.map(q=>{
                      const done=q.progress>=q.target;
                      return (
                        <Glass key={q.id} s={{ padding:'15px 17px', marginBottom:10,
                          borderColor:done?'rgba(0,245,212,.22)':'rgba(255,255,255,.08)',
                          background:done?'rgba(0,245,212,.05)':'rgba(18,18,28,.75)' }} ch={<>
                          <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:11 }}>
                            <div style={{ width:42, height:42, borderRadius:13, flexShrink:0,
                              background:`${q.color}16`, border:`1px solid ${q.color}35`,
                              display:'flex', alignItems:'center', justifyContent:'center', fontSize:21 }}>{q.icon}</div>
                            <div style={{ flex:1 }}>
                              <div style={{ fontSize:14, fontWeight:700, color:done?'#00F5D4':'#F0F0FF', marginBottom:2 }}>{q.name}</div>
                              <div style={{ fontSize:11, color:'rgba(255,255,255,.35)' }}>{q.desc}</div>
                            </div>
                            <div style={{ textAlign:'right', flexShrink:0 }}>
                              <div style={{ fontFamily:"'Unbounded',cursive", fontSize:13, color:q.color, fontWeight:900 }}>{q.xp}</div>
                              <div style={{ fontSize:9, color:'rgba(255,255,255,.3)', fontWeight:800 }}>XP</div>
                            </div>
                          </div>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div style={{ flex:1, height:5, background:'rgba(255,255,255,.07)', borderRadius:99, overflow:'hidden' }}>
                              <div style={{ height:'100%', width:`${Math.min(q.progress/q.target*100,100)}%`,
                                borderRadius:99, transition:'width .5s', background:done?'#00F5D4':q.color,
                                boxShadow:`0 0 7px ${q.color}66` }}/>
                            </div>
                            <span style={{ fontSize:11, fontWeight:800, color:done?'#00F5D4':q.color, whiteSpace:'nowrap' }}>
                              {done?'✓ Done':`${q.progress}/${q.target}`}
                            </span>
                          </div>
                        </>}/>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {/* ══ SOCIAL ══ */}
          {tab==='social'&&(
            <div className="page" style={{ padding:'20px 18px' }}>
              <h2 style={{ fontFamily:"'Unbounded',cursive", fontSize:20, fontWeight:900, letterSpacing:-.5, color:'#F0F0FF', marginBottom:4 }}>Social</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.35)', marginBottom:20, fontWeight:500 }}>Compete & watch together</p>
              {/* Sub tabs */}
              <div style={{ display:'flex', gap:8, marginBottom:24 }}>
                {['leaderboard','squad'].map(t=>(
                  <button key={t} onClick={()=>setSocialSub(t)} className="tap"
                    style={{ flex:1, padding:'10px', borderRadius:50, border:'none', cursor:'pointer', fontSize:12, fontWeight:800,
                      background:socialSub===t?'#FF2D78':'rgba(255,255,255,.07)',
                      color:socialSub===t?'#fff':'rgba(255,255,255,.45)',
                      boxShadow:socialSub===t?'0 0 16px rgba(255,45,120,.3)':'none', transition:'all .2s' }}>
                    {t==='leaderboard'?'🏆 Leaderboard':'🤝 Squad List'}
                  </button>
                ))}
              </div>

              {socialSub==='leaderboard'&&board.map(f=>{
                const rankEmoji=f.rank===1?'🥇':f.rank===2?'🥈':f.rank===3?'🥉':null;
                const rankColors=['#FFE600','#C0C0C0','#CD7F32'];
                return (
                  <Glass key={f.id} s={{ padding:'13px 15px', marginBottom:10,
                    borderColor:f.isMe?'rgba(255,45,120,.28)':'rgba(255,255,255,.08)',
                    background:f.isMe?'rgba(255,45,120,.05)':'rgba(18,18,28,.75)' }} ch={
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <div style={{ fontFamily:"'Unbounded',cursive", fontSize:f.rank<=3?18:13,
                        width:26, textAlign:'center', color:f.rank<=3?rankColors[f.rank-1]:'rgba(255,255,255,.22)', fontWeight:900 }}>
                        {rankEmoji||f.rank}
                      </div>
                      <div style={{ width:38, height:38, borderRadius:'50%', background:'rgba(255,255,255,.08)',
                        display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0,
                        boxShadow:f.isMe?'0 0 12px rgba(255,45,120,.4)':'none' }}>{f.avatar}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:14, fontWeight:700, color:f.isMe?'#FF2D78':'#F0F0FF', marginBottom:2 }}>
                          {f.name}{f.isMe&&<span style={{ fontSize:10, color:'#FF2D78', fontWeight:800 }}> (you)</span>}
                        </div>
                        <div style={{ fontSize:11, color:'rgba(255,255,255,.3)', fontWeight:600 }}>
                          {f.handle} · 🔥{f.streak}
                        </div>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontFamily:"'Unbounded',cursive", fontSize:13, color:'#FFE600', fontWeight:900 }}>{f.xp.toLocaleString()}</div>
                        <div style={{ fontSize:9, color:'rgba(255,255,255,.3)', fontWeight:800 }}>XP · LVL {f.level||calcLevel(f.xp)}</div>
                      </div>
                    </div>
                  }/>
                );
              })}

              {socialSub==='squad'&&<>
                <p style={{ fontSize:13, color:'rgba(255,255,255,.35)', marginBottom:16 }}>Movies your squad wants to watch together</p>
                {shared.map((m,i)=>{
                  const gm=GENRE_META[m.genre]||GENRE_META.Drama;
                  return (
                    <Glass key={m.id+i} s={{ padding:'13px 15px', marginBottom:10, display:'flex', alignItems:'center', gap:13 }} ch={<>
                      <div style={{ width:42, height:42, borderRadius:12, flexShrink:0,
                        background:`linear-gradient(145deg,${gm.bg},${gm.color}30)`,
                        display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>{gm.emoji}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:13, fontWeight:700, color:'#F0F0FF', marginBottom:2,
                          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{m.title}</div>
                        <div style={{ fontSize:11, color:'rgba(255,255,255,.3)', fontWeight:600 }}>Added by {m.addedBy}</div>
                      </div>
                      <button onClick={()=>markWatched(m)} className="tap"
                        style={{ padding:'8px 14px', borderRadius:20, border:'none',
                          background:'rgba(0,245,212,.15)', color:'#00F5D4', fontSize:11, fontWeight:800, cursor:'pointer', whiteSpace:'nowrap' }}>
                        ✓ SEEN
                      </button>
                    </>}/>
                  );
                })}
                <div style={{ marginTop:22 }}>
                  <p style={{ fontSize:10, color:'rgba(255,255,255,.28)', fontWeight:800, letterSpacing:1, marginBottom:12 }}>SUGGEST TO SQUAD</p>
                  {PRELOADED.slice(14,20).filter(m=>!shared.find(s=>s.id===m.id)).slice(0,4).map(m=>{
                    const gm=GENRE_META[m.genre]||GENRE_META.Drama;
                    return (
                      <div key={m.id} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10,
                        padding:'10px 14px', background:'rgba(255,255,255,.03)', borderRadius:14 }}>
                        <span style={{ fontSize:20, flexShrink:0 }}>{gm.emoji}</span>
                        <span style={{ flex:1, fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{m.title}</span>
                        <button onClick={()=>addSquad(m)} className="tap"
                          style={{ padding:'7px 14px', borderRadius:20, border:'1px solid rgba(192,132,252,.3)',
                            background:'rgba(192,132,252,.12)', color:'#C084FC', fontSize:11, fontWeight:800,
                            cursor:'pointer', whiteSpace:'nowrap' }}>+ Add</button>
                      </div>
                    );
                  })}
                </div>
              </>}
            </div>
          )}
        </div>

        <BottomNav tab={tab} setTab={t=>{setTab(t);setShowProfile(false);}} badge={watchlist.length}/>
      </div>
    </div>
  );
}
