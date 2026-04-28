import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Target, Brain, Lock, Plus, Check, Flame, Trophy,
  Sparkles, ChevronRight, ArrowRight, Coffee, Dumbbell, BookOpen,
  Wallet, Moon, Droplet, Heart, Zap, User, LogOut, Home as HomeIcon,
  BarChart3, Calendar, Award, X, Mail, Lock as LockIcon, ArrowLeft,
  Leaf, DollarSign, Activity, Star
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

// ============ STORAGE KEYS ============
const KEYS = {
  USER: 'pivot:user',
  PROFILE: 'pivot:profile',
  ACTIONS: 'pivot:actions',
  COMPLETIONS: 'pivot:completions',
  GOALS: 'pivot:goals',
};

// ============ DATA / SUGGESTIONS ============
const ICONS = {
  coffee: Coffee, dumbbell: Dumbbell, book: BookOpen, wallet: Wallet,
  moon: Moon, droplet: Droplet, heart: Heart, zap: Zap, leaf: Leaf,
  dollar: DollarSign, activity: Activity,
};

// Marketplace of suggested actions. Each tied to a category and quantified impact.
const SUGGESTIONS = [
  { id: 's1', icon: 'wallet', title: 'Skip the $6.50 coffee', desc: 'Brew at home instead', points: 15, category: 'wealth', dailyValue: 6.50, unit: '$' },
  { id: 's2', icon: 'dumbbell', title: '20-minute workout', desc: 'Strength or cardio', points: 25, category: 'health', dailyValue: 20, unit: 'min' },
  { id: 's3', icon: 'book', title: 'Read for 15 minutes', desc: 'Any book of your choosing', points: 20, category: 'mind', dailyValue: 15, unit: 'min' },
  { id: 's4', icon: 'droplet', title: 'Drink 8 glasses of water', desc: 'Hydration baseline', points: 10, category: 'health', dailyValue: 64, unit: 'oz' },
  { id: 's5', icon: 'moon', title: 'Sleep before 11pm', desc: 'Protect tomorrow', points: 30, category: 'health', dailyValue: 1, unit: 'night' },
  { id: 's6', icon: 'wallet', title: 'No takeout today', desc: 'Average save: $12', points: 20, category: 'wealth', dailyValue: 12, unit: '$' },
  { id: 's7', icon: 'zap', title: 'Deep work block', desc: '90 minutes, no phone', points: 35, category: 'mind', dailyValue: 90, unit: 'min' },
  { id: 's8', icon: 'heart', title: 'Call someone you love', desc: '10 minutes of connection', points: 15, category: 'mind', dailyValue: 10, unit: 'min' },
  { id: 's9', icon: 'leaf', title: 'Walk 8,000 steps', desc: 'Move through your day', points: 20, category: 'health', dailyValue: 8000, unit: 'steps' },
  { id: 's10', icon: 'dollar', title: 'Invest $20', desc: 'Index fund auto-buy', points: 40, category: 'wealth', dailyValue: 20, unit: '$' },
  { id: 's11', icon: 'activity', title: 'Skip social media until noon', desc: 'Reclaim your morning', points: 15, category: 'mind', dailyValue: 1, unit: 'morning' },
  { id: 's12', icon: 'book', title: 'Learn 5 new words', desc: 'Build vocabulary slowly', points: 10, category: 'mind', dailyValue: 5, unit: 'words' },
];

const CATEGORIES = {
  wealth: { label: 'Wealth', color: '#FACC15', glow: 'rgba(250, 204, 21, 0.4)' },
  health: { label: 'Health', color: '#22D3A6', glow: 'rgba(34, 211, 166, 0.4)' },
  mind:   { label: 'Mind',   color: '#885CF6', glow: 'rgba(136, 92, 246, 0.4)' },
};

const STARTER_GOALS = [
  { id: 'g1', title: 'Build a $25,000 freedom fund', category: 'wealth', target: 25000, unit: '$', timeframe: 10 },
  { id: 'g2', title: 'Read 50 books in a year',     category: 'mind',   target: 50,    unit: 'books', timeframe: 1 },
  { id: 'g3', title: 'Run a sub-25 minute 5K',      category: 'health', target: 100,   unit: '%',    timeframe: 1 },
];

// ============ STORAGE HELPERS (in-memory; per artifact runtime) ============
const memoryStore = {};
const load = (key, fallback) => {
  try {
    if (memoryStore[key] !== undefined) return memoryStore[key];
    return fallback;
  } catch { return fallback; }
};
const save = (key, value) => { memoryStore[key] = value; };

// ============ HELPERS ============
const todayKey = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

function calcStreak(completions) {
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const k = daysAgo(i);
    if (completions[k] && completions[k].length > 0) streak++;
    else if (i > 0) break;
  }
  return streak;
}

function totalPoints(completions, actions) {
  let total = 0;
  Object.values(completions).forEach(dayList => {
    dayList.forEach(actionId => {
      const a = actions.find(x => x.id === actionId);
      if (a) total += a.points;
    });
  });
  return total;
}

function levelFromPoints(p) {
  // Level 1 at 0, then each level needs 100 * level points
  let level = 1, remaining = p, needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed = 100 * level;
  }
  return { level, progress: remaining, needed };
}

// ============ ROOT APP ============
export default function App() {
  const [user, setUser] = useState(load(KEYS.USER, null));
  const [screen, setScreen] = useState('home');

  if (!user) return <AuthScreen onAuth={(u) => { save(KEYS.USER, u); setUser(u); }} />;

  return (
    <div className="pivot-root">
      <GlobalStyles />
      <PhoneFrame>
        <AppShell user={user} screen={screen} setScreen={setScreen} onLogout={() => { save(KEYS.USER, null); setUser(null); }} />
      </PhoneFrame>
    </div>
  );
}

// ============ PHONE FRAME ============
function PhoneFrame({ children }) {
  return (
    <div className="phone-frame">
      <div className="phone-glow" />
      <div className="phone-screen">
        <StatusBar />
        {children}
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="status-bar">
      <span>9:41</span>
      <div className="status-icons">
        <span className="signal-dots"><span/><span/><span/><span/></span>
        <svg width="16" height="11" viewBox="0 0 16 11" fill="none"><path d="M8 10.5C9.5 10.5 10.8 9.9 11.8 8.9C10.8 7.7 9.5 7 8 7C6.5 7 5.2 7.7 4.2 8.9C5.2 9.9 6.5 10.5 8 10.5Z M11.8 5.6C13.2 6.7 14.4 8.1 15.4 9.6C15.7 9.2 16 8.8 16 8.4C13.9 5.5 11.1 3.5 8 3.5C4.9 3.5 2.1 5.5 0 8.4C0 8.8 0.3 9.2 0.6 9.6C1.6 8.1 2.8 6.7 4.2 5.6C5.4 4.6 6.7 4 8 4C9.3 4 10.6 4.6 11.8 5.6Z" fill="white"/></svg>
        <div className="battery"><div /></div>
      </div>
    </div>
  );
}

