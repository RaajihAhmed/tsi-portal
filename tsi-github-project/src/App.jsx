import { useState, useEffect } from 'react';
import { I } from './ui.jsx';
import { talents as seed } from './mock.js';
import * as P from './pages.jsx';
import { supabase, isSupabaseConfigured } from './supabase.js';

const NAV = [
  ['LayoutDashboard','Dashboard','/dashboard'],
  ['Users','All talents','/talents'],
  ['Music2','Dancers','/dancers'],
  ['Mic2','Musical artists','/artists'],
  ['Camera','Models','/models'],
  ['UserPlus','Register talent','/register/dancers'],
  ['CheckCircle2','Approvals','/approvals'],
  ['ClipboardCheck','Assessments','/assessments'],
  ['UserCog','Staff','/staff','Admin'],
  ['BarChart3','Reports','/reports'],
  ['ScrollText','Activity logs','/logs','Admin'],
  ['Settings','Settings','/settings','Super Admin']
];
const RANK = { Staff: 0, Admin: 1, 'Super Admin': 2 };
const useHash = () => {
  const [h, setH] = useState(location.hash.slice(1) || '/dashboard');
  useEffect(() => {
    const f = () => setH(location.hash.slice(1) || '/dashboard');
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return h;
};

function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your hosting environment variables.');
      return;
    }
    setBusy(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (authError) setError(authError.message);
  };

  return <div className="login">
    <div className="hero">
      <h1>TSI Portal</h1>
      <p>Private talent management for dancers, musical artists and models.</p>
      <small>Authorised staff access only</small>
    </div>
    <form className="card" onSubmit={submit}>
      <h2>Staff sign in</h2>
      <p className="muted">Use an account created by your TSI system administrator.</p>
      <label className="field"><span>Work email</span><input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@organisation.com"/></label>
      <label className="field"><span>Password</span><input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button>
      {!isSupabaseConfigured && <p className="muted" style={{marginTop:12}}>Configuration required before sign-in can work.</p>}
    </form>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [talents, setTalents] = useState(seed);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [msg, setMsg] = useState('');
  const h = useHash();

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const toast = message => {
    setMsg(message);
    window.setTimeout(() => setMsg(''), 2600);
  };
  const setStatus = (id, status) => {
    setTalents(current => current.map(t => t.id === id ? { ...t, status } : t));
    toast('Updated in this browser preview only');
  };
  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
  };

  useEffect(() => setDrawer(false), [h]);

  if (!user) return <AuthScreen />;

  // Roles are read from trusted Supabase app_metadata, never from a user-editable profile field.
  const suppliedRole = user.app_metadata?.role;
  const role = ['Staff','Admin','Super Admin'].includes(suppliedRole) ? suppliedRole : 'Staff';
  const email = user.email || 'staff';
  const nav = NAV.filter(n => !n[3] || RANK[role] >= RANK[n[3]]);
  const types = { dancers: 'Dancer', artists: 'Musical Artist', models: 'Model' };
  const [, section, sub] = h.split('/');
  const current = nav.find(n => n[2] === h || n[2].split('/')[1] === section) || nav[0];

  let page;
  if (section === 'talents') page = <P.TalentList talents={talents}/>;
  else if (types[section]) page = <P.TalentList talents={talents} type={types[section]}/>;
  else if (section === 'register') page = <P.Register type={types[sub] || 'Dancer'} onAdd={t=>{setTalents([t,...talents]);toast('Added to local preview only');}} toast={toast}/>;
  else if (section === 'talent') page = <P.Profile id={sub} talents={talents} setStatus={setStatus} role={role}/>;
  else if (section === 'approvals') page = <P.Approvals talents={talents} setStatus={setStatus} role={role}/>;
  else if (section === 'assessments') page = <P.Assessments talents={talents} toast={toast}/>;
  else if (section === 'staff') page = <P.Staff toast={toast}/>;
  else if (section === 'reports') page = <P.Reports talents={talents} toast={toast}/>;
  else if (section === 'logs') page = <P.Logs/>;
  else if (section === 'settings') page = <P.Settings toast={toast}/>;
  else page = <P.Dashboard talents={talents}/>;

  return <div className={'shell'+(collapsed?' col':'')+(drawer?' open':'')}>
    <aside>
      <div className="brand"><span>TSI</span><b>Portal</b></div>
      <nav>{nav.map(n=><a key={n[2]} href={'#'+n[2]} title={n[1]} className={n===current?'on':''}><I n={n[0]}/><span>{n[1]}</span></a>)}</nav>
    </aside>
    {drawer && <div className="scrim" onClick={()=>setDrawer(false)}/>}
    <div className="main">
      <header className="top">
        <button className="ghost menu" aria-label="Menu" onClick={()=>window.innerWidth<900?setDrawer(!drawer):setCollapsed(!collapsed)}><I n="PanelLeft"/></button>
        <h1>{h.startsWith('/talent/')?'Talent profile':current[1]}</h1>
        <div className="sp"/>
        <button className="ghost" aria-label="Approvals" onClick={()=>location.hash='/approvals'}><I n="Bell"/></button>
        <div className="me"><span className="av">{email[0].toUpperCase()}</span><div><b>{email.split('@')[0]}</b><small>{role}</small></div></div>
        <button className="ghost" aria-label="Sign out" onClick={signOut}><I n="LogOut"/></button>
      </header>
      <div className="preview-notice"><strong>Integration status:</strong> Secure Supabase sign-in is enabled. Talent records, approvals, assessments, staff invitations and reports are still preview data and are not saved to your database yet.</div>
      <main>{page}</main>
    </div>
    {msg && <div className="toast" role="status">{msg}</div>}
  </div>;
}