// ============ AUTH ============
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('welcome'); // welcome | signup | login
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = () => {
    if (!email || !password) return;
    const profile = {
      name: name || email.split('@')[0],
      email,
      joinedAt: new Date().toISOString(),
    };
    onAuth(profile);
  };

  return (
    <div className="pivot-root">
      <GlobalStyles />
      <PhoneFrame>
        <StatusBar />
        <AnimatePresence mode="wait">
          {mode === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="welcome-screen"
            >
              <div className="welcome-bg" />
              <div className="welcome-mountain" />

              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="welcome-logo-row"
              >
                <PivotLogo size={42} />
                <h1 className="welcome-title">Pivot</h1>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="welcome-tagline"
              >
                <p className="tagline-line-1">Small choices today.</p>
                <p className="tagline-line-2">Big changes tomorrow.</p>
              </motion.div>

              <div className="welcome-figure">
                <Silhouette />
              </div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="welcome-actions"
              >
                <button className="btn-primary" onClick={() => setMode('signup')}>
                  Get Started
                </button>
                <button className="btn-text" onClick={() => setMode('login')}>
                  Already have an account? <span>Log in</span>
                </button>
              </motion.div>
            </motion.div>
          )}

          {(mode === 'signup' || mode === 'login') && (
            <motion.div
              key="auth-form"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="auth-screen"
            >
              <button className="back-btn" onClick={() => setMode('welcome')}>
                <ArrowLeft size={20} />
              </button>

              <div className="auth-header">
                <PivotLogo size={36} />
                <h2 className="auth-title">{mode === 'signup' ? 'Create account' : 'Welcome back'}</h2>
                <p className="auth-sub">{mode === 'signup' ? 'Start mapping your future today.' : 'Pick up where you left off.'}</p>
              </div>

              <div className="auth-form">
                {mode === 'signup' && (
                  <div className="input-group">
                    <User size={16} />
                    <input
                      type="text"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                )}
                <div className="input-group">
                  <Mail size={16} />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <LockIcon size={16} />
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button className="btn-primary" onClick={handleSubmit}>
                  {mode === 'signup' ? 'Create account' : 'Log in'}
                  <ArrowRight size={18} />
                </button>

                <div className="auth-divider"><span>or</span></div>

                <button className="btn-secondary" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
                  {mode === 'signup' ? 'I already have an account' : 'Create a new account'}
                </button>
              </div>

              <div className="auth-features">
                <FeatureChip icon={TrendingUp} label="Smarter decisions" />
                <FeatureChip icon={Target} label="Long-term impact" />
                <FeatureChip icon={Brain} label="Better habits" />
                <FeatureChip icon={Lock} label="Private & secure" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </PhoneFrame>
    </div>
  );
}

// ============ APP SHELL (logged in) ============
function AppShell({ user, screen, setScreen, onLogout }) {
  const [actions, setActions]         = useState(load(KEYS.ACTIONS, SUGGESTIONS.slice(0, 4)));
  const [completions, setCompletions] = useState(load(KEYS.COMPLETIONS, {}));
  const [goals, setGoals]             = useState(load(KEYS.GOALS, STARTER_GOALS));

  useEffect(() => save(KEYS.ACTIONS, actions),         [actions]);
  useEffect(() => save(KEYS.COMPLETIONS, completions), [completions]);
  useEffect(() => save(KEYS.GOALS, goals),             [goals]);

  const today = todayKey();
  const todayDone = completions[today] || [];
  const points  = totalPoints(completions, actions);
  const streak  = calcStreak(completions);
  const { level, progress, needed } = levelFromPoints(points);

  const toggleAction = (actionId) => {
    setCompletions(prev => {
      const dayList = prev[today] || [];
      const has = dayList.includes(actionId);
      return {
        ...prev,
        [today]: has ? dayList.filter(id => id !== actionId) : [...dayList, actionId],
      };
    });
  };

  const addAction = (sug) => {
    if (actions.find(a => a.id === sug.id)) return;
    setActions(prev => [...prev, sug]);
  };

  const removeAction = (id) => {
    setActions(prev => prev.filter(a => a.id !== id));
  };

  const addGoal = (goal) => setGoals(prev => [...prev, { ...goal, id: 'g' + Date.now() }]);

  return (
    <div className="app-shell">
      <AnimatePresence mode="wait">
        {screen === 'home' && (
          <motion.div key="home" {...screenAnim}>
            <HomeScreen
              user={user}
              level={level}
              points={points}
              progress={progress}
              needed={needed}
              streak={streak}
              actions={actions}
              todayDone={todayDone}
              toggleAction={toggleAction}
              setScreen={setScreen}
              completions={completions}
            />
          </motion.div>
        )}
        {screen === 'habits' && (
          <motion.div key="habits" {...screenAnim}>
            <HabitsScreen
              actions={actions}
              completions={completions}
              addAction={addAction}
              removeAction={removeAction}
            />
          </motion.div>
        )}
        {screen === 'insights' && (
          <motion.div key="insights" {...screenAnim}>
            <InsightsScreen
              actions={actions}
              completions={completions}
              goals={goals}
              addGoal={addGoal}
            />
          </motion.div>
        )}
        {screen === 'profile' && (
          <motion.div key="profile" {...screenAnim}>
            <ProfileScreen
              user={user}
              level={level}
              points={points}
              streak={streak}
              actions={actions}
              completions={completions}
              onLogout={onLogout}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav screen={screen} setScreen={setScreen} />
    </div>
  );
}

const screenAnim = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
  transition: { duration: 0.25 },
};

// ============ HOME SCREEN ============
function HomeScreen({ user, level, points, progress, needed, streak, actions, todayDone, toggleAction, setScreen, completions }) {
  const completedToday = todayDone.length;
  const totalToday     = actions.length;
  const dayProgress    = totalToday ? (completedToday / totalToday) * 100 : 0;

  return (
    <div className="screen home-screen">
      {/* HEADER */}
      <div className="screen-header">
        <div>
          <p className="greet-small">Good morning,</p>
          <h2 className="greet-name">{user.name.split(' ')[0]}</h2>
        </div>
        <div className="streak-pill">
          <Flame size={14} />
          <span>{streak}</span>
        </div>
      </div>

      {/* HERO LEVEL CARD */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="hero-card"
      >
        <div className="hero-aurora" />
        <div className="hero-content">
          <div className="hero-row">
            <div>
              <p className="hero-label">Your future self</p>
              <h1 className="hero-level">Level {level}</h1>
            </div>
            <div className="hero-points">
              <Sparkles size={14} />
              <span>{points.toLocaleString()} pts</span>
            </div>
          </div>

          <div className="hero-progress">
            <div className="hero-progress-track">
              <motion.div
                className="hero-progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${(progress / needed) * 100}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <p className="hero-progress-text">{progress} / {needed} to Level {level + 1}</p>
          </div>
        </div>
      </motion.div>

      {/* TODAY PROGRESS */}
      <div className="today-card">
        <div className="today-header">
          <div>
            <h3 className="section-title">Today</h3>
            <p className="section-sub">{completedToday} of {totalToday} actions complete</p>
          </div>
          <div className="ring-progress">
            <svg viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
              <motion.circle
                cx="18" cy="18" r="15.9"
                fill="none"
                stroke="url(#ring-grad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${dayProgress}, 100`}
                transform="rotate(-90 18 18)"
                initial={{ strokeDasharray: '0, 100' }}
                animate={{ strokeDasharray: `${dayProgress}, 100` }}
                transition={{ duration: 0.8 }}
              />
              <defs>
                <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#22D3A6" />
                  <stop offset="100%" stopColor="#885CF6" />
                </linearGradient>
              </defs>
            </svg>
            <span>{Math.round(dayProgress)}%</span>
          </div>
        </div>

        {/* TODAY'S ACTIONS */}
        <div className="actions-list">
          {actions.length === 0 ? (
            <div className="empty-state-small">
              <p>No habits yet. Browse suggestions →</p>
              <button className="btn-secondary small" onClick={() => setScreen('habits')}>Add habits</button>
            </div>
          ) : actions.map((a, i) => (
            <ActionRow
              key={a.id}
              action={a}
              done={todayDone.includes(a.id)}
              onToggle={() => toggleAction(a.id)}
              index={i}
            />
          ))}
        </div>
      </div>

      {/* QUICK SUGGESTION */}
      <div className="suggest-card" onClick={() => setScreen('habits')}>
        <div className="suggest-icon"><Sparkles size={18} /></div>
        <div className="suggest-text">
          <p className="suggest-title">Discover more habits</p>
          <p className="suggest-sub">12+ powerful suggestions ready to add</p>
        </div>
        <ChevronRight size={20} />
      </div>
    </div>
  );
}

function ActionRow({ action, done, onToggle, index }) {
  const Icon = ICONS[action.icon] || Zap;
  const cat = CATEGORIES[action.category];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`action-row ${done ? 'done' : ''}`}
      onClick={onToggle}
    >
      <div className="action-icon" style={{ '--cat-color': cat.color, '--cat-glow': cat.glow }}>
        <Icon size={16} />
      </div>
      <div className="action-info">
        <p className="action-title">{action.title}</p>
        <p className="action-desc">+{action.points} pts · {cat.label}</p>
      </div>
      <div className={`action-check ${done ? 'checked' : ''}`}>
        {done && <Check size={14} strokeWidth={3} />}
      </div>
    </motion.div>
  );
}

// ============ HABITS SCREEN (Marketplace) ============
function HabitsScreen({ actions, completions, addAction, removeAction }) {
  const [tab, setTab] = useState('mine'); // mine | discover
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? SUGGESTIONS : SUGGESTIONS.filter(s => s.category === filter);

  return (
    <div className="screen">
      <div className="screen-header">
        <h2 className="page-title">Habits</h2>
      </div>

      {/* tabs */}
      <div className="seg-control">
        <button className={tab === 'mine' ? 'active' : ''} onClick={() => setTab('mine')}>
          My Habits
        </button>
        <button className={tab === 'discover' ? 'active' : ''} onClick={() => setTab('discover')}>
          Discover
        </button>
      </div>

      {tab === 'mine' && (
        <div className="my-habits">
          {actions.length === 0 ? (
            <div className="empty-state">
              <Sparkles size={32} />
              <h3>No habits yet</h3>
              <p>Tap <strong>Discover</strong> to find suggestions</p>
            </div>
          ) : actions.map(a => {
            const Icon = ICONS[a.icon] || Zap;
            const cat = CATEGORIES[a.category];
            // count completions
            const count = Object.values(completions).filter(d => d.includes(a.id)).length;
            return (
              <div key={a.id} className="habit-item">
                <div className="action-icon" style={{ '--cat-color': cat.color, '--cat-glow': cat.glow }}>
                  <Icon size={16} />
                </div>
                <div className="action-info">
                  <p className="action-title">{a.title}</p>
                  <p className="action-desc">{count} completions · +{a.points} pts each</p>
                </div>
                <button className="icon-btn" onClick={() => removeAction(a.id)}>
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'discover' && (
        <>
          {/* category filter */}
          <div className="filter-row">
            <FilterChip active={filter === 'all'}    onClick={() => setFilter('all')}    label="All" color="#fff" />
            <FilterChip active={filter === 'wealth'} onClick={() => setFilter('wealth')} label="Wealth" color={CATEGORIES.wealth.color} />
            <FilterChip active={filter === 'health'} onClick={() => setFilter('health')} label="Health" color={CATEGORIES.health.color} />
            <FilterChip active={filter === 'mind'}   onClick={() => setFilter('mind')}   label="Mind" color={CATEGORIES.mind.color} />
          </div>

          <div className="discover-grid">
            {filtered.map((s, i) => {
              const Icon = ICONS[s.icon] || Zap;
              const cat = CATEGORIES[s.category];
              const added = !!actions.find(a => a.id === s.id);
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="discover-card"
                  style={{ '--cat-color': cat.color, '--cat-glow': cat.glow }}
                >
                  <div className="discover-icon"><Icon size={18} /></div>
                  <p className="discover-title">{s.title}</p>
                  <p className="discover-desc">{s.desc}</p>
                  <div className="discover-meta">
                    <span className="pts-badge">+{s.points}</span>
                    <span className="cat-badge">{cat.label}</span>
                  </div>
                  <button
                    className={`add-btn ${added ? 'added' : ''}`}
                    onClick={() => !added && addAction(s)}
                    disabled={added}
                  >
                    {added ? <><Check size={14} /> Added</> : <><Plus size={14} /> Add</>}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, label, color }) {
  return (
    <button
      className={`filter-chip ${active ? 'active' : ''}`}
      onClick={onClick}
      style={{ '--chip-color': color }}
    >
      {label}
    </button>
  );
}

// ============ INSIGHTS SCREEN (the math) ============
function InsightsScreen({ actions, completions, goals, addGoal }) {
  const [horizon, setHorizon] = useState(10); // years

  // Compute completion rate per action (last 30 days observed; default 50% if no data)
  const compRate = (a) => {
    let done = 0, observed = 0;
    for (let i = 0; i < 30; i++) {
      const k = daysAgo(i);
      if (completions[k]) {
        observed++;
        if (completions[k].includes(a.id)) done++;
      }
    }
    if (observed === 0) return 0.5; // optimistic baseline
    return done / observed;
  };

  // Project monetary impact for wealth-tagged actions over horizon
  const wealthActions = actions.filter(a => a.category === 'wealth' && a.unit === '$');
  const projectedSavings = useMemo(() => {
    return wealthActions.reduce((sum, a) => {
      const rate = compRate(a);
      const yearly = a.dailyValue * 365 * rate;
      return sum + yearly * horizon;
    }, 0);
  }, [actions, completions, horizon]);

  // Build chart data — monthly cumulative
  const chartData = useMemo(() => {
    const months = horizon * 12;
    const data = [];
    let cum = 0;
    const monthlyDelta = wealthActions.reduce((s, a) => s + a.dailyValue * 30 * compRate(a), 0);
    for (let m = 0; m <= months; m += Math.max(1, Math.floor(months / 24))) {
      cum = monthlyDelta * m;
      data.push({ month: m, value: Math.round(cum), label: m === 0 ? 'Now' : `${Math.floor(m/12)}y` });
    }
    return data;
  }, [actions, completions, horizon]);

  // Per-category breakdown
  const breakdown = useMemo(() => {
    const out = { wealth: 0, health: 0, mind: 0 };
    Object.values(completions).forEach(day => {
      day.forEach(id => {
        const a = actions.find(x => x.id === id);
        if (a) out[a.category] = (out[a.category] || 0) + a.points;
      });
    });
    return out;
  }, [actions, completions]);

  return (
    <div className="screen">
      <div className="screen-header">
        <h2 className="page-title">Your Impact</h2>
      </div>

      {/* HORIZON SELECTOR */}
      <div className="horizon-tabs">
        {[1, 5, 10].map(y => (
          <button
            key={y}
            className={horizon === y ? 'active' : ''}
            onClick={() => setHorizon(y)}
          >
            {y} {y === 1 ? 'YEAR' : 'YEARS'}
          </button>
        ))}
      </div>

      {/* MAIN PROJECTION */}
      <div className="projection-card">
        <p className="projection-label">In {horizon} {horizon === 1 ? 'year' : 'years'}, your habits could be worth</p>
        <h1 className="projection-value">
          ${Math.round(projectedSavings).toLocaleString()}
        </h1>
        <p className="projection-context">
          {projectedSavings > 20000 ? "That's a year of rent. Or a dream vacation. Or your future investment." :
           projectedSavings > 5000  ? "That's a meaningful emergency fund — built one day at a time." :
           projectedSavings > 0     ? "Add wealth-category habits to grow this projection." :
                                      "Start with one wealth habit to see your projection grow."}
        </p>

        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22D3A6" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#22D3A6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#22D3A6"
                strokeWidth={2}
                fill="url(#chart-grad)"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                interval={Math.max(0, Math.floor(chartData.length / 5))}
              />
              <Tooltip
                contentStyle={{
                  background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8, fontSize: 12,
                }}
                formatter={(v) => [`$${v.toLocaleString()}`, 'Projected']}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* HABIT BREAKDOWN */}
      <div className="breakdown-card">
        <h3 className="section-title">Breakdown</h3>
        {wealthActions.length === 0 ? (
          <p className="muted">Add wealth habits to see daily/monthly/yearly breakdowns.</p>
        ) : (
          <>
            <BreakdownRow label="Daily"   value={wealthActions.reduce((s,a) => s + a.dailyValue * compRate(a), 0)} />
            <BreakdownRow label="Monthly" value={wealthActions.reduce((s,a) => s + a.dailyValue * 30 * compRate(a), 0)} />
            <BreakdownRow label="Yearly"  value={wealthActions.reduce((s,a) => s + a.dailyValue * 365 * compRate(a), 0)} />
            <BreakdownRow
              label={`${horizon} Years`}
              value={projectedSavings}
              highlight
            />
          </>
        )}
      </div>

      {/* CATEGORY POINTS */}
      <div className="category-card">
        <h3 className="section-title">Points by category</h3>
        <CategoryBar label="Wealth" points={breakdown.wealth} color={CATEGORIES.wealth.color} />
        <CategoryBar label="Health" points={breakdown.health} color={CATEGORIES.health.color} />
        <CategoryBar label="Mind"   points={breakdown.mind}   color={CATEGORIES.mind.color} />
      </div>

      {/* GOALS */}
      <div className="goals-card">
        <h3 className="section-title">Long-term goals</h3>
        {goals.map(g => {
          const cat = CATEGORIES[g.category];
          // crude progress: % of category points vs target
          const catPoints = breakdown[g.category];
          const pct = Math.min(100, (catPoints / Math.max(1, g.target * 0.5)) * 100);
          return (
            <div key={g.id} className="goal-item">
              <div className="goal-header">
                <p className="goal-title">{g.title}</p>
                <span className="goal-cat" style={{ color: cat.color }}>{cat.label}</span>
              </div>
              <div className="goal-bar">
                <div className="goal-fill" style={{ width: `${pct}%`, background: cat.color, boxShadow: `0 0 12px ${cat.glow}` }} />
              </div>
              <p className="goal-meta">{Math.round(pct)}% projected over {g.timeframe}y</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BreakdownRow({ label, value, highlight }) {
  const Icon = highlight ? Calendar : Calendar;
  return (
    <div className={`breakdown-row ${highlight ? 'highlight' : ''}`}>
      <div className="bk-left">
        <Icon size={14} />
        <span>{label}</span>
      </div>
      <span className="bk-value">${Math.round(value).toLocaleString()}</span>
    </div>
  );
}

function CategoryBar({ label, points, color }) {
  const max = 1000;
  const pct = Math.min(100, (points / max) * 100);
  return (
    <div className="cat-bar-row">
      <div className="cat-bar-label">
        <span>{label}</span>
        <span className="cat-bar-pts">{points} pts</span>
      </div>
      <div className="cat-bar-track">
        <motion.div
          className="cat-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8 }}
          style={{ background: color, boxShadow: `0 0 10px ${color}80` }}
        />
      </div>
    </div>
  );
}

// ============ PROFILE SCREEN ============
function ProfileScreen({ user, level, points, streak, actions, completions, onLogout }) {
  const totalCompletions = Object.values(completions).reduce((s, d) => s + d.length, 0);
  const daysActive = Object.keys(completions).length;
  const joined = new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  const achievements = [
    { id: 'a1', label: 'First Step',     desc: 'Complete your first action',    earned: totalCompletions >= 1 },
    { id: 'a2', label: 'Week Warrior',   desc: '7-day streak',                   earned: streak >= 7 },
    { id: 'a3', label: 'Habit Builder',  desc: '10 habits in your routine',      earned: actions.length >= 10 },
    { id: 'a4', label: 'Centurion',      desc: 'Earn 100 points',                earned: points >= 100 },
    { id: 'a5', label: 'Mountain Mover', desc: 'Reach Level 5',                  earned: level >= 5 },
    { id: 'a6', label: '30-Day Pivot',   desc: 'Active for 30 days',             earned: daysActive >= 30 },
  ];

  return (
    <div className="screen">
      <div className="screen-header">
        <h2 className="page-title">Profile</h2>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h2 className="profile-name">{user.name}</h2>
        <p className="profile-email">{user.email}</p>
        <p className="profile-joined">Member since {joined}</p>

        <div className="profile-stats">
          <Stat label="Level" value={level} />
          <Stat label="Points" value={points.toLocaleString()} />
          <Stat label="Streak" value={`${streak}d`} />
        </div>
      </div>

      <div className="achievements-card">
        <h3 className="section-title">Achievements</h3>
        <div className="achievements-grid">
          {achievements.map(a => (
            <div key={a.id} className={`achievement ${a.earned ? 'earned' : ''}`}>
              <div className="achievement-icon">
                {a.earned ? <Trophy size={18} /> : <Lock size={14} />}
              </div>
              <p className="achievement-label">{a.label}</p>
              <p className="achievement-desc">{a.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <button className="logout-btn" onClick={onLogout}>
        <LogOut size={16} /> Log out
      </button>

      <p className="footer-tag">Pivot your today. Own your tomorrow.</p>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-block">
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

// ============ BOTTOM NAV ============
function BottomNav({ screen, setScreen }) {
  const items = [
    { id: 'home',     icon: HomeIcon,  label: 'Home' },
    { id: 'habits',   icon: Target,    label: 'Habits' },
    { id: 'insights', icon: BarChart3, label: 'Insights' },
    { id: 'profile',  icon: User,      label: 'Profile' },
  ];
  return (
    <div className="bottom-nav">
      {items.map(item => {
        const Icon = item.icon;
        const active = screen === item.id;
        return (
          <button
            key={item.id}
            className={`nav-btn ${active ? 'active' : ''}`}
            onClick={() => setScreen(item.id)}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ============ ATOMS ============
function PivotLogo({ size = 36 }) {
  return (
    <div className="pivot-logo" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="pivotg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3A6" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#885CF6" />
          </linearGradient>
        </defs>
        <path
          d="M14 6 L14 58 L24 58 L24 38 L36 38 C46 38 52 30 52 22 C52 14 46 6 36 6 Z M24 16 L34 16 C39 16 42 19 42 22 C42 25 39 28 34 28 L24 28 Z"
          fill="url(#pivotg)"
        />
        <path
          d="M40 32 L52 22 L52 30 L48 30 L48 38 L40 38 Z"
          fill="url(#pivotg)"
        />
      </svg>
    </div>
  );
}

function FeatureChip({ icon: Icon, label }) {
  return (
    <div className="feature-chip">
      <Icon size={14} />
      <span>{label}</span>
    </div>
  );
}

function Silhouette() {
  return (
    <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMax meet" className="silhouette">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#1e1b4b" />
          <stop offset="40%"  stopColor="#3b1d6b" />
          <stop offset="70%"  stopColor="#7c2d6f" />
          <stop offset="100%" stopColor="#fcd34d" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%"   stopColor="#fde68a" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="220" fill="url(#sky)" />
      <circle cx="100" cy="170" r="60" fill="url(#sun)" />
      {/* mountains */}
      <path d="M0 180 L40 140 L70 165 L110 110 L150 150 L200 130 L200 220 L0 220 Z" fill="#0a0a1f" opacity="0.85" />
      <path d="M0 200 L30 175 L80 195 L130 170 L180 190 L200 180 L200 220 L0 220 Z" fill="#000010" opacity="0.95" />
      {/* path */}
      <path d="M100 220 Q110 200 95 180 Q80 165 105 150 Q120 140 100 125" fill="none" stroke="#fcd34d" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
      {/* figure */}
      <g transform="translate(94, 140)">
        <ellipse cx="6" cy="40" rx="6" ry="2" fill="#000" opacity="0.6" />
        <rect x="3" y="14" width="6" height="26" rx="2" fill="#000" />
        <circle cx="6" cy="10" r="5" fill="#000" />
      </g>
    </svg>
  );
}

// ============ STYLES ============
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

      * { box-sizing: border-box; margin: 0; padding: 0; }

      .pivot-root {
        font-family: 'Poppins', system-ui, sans-serif;
        background: radial-gradient(ellipse at top, #1a2540 0%, #0a0e1f 60%, #050810 100%);
        min-height: 100vh;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        color: #fff;
      }

      /* Phone frame */
      .phone-frame {
        position: relative;
        width: 100%;
        max-width: 390px;
        height: min(85vh, 800px);
        border-radius: 44px;
        background: linear-gradient(145deg, #1a1d29, #0a0c14);
        padding: 8px;
        box-shadow:
          0 0 0 1px rgba(255,255,255,0.05),
          0 30px 80px rgba(0,0,0,0.6),
          inset 0 0 0 2px rgba(255,255,255,0.03);
      }
      .phone-glow {
        position: absolute;
        inset: -40px;
        background: radial-gradient(ellipse, rgba(34,211,166,0.15), rgba(136,92,246,0.1) 40%, transparent 70%);
        filter: blur(40px);
        pointer-events: none;
        z-index: -1;
      }
      .phone-screen {
        width: 100%;
        height: 100%;
        background: #0F172A;
        border-radius: 36px;
        overflow: hidden;
        position: relative;
        display: flex;
        flex-direction: column;
      }

      .status-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 14px 28px 6px;
        font-size: 14px;
        font-weight: 600;
        color: #fff;
        flex-shrink: 0;
      }
      .status-icons { display: flex; align-items: center; gap: 5px; }
      .signal-dots { display: flex; gap: 2px; align-items: flex-end; }
      .signal-dots span { width: 3px; background: #fff; border-radius: 1px; }
      .signal-dots span:nth-child(1) { height: 4px; }
      .signal-dots span:nth-child(2) { height: 6px; }
      .signal-dots span:nth-child(3) { height: 8px; }
      .signal-dots span:nth-child(4) { height: 10px; }
      .battery {
        width: 24px; height: 11px;
        border: 1px solid rgba(255,255,255,0.6);
        border-radius: 3px;
        padding: 1px;
        position: relative;
      }
      .battery::after {
        content: ''; position: absolute; right: -3px; top: 3px;
        width: 2px; height: 4px; background: rgba(255,255,255,0.6); border-radius: 0 1px 1px 0;
      }
      .battery > div { height: 100%; width: 80%; background: #fff; border-radius: 1px; }

      /* ========== WELCOME ========== */
      .welcome-screen {
        flex: 1;
        position: relative;
        display: flex;
        flex-direction: column;
        padding: 30px 30px 40px;
        overflow: hidden;
      }
      .welcome-bg {
        position: absolute; inset: 0;
        background:
          radial-gradient(ellipse at 20% 20%, rgba(34,211,166,0.18), transparent 50%),
          radial-gradient(ellipse at 80% 30%, rgba(136,92,246,0.18), transparent 50%),
          linear-gradient(180deg, #0F172A 0%, #1a1530 100%);
        z-index: 0;
      }
      .welcome-mountain {
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 50%;
        background: radial-gradient(ellipse at 50% 100%, rgba(252,211,77,0.15), transparent 60%);
        z-index: 0;
      }
      .welcome-logo-row {
        display: flex; align-items: center; gap: 12px;
        margin-top: 10px;
        position: relative; z-index: 2;
      }
      .welcome-title {
        font-size: 36px; font-weight: 700; letter-spacing: -1px;
      }
      .welcome-tagline {
        margin-top: 18px; position: relative; z-index: 2;
      }
      .tagline-line-1 {
        font-size: 22px; font-weight: 500; color: #fff; line-height: 1.3;
      }
      .tagline-line-2 {
        font-size: 22px; font-weight: 500;
        background: linear-gradient(90deg, #22D3A6, #885CF6);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        line-height: 1.3;
      }
      .welcome-figure {
        flex: 1;
        display: flex; justify-content: center; align-items: center;
        position: relative; z-index: 1;
        margin: 20px 0;
      }
      .silhouette {
        width: 100%; max-width: 320px; height: auto;
        border-radius: 18px;
        opacity: 0.95;
      }
      .welcome-actions {
        position: relative; z-index: 2;
        display: flex; flex-direction: column; gap: 14px;
      }

      /* ========== AUTH ========== */
      .auth-screen {
        flex: 1;
        padding: 20px 28px 30px;
        position: relative;
        display: flex; flex-direction: column;
        overflow-y: auto;
      }
      .back-btn {
        align-self: flex-start;
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.08);
        color: #fff;
        width: 38px; height: 38px;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
      }
      .auth-header {
        margin-top: 30px;
        display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
      }
      .auth-title { font-size: 28px; font-weight: 700; margin-top: 6px; }
      .auth-sub { color: rgba(255,255,255,0.6); font-size: 14px; }

      .auth-form {
        margin-top: 28px;
        display: flex; flex-direction: column; gap: 12px;
      }
      .input-group {
        display: flex; align-items: center; gap: 10px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 14px;
        padding: 14px 16px;
        color: rgba(255,255,255,0.5);
        transition: border-color 0.2s;
      }
      .input-group:focus-within {
        border-color: rgba(34,211,166,0.5);
      }
      .input-group input {
        flex: 1; background: none; border: none; outline: none;
        color: #fff; font-size: 15px; font-family: inherit;
      }
      .input-group input::placeholder { color: rgba(255,255,255,0.4); }

      .auth-divider {
        text-align: center; margin: 8px 0;
        color: rgba(255,255,255,0.3);
        font-size: 12px;
        position: relative;
      }
      .auth-divider::before, .auth-divider::after {
        content: ''; position: absolute; top: 50%; width: 30%;
        height: 1px; background: rgba(255,255,255,0.1);
      }
      .auth-divider::before { left: 0; }
      .auth-divider::after { right: 0; }

      .auth-features {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
        margin-top: 28px;
      }
      .feature-chip {
        display: flex; align-items: center; gap: 8px;
        padding: 10px 12px;
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 10px;
        font-size: 12px;
        color: rgba(255,255,255,0.7);
      }
      .feature-chip svg { color: #22D3A6; }
      .feature-chip:nth-child(2) svg { color: #3B82F6; }
      .feature-chip:nth-child(3) svg { color: #885CF6; }
      .feature-chip:nth-child(4) svg { color: #FACC15; }

      /* ========== BUTTONS ========== */
      .btn-primary {
        background: linear-gradient(90deg, #22D3A6, #885CF6);
        color: #fff;
        border: none;
        padding: 16px 24px;
        border-radius: 14px;
        font-family: inherit;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 8px 24px rgba(136,92,246,0.3);
        transition: transform 0.15s;
      }
      .btn-primary:hover { transform: translateY(-1px); }
      .btn-primary:active { transform: translateY(0); }

      .btn-secondary {
        background: rgba(255,255,255,0.04);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.1);
        padding: 14px 20px;
        border-radius: 14px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }
      .btn-secondary.small { padding: 8px 14px; font-size: 12px; }

      .btn-text {
        background: none; border: none; color: rgba(255,255,255,0.6);
        font-family: inherit; font-size: 13px; cursor: pointer;
      }
      .btn-text span { color: #22D3A6; font-weight: 500; }

      /* ========== APP SHELL ========== */
      .app-shell {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .screen {
        flex: 1;
        overflow-y: auto;
        padding: 16px 20px 100px;
        scroll-behavior: smooth;
      }
      .screen::-webkit-scrollbar { width: 0; }

      .screen-header {
        display: flex; justify-content: space-between; align-items: center;
        padding: 8px 0 20px;
      }
      .greet-small { font-size: 13px; color: rgba(255,255,255,0.5); }
      .greet-name { font-size: 22px; font-weight: 600; margin-top: 2px; }
      .page-title { font-size: 22px; font-weight: 600; }

      .streak-pill {
        display: flex; align-items: center; gap: 5px;
        padding: 7px 12px;
        background: linear-gradient(135deg, rgba(252,204,21,0.15), rgba(252,204,21,0.05));
        border: 1px solid rgba(252,204,21,0.3);
        border-radius: 20px;
        color: #FACC15;
        font-size: 13px; font-weight: 600;
      }

      /* ========== HERO LEVEL CARD ========== */
      .hero-card {
        position: relative;
        border-radius: 22px;
        padding: 22px;
        background: linear-gradient(135deg, #1a1f3a 0%, #0f1428 100%);
        border: 1px solid rgba(255,255,255,0.06);
        overflow: hidden;
        margin-bottom: 18px;
      }
      .hero-aurora {
        position: absolute; inset: 0;
        background:
          radial-gradient(ellipse at 0% 0%, rgba(34,211,166,0.25), transparent 50%),
          radial-gradient(ellipse at 100% 100%, rgba(136,92,246,0.25), transparent 50%);
        pointer-events: none;
      }
      .hero-content { position: relative; z-index: 1; }
      .hero-row {
        display: flex; justify-content: space-between; align-items: flex-start;
        margin-bottom: 18px;
      }
      .hero-label {
        font-size: 12px; color: rgba(255,255,255,0.5);
        text-transform: uppercase; letter-spacing: 1px;
      }
      .hero-level {
        font-size: 32px; font-weight: 700;
        background: linear-gradient(135deg, #22D3A6, #885CF6);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        line-height: 1.1;
        margin-top: 4px;
      }
      .hero-points {
        display: flex; align-items: center; gap: 5px;
        padding: 6px 11px;
        background: rgba(252,204,21,0.1);
        border: 1px solid rgba(252,204,21,0.2);
        border-radius: 20px;
        color: #FACC15;
        font-size: 12px; font-weight: 600;
      }
      .hero-progress-track {
        height: 6px;
        background: rgba(255,255,255,0.06);
        border-radius: 100px;
        overflow: hidden;
        margin-bottom: 8px;
      }
      .hero-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #22D3A6, #885CF6);
        border-radius: 100px;
        box-shadow: 0 0 12px rgba(34,211,166,0.5);
      }
      .hero-progress-text {
        font-size: 11px; color: rgba(255,255,255,0.5);
      }

      /* ========== TODAY CARD ========== */
      .today-card {
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 22px;
        padding: 20px;
        margin-bottom: 16px;
      }
      .today-header {
        display: flex; justify-content: space-between; align-items: center;
        margin-bottom: 16px;
      }
      .section-title { font-size: 17px; font-weight: 600; }
      .section-sub { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }

      .ring-progress {
        position: relative;
        width: 50px; height: 50px;
      }
      .ring-progress svg { width: 100%; height: 100%; }
      .ring-progress span {
        position: absolute; top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        font-size: 12px; font-weight: 600;
      }

      .actions-list {
        display: flex; flex-direction: column; gap: 10px;
      }
      .action-row {
        display: flex; align-items: center; gap: 12px;
        padding: 12px;
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.05);
        border-radius: 14px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .action-row:hover { background: rgba(255,255,255,0.04); }
      .action-row.done { opacity: 0.55; }
      .action-row.done .action-title { text-decoration: line-through; }

      .action-icon {
        width: 36px; height: 36px;
        border-radius: 10px;
        background: var(--cat-color, #22D3A6);
        background: linear-gradient(135deg, var(--cat-color), color-mix(in srgb, var(--cat-color) 60%, transparent));
        display: flex; align-items: center; justify-content: center;
        color: #0F172A;
        flex-shrink: 0;
        box-shadow: 0 0 14px var(--cat-glow, transparent);
      }

      .action-info { flex: 1; min-width: 0; }
      .action-title { font-size: 14px; font-weight: 500; }
      .action-desc { font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 2px; }

      .action-check {
        width: 24px; height: 24px;
        border-radius: 50%;
        border: 1.5px solid rgba(255,255,255,0.2);
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
        transition: all 0.2s;
      }
      .action-check.checked {
        background: linear-gradient(135deg, #22D3A6, #885CF6);
        border-color: transparent;
        color: #fff;
      }

      .empty-state-small {
        padding: 18px;
        text-align: center;
        color: rgba(255,255,255,0.5);
        font-size: 13px;
        display: flex; flex-direction: column; align-items: center; gap: 12px;
      }
      .empty-state {
        padding: 60px 20px;
        text-align: center;
        color: rgba(255,255,255,0.6);
        display: flex; flex-direction: column; align-items: center; gap: 12px;
      }
      .empty-state svg { color: #885CF6; opacity: 0.6; }
      .empty-state h3 { font-size: 18px; font-weight: 600; color: #fff; }
      .empty-state p { font-size: 13px; }

      /* ========== SUGGESTION CARD ========== */
      .suggest-card {
        display: flex; align-items: center; gap: 14px;
        padding: 14px 16px;
        background: linear-gradient(135deg, rgba(136,92,246,0.1), rgba(34,211,166,0.05));
        border: 1px solid rgba(136,92,246,0.2);
        border-radius: 16px;
        cursor: pointer;
        color: rgba(255,255,255,0.8);
        transition: all 0.2s;
      }
      .suggest-card:hover {
        background: linear-gradient(135deg, rgba(136,92,246,0.15), rgba(34,211,166,0.08));
      }
      .suggest-icon {
        width: 36px; height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #885CF6, #22D3A6);
        display: flex; align-items: center; justify-content: center;
        color: #fff;
        flex-shrink: 0;
      }
      .suggest-text { flex: 1; }
      .suggest-title { font-size: 14px; font-weight: 500; color: #fff; }
      .suggest-sub { font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 2px; }

      /* ========== HABITS / DISCOVER ========== */
      .seg-control {
        display: flex; gap: 4px;
        background: rgba(255,255,255,0.04);
        padding: 4px;
        border-radius: 12px;
        margin-bottom: 18px;
      }
      .seg-control button {
        flex: 1;
        background: transparent;
        border: none;
        color: rgba(255,255,255,0.5);
        padding: 9px;
        border-radius: 9px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }
      .seg-control button.active {
        background: rgba(255,255,255,0.08);
        color: #fff;
      }

      .my-habits {
        display: flex; flex-direction: column; gap: 10px;
      }
      .habit-item {
        display: flex; align-items: center; gap: 12px;
        padding: 14px;
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.05);
        border-radius: 14px;
      }
      .icon-btn {
        width: 32px; height: 32px;
        border-radius: 50%;
        background: rgba(255,255,255,0.05);
        border: none;
        color: rgba(255,255,255,0.6);
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
      }
      .icon-btn:hover { background: rgba(255,99,99,0.15); color: #ff6b6b; }

      .filter-row {
        display: flex; gap: 8px; margin-bottom: 16px;
        overflow-x: auto;
        padding-bottom: 4px;
      }
      .filter-row::-webkit-scrollbar { height: 0; }
      .filter-chip {
        padding: 7px 14px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 100px;
        color: rgba(255,255,255,0.6);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.2s;
      }
      .filter-chip.active {
        background: var(--chip-color);
        color: #0F172A;
        border-color: var(--chip-color);
        box-shadow: 0 0 14px color-mix(in srgb, var(--chip-color) 40%, transparent);
      }

      .discover-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .discover-card {
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 16px;
        padding: 14px;
        position: relative;
        overflow: hidden;
        display: flex; flex-direction: column; gap: 6px;
      }
      .discover-card::before {
        content: '';
        position: absolute; top: 0; left: 0; right: 0; height: 2px;
        background: var(--cat-color);
        opacity: 0.6;
      }
      .discover-icon {
        width: 32px; height: 32px;
        border-radius: 9px;
        background: linear-gradient(135deg, var(--cat-color), color-mix(in srgb, var(--cat-color) 60%, transparent));
        display: flex; align-items: center; justify-content: center;
        color: #0F172A;
        margin-bottom: 4px;
      }
      .discover-title { font-size: 13px; font-weight: 600; line-height: 1.3; }
      .discover-desc { font-size: 11px; color: rgba(255,255,255,0.5); line-height: 1.4; }
      .discover-meta {
        display: flex; gap: 6px; margin-top: 6px;
        flex-wrap: wrap;
      }
      .pts-badge {
        font-size: 10px;
        padding: 3px 7px;
        background: rgba(252,204,21,0.12);
        color: #FACC15;
        border-radius: 6px;
        font-weight: 600;
      }
      .cat-badge {
        font-size: 10px;
        padding: 3px 7px;
        background: rgba(255,255,255,0.04);
        color: rgba(255,255,255,0.6);
        border-radius: 6px;
      }
      .add-btn {
        margin-top: 8px;
        background: var(--cat-color);
        color: #0F172A;
        border: none;
        padding: 8px;
        border-radius: 9px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center; gap: 4px;
      }
      .add-btn.added {
        background: rgba(255,255,255,0.05);
        color: rgba(255,255,255,0.6);
        cursor: default;
      }

      /* ========== INSIGHTS ========== */
      .horizon-tabs {
        display: flex; gap: 6px;
        margin-bottom: 18px;
      }
      .horizon-tabs button {
        flex: 1;
        padding: 10px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.06);
        color: rgba(255,255,255,0.5);
        border-radius: 10px;
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 1px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .horizon-tabs button.active {
        background: linear-gradient(135deg, rgba(34,211,166,0.15), rgba(136,92,246,0.15));
        border-color: rgba(34,211,166,0.4);
        color: #fff;
      }

      .projection-card {
        background: linear-gradient(135deg, rgba(34,211,166,0.04), rgba(136,92,246,0.04));
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 22px;
        padding: 24px;
        margin-bottom: 14px;
      }
      .projection-label {
        font-size: 13px; color: rgba(255,255,255,0.6);
        text-align: center;
        line-height: 1.4;
      }
      .projection-value {
        font-size: 44px; font-weight: 700;
        text-align: center; margin-top: 8px;
        background: linear-gradient(135deg, #22D3A6, #FACC15);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        letter-spacing: -2px;
      }
      .projection-context {
        font-size: 12px; color: rgba(255,255,255,0.5);
        text-align: center; margin-top: 6px;
        font-style: italic;
        line-height: 1.4;
      }
      .chart-wrap { margin-top: 16px; margin-left: -16px; margin-right: -16px; }

      .breakdown-card, .category-card, .goals-card {
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 18px;
        padding: 18px;
        margin-bottom: 12px;
      }
      .muted { font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 8px; }

      .breakdown-row {
        display: flex; justify-content: space-between; align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid rgba(255,255,255,0.04);
      }
      .breakdown-row:last-child { border-bottom: none; }
      .breakdown-row.highlight .bk-value {
        color: #22D3A6; font-weight: 600;
      }
      .bk-left { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.7); font-size: 13px; }
      .bk-value { font-size: 14px; font-weight: 500; }

      .cat-bar-row {
        margin-bottom: 12px;
      }
      .cat-bar-row:last-child { margin-bottom: 0; }
      .cat-bar-label {
        display: flex; justify-content: space-between;
        font-size: 12px; margin-bottom: 6px;
        color: rgba(255,255,255,0.7);
      }
      .cat-bar-pts { color: rgba(255,255,255,0.5); }
      .cat-bar-track {
        height: 6px;
        background: rgba(255,255,255,0.05);
        border-radius: 100px;
        overflow: hidden;
      }
      .cat-bar-fill {
        height: 100%;
        border-radius: 100px;
      }

      .goal-item {
        padding: 12px 0;
        border-bottom: 1px solid rgba(255,255,255,0.04);
      }
      .goal-item:last-child { border-bottom: none; }
      .goal-item:first-of-type { padding-top: 14px; }
      .goal-header {
        display: flex; justify-content: space-between; align-items: center;
        margin-bottom: 8px;
      }
      .goal-title { font-size: 13px; font-weight: 500; flex: 1; }
      .goal-cat { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
      .goal-bar {
        height: 5px;
        background: rgba(255,255,255,0.05);
        border-radius: 100px;
        overflow: hidden;
        margin-bottom: 6px;
      }
      .goal-fill { height: 100%; border-radius: 100px; transition: width 0.6s; }
      .goal-meta { font-size: 10px; color: rgba(255,255,255,0.4); }

      /* ========== PROFILE ========== */
      .profile-card {
        background: linear-gradient(135deg, rgba(34,211,166,0.08), rgba(136,92,246,0.08));
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 22px;
        padding: 26px 20px;
        margin-bottom: 14px;
        text-align: center;
        position: relative;
        overflow: hidden;
      }
      .profile-avatar {
        width: 72px; height: 72px;
        border-radius: 50%;
        background: linear-gradient(135deg, #22D3A6, #885CF6);
        display: flex; align-items: center; justify-content: center;
        font-size: 28px; font-weight: 700;
        margin: 0 auto 12px;
        box-shadow: 0 8px 24px rgba(136,92,246,0.4);
      }
      .profile-name { font-size: 20px; font-weight: 600; }
      .profile-email { font-size: 13px; color: rgba(255,255,255,0.5); margin-top: 4px; }
      .profile-joined { font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 4px; }

      .profile-stats {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 10px;
        margin-top: 18px;
        padding-top: 18px;
        border-top: 1px solid rgba(255,255,255,0.06);
      }
      .stat-block { text-align: center; }
      .stat-value {
        font-size: 22px; font-weight: 700;
        background: linear-gradient(135deg, #22D3A6, #885CF6);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      }
      .stat-label {
        font-size: 10px;
        color: rgba(255,255,255,0.5);
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-top: 2px;
      }

      .achievements-card {
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 18px;
        padding: 18px;
        margin-bottom: 14px;
      }
      .achievements-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-top: 12px;
      }
      .achievement {
        padding: 12px;
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.05);
        border-radius: 12px;
        opacity: 0.4;
        transition: all 0.2s;
      }
      .achievement.earned {
        opacity: 1;
        background: linear-gradient(135deg, rgba(252,204,21,0.08), rgba(252,204,21,0.02));
        border-color: rgba(252,204,21,0.3);
      }
      .achievement-icon {
        width: 32px; height: 32px;
        border-radius: 9px;
        background: rgba(255,255,255,0.05);
        display: flex; align-items: center; justify-content: center;
        color: rgba(255,255,255,0.5);
        margin-bottom: 8px;
      }
      .achievement.earned .achievement-icon {
        background: linear-gradient(135deg, #FACC15, #f59e0b);
        color: #0F172A;
        box-shadow: 0 0 14px rgba(252,204,21,0.4);
      }
      .achievement-label { font-size: 13px; font-weight: 600; }
      .achievement-desc { font-size: 10px; color: rgba(255,255,255,0.5); margin-top: 2px; line-height: 1.3; }

      .logout-btn {
        width: 100%;
        background: rgba(255,99,99,0.05);
        border: 1px solid rgba(255,99,99,0.15);
        color: #ff8a8a;
        padding: 14px;
        border-radius: 14px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center; gap: 8px;
        margin-bottom: 16px;
      }
      .footer-tag {
        text-align: center;
        font-size: 11px;
        color: rgba(255,255,255,0.3);
        font-style: italic;
      }

      /* ========== BOTTOM NAV ========== */
      .bottom-nav {
        position: absolute;
        bottom: 0; left: 0; right: 0;
        display: flex;
        background: rgba(15, 23, 42, 0.92);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-top: 1px solid rgba(255,255,255,0.06);
        padding: 8px 12px 22px;
        z-index: 10;
      }
      .nav-btn {
        flex: 1;
        background: none;
        border: none;
        color: rgba(255,255,255,0.4);
        padding: 8px 4px;
        font-family: inherit;
        font-size: 10px;
        cursor: pointer;
        display: flex; flex-direction: column; align-items: center; gap: 3px;
        transition: color 0.2s;
        position: relative;
      }
      .nav-btn.active {
        color: #22D3A6;
      }
      .nav-btn.active::before {
        content: '';
        position: absolute;
        top: 0; left: 50%;
        transform: translateX(-50%);
        width: 24px; height: 2px;
        background: linear-gradient(90deg, #22D3A6, #885CF6);
        border-radius: 0 0 2px 2px;
      }
    `}</style>
  );
}
