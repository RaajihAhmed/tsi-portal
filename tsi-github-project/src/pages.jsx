import {useState} from 'react';
import {Card,Stat,Badge,Modal,Field,Table,Bars,Donut,I} from './ui.jsx';
import {TYPES,staff,logs,assessments,monthly} from './mock.js';
const go=h=>{location.hash=h};
const slug={Dancer:'dancers','Musical Artist':'artists',Model:'models'};
const cnt=(a,f)=>a.filter(f).length;

export function Login({onLogin}){const[role,setRole]=useState('Super Admin');const[e,setE]=useState('');const[err,setErr]=useState('');
const sub=ev=>{ev.preventDefault();if(!/\S+@\S+\.\S+/.test(e))return setErr('Enter a valid work email address.');onLogin(role,e)};
return <div className="login"><div className="hero"><h1>TSI Portal</h1><p>Talent management for dancers, musical artists and models, in one private workspace.</p></div>
<form className="card" onSubmit={sub}><h2>Sign in</h2><p className="muted">Demo only. Any valid email works until Supabase auth is connected.</p>
<Field label="Work email" error={err}><input value={e} onChange={x=>setE(x.target.value)} placeholder="name@tsi.example"/></Field>
<Field label="Password"><input type="password" defaultValue="demo-password"/></Field>
<Field label="Sign in as"><select value={role} onChange={x=>setRole(x.target.value)}>{['Super Admin','Admin','Staff'].map(r=><option key={r}>{r}</option>)}</select></Field>
<button className="primary">Sign in</button></form></div>}

export function Dashboard({talents}){const by=TYPES.map(t=>({l:t,v:cnt(talents,x=>x.type===t)}));
return <>
<div className="grid4"><Stat icon="Users" label="Total talents" value={talents.length} delta="+8 this month"/><Stat icon="Clock" label="Pending approval" value={cnt(talents,t=>t.status==='Pending')} delta="Needs review"/><Stat icon="BadgeCheck" label="Approved" value={cnt(talents,t=>t.status==='Approved')}/><Stat icon="ClipboardCheck" label="Assessments" value={assessments.length}/></div>
<div className="grid2"><Card title="Registrations by month"><Bars data={monthly}/></Card><Card title="Talent by category"><Donut data={by}/></Card></div>
<div className="grid2"><Card title="Recent registrations" action={<a href="#/talents">View all</a>}><Table cols={[{k:'name',h:'Name'},{k:'type',h:'Category'},{k:'status',h:'Status',r:r=><Badge v={r.status}/>}]} rows={talents.slice(-5).reverse()} onRow={r=>go('/talent/'+r.id)}/></Card>
<Card title="Latest activity"><ul className="feed">{logs.slice(0,6).map(l=><li key={l.id}><b>{l.user}</b> {l.action.toLowerCase()} <em>{l.target}</em><small>{l.time}</small></li>)}</ul></Card></div></>}

export function TalentList({talents,type}){const[q,setQ]=useState('');const[s,setS]=useState('All');
const rows=talents.filter(t=>(!type||t.type===type)&&(s==='All'||t.status===s)&&(t.name+t.id+t.city).toLowerCase().includes(q.toLowerCase()));
return <Card title={type?type+'s':'All talents'} action={<button className="primary" onClick={()=>go('/register/'+(type?slug[type]:'dancers'))}><I n="Plus"/> Register talent</button>}>
<div className="toolbar"><div className="search"><I n="Search"/><input placeholder="Search by name, ID or city" value={q} onChange={e=>setQ(e.target.value)}/></div><select value={s} onChange={e=>setS(e.target.value)}>{['All','Approved','Pending','Rejected'].map(x=><option key={x}>{x}</option>)}</select></div>
<Table rows={rows} onRow={r=>go('/talent/'+r.id)} cols={[{k:'id',h:'ID'},{k:'name',h:'Name'},...(type?[]:[{k:'type',h:'Category'}]),{k:'skill',h:'Specialty'},{k:'city',h:'City'},{k:'score',h:'Score'},{k:'status',h:'Status',r:r=><Badge v={r.status}/>}]}/></Card>}

export function Register({type,onAdd,toast}){const[f,setF]=useState({name:'',age:'',city:'',phone:'',email:'',skill:'',experience:''});const[er,setEr]=useState({});
const set=k=>e=>setF({...f,[k]:e.target.value});
const sub=ev=>{ev.preventDefault();const x={};if(!f.name.trim())x.name='Enter the full name.';if(!(f.age>=16))x.age='Age must be 16 or over.';if(!/\S+@\S+\.\S+/.test(f.email))x.email='Enter a valid email.';if(!f.phone.trim())x.phone='Enter a phone number.';setEr(x);if(Object.keys(x).length)return;
onAdd({...f,id:'TSI-'+(Date.now()%100000),type,age:+f.age,experience:+f.experience||0,status:'Pending',score:0,joined:new Date().toISOString().slice(0,10)});toast('Talent registered and sent for approval');go('/'+slug[type])};
const lab={Dancer:'Dance style',  'Musical Artist':'Genre',Model:'Modelling category'}[type];
return <Card title={'Register '+type.toLowerCase()} action={<div className="tabs">{TYPES.map(t=><a key={t} className={t===type?'on':''} href={'#/register/'+slug[t]}>{t}</a>)}</div>}>
<form className="form" onSubmit={sub} key={type}><Field label="Full name" error={er.name}><input value={f.name} onChange={set('name')}/></Field><Field label="Age" error={er.age}><input type="number" value={f.age} onChange={set('age')}/></Field><Field label="City"><input value={f.city} onChange={set('city')}/></Field><Field label="Phone" error={er.phone}><input value={f.phone} onChange={set('phone')}/></Field><Field label="Email" error={er.email}><input value={f.email} onChange={set('email')}/></Field><Field label={lab}><input value={f.skill} onChange={set('skill')}/></Field><Field label="Years of experience"><input type="number" value={f.experience} onChange={set('experience')}/></Field><Field label="Portfolio or media link"><input placeholder="https://"/></Field><Field label="Notes"><textarea rows="3"/></Field>
<div className="actions"><button type="button" className="ghost" onClick={()=>history.back()}>Cancel</button><button className="primary">Submit registration</button></div></form></Card>}

export function Profile({id,talents,setStatus,role}){const t=talents.find(x=>x.id===id);if(!t)return <Card title="Talent not found"><a href="#/talents">Back to talents</a></Card>;
const can=role!=='Staff';const as=assessments.filter(a=>a.talent===t.name);
return <div className="grid2 prof"><Card><div className="avatar">{t.name.split(' ').map(w=>w[0]).join('')}</div><h2>{t.name}</h2><p className="muted">{t.type} · {t.id}</p><Badge v={t.status}/>
{can&&t.status==='Pending'&&<div className="actions"><button className="ghost danger" onClick={()=>setStatus(t.id,'Rejected')}>Reject</button><button className="primary" onClick={()=>setStatus(t.id,'Approved')}>Approve</button></div>}</Card>
<Card title="Details"><dl>{[['Specialty',t.skill],['Age',t.age],['City',t.city],['Phone',t.phone],['Email',t.email],['Experience',t.experience+' years'],['Registered',t.joined],['Latest score',t.score||'Not assessed']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Card>
<Card title="Assessment history" cls="span2"><Table rows={as} cols={[{k:'id',h:'ID'},{k:'date',h:'Date'},{k:'assessor',h:'Assessor'},{k:'score',h:'Score'},{k:'result',h:'Result',r:r=><Badge v={r.result}/>}]}/></Card></div>}

export function Approvals({talents,setStatus,role}){const rows=talents.filter(t=>t.status==='Pending');
return <Card title={'Approval queue ('+rows.length+')'}>{role==='Staff'&&<p className="muted">Staff can view the queue. Admins make the decision.</p>}<Table rows={rows} onRow={r=>go('/talent/'+r.id)} cols={[{k:'name',h:'Name'},{k:'type',h:'Category'},{k:'joined',h:'Submitted'},{k:'a',h:'Decision',r:r=>role==='Staff'?'-':<span className="actions" onClick={e=>e.stopPropagation()}><button className="ghost danger" onClick={()=>setStatus(r.id,'Rejected')}>Reject</button><button className="primary" onClick={()=>setStatus(r.id,'Approved')}>Approve</button></span>}]}/></Card>}

export function Assessments({talents,toast}){const[list,setL]=useState(assessments);const[open,setO]=useState(false);const[f,setF]=useState({talent:'',score:''});
const ok=talents.filter(t=>t.status==='Approved');
const save=e=>{e.preventDefault();const t=ok.find(x=>x.id===f.talent);if(!t||!(f.score>=0&&f.score<=100))return toast('Choose a talent and a score from 0 to 100');const s=+f.score;setL([{id:'ASM-'+(900+list.length),talent:t.name,type:t.type,assessor:'You',date:new Date().toISOString().slice(0,10),score:s,result:s>=75?'Passed':s>=65?'Review':'Failed'},...list]);setO(false);toast('Assessment recorded')};
return <Card title="Assessments" action={<button className="primary" onClick={()=>setO(true)}><I n="Plus"/> New assessment</button>}><Table rows={list} cols={[{k:'id',h:'ID'},{k:'talent',h:'Talent'},{k:'type',h:'Category'},{k:'assessor',h:'Assessor'},{k:'date',h:'Date'},{k:'score',h:'Score'},{k:'result',h:'Result',r:r=><Badge v={r.result}/>}]}/>
{open&&<Modal title="New assessment" onClose={()=>setO(false)}><form className="stack" onSubmit={save}><Field label="Talent"><select value={f.talent} onChange={e=>setF({...f,talent:e.target.value})}><option value="">Select approved talent</option>{ok.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></Field><Field label="Score (0-100)"><input type="number" value={f.score} onChange={e=>setF({...f,score:e.target.value})}/></Field><button className="primary">Save assessment</button></form></Modal>}</Card>}

export function Staff({toast}){const[list,setL]=useState(staff);const[open,setO]=useState(false);const[f,setF]=useState({name:'',email:'',role:'Staff'});
const inv=e=>{e.preventDefault();if(!f.name||!f.email)return toast('Enter a name and email');setL([...list,{id:'STF-'+(300+list.length),...f,status:'Invited',last:'Never'}]);setO(false);toast('Invitation sent (mock)')};
return <Card title="Staff" action={<button className="primary" onClick={()=>setO(true)}><I n="UserPlus"/> Invite staff</button>}><Table rows={list} cols={[{k:'name',h:'Name'},{k:'email',h:'Email'},{k:'role',h:'Role'},{k:'last',h:'Last active'},{k:'status',h:'Status',r:r=><Badge v={r.status}/>}]}/>
{open&&<Modal title="Invite staff" onClose={()=>setO(false)}><form className="stack" onSubmit={inv}><Field label="Full name"><input value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></Field><Field label="Email"><input value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></Field><Field label="Role"><select value={f.role} onChange={e=>setF({...f,role:e.target.value})}><option>Admin</option><option>Staff</option></select></Field><button className="primary">Send invitation</button></form></Modal>}</Card>}

export function Reports({talents,toast}){const st=['Approved','Pending','Rejected'].map(l=>({l,v:cnt(talents,t=>t.status===l)}));const sc=TYPES.map(t=>{const a=talents.filter(x=>x.type===t&&x.score);return{l:t.split(' ')[0],v:Math.round(a.reduce((s,x)=>s+x.score,0)/(a.length||1))}});
return <><div className="grid2"><Card title="Registrations by month"><Bars data={monthly}/></Card><Card title="Status breakdown"><Donut data={st}/></Card><Card title="Average assessment score"><Bars data={sc}/></Card><Card title="Export"><p className="muted">Download summaries for management meetings.</p><div className="actions">{['PDF','CSV','Excel'].map(x=><button key={x} className="ghost" onClick={()=>toast(x+' export is a placeholder')}><I n="Download"/> {x}</button>)}</div></Card></div></>}

export function Logs(){const[q,setQ]=useState('');const rows=logs.filter(l=>(l.user+l.action+l.target).toLowerCase().includes(q.toLowerCase()));
return <Card title="Activity logs"><div className="toolbar"><div className="search"><I n="Search"/><input placeholder="Filter by user, action or ID" value={q} onChange={e=>setQ(e.target.value)}/></div></div><Table rows={rows} cols={[{k:'time',h:'Time'},{k:'user',h:'User'},{k:'action',h:'Action'},{k:'target',h:'Record'}]}/></Card>}

export function Settings({toast}){const[o,setO]=useState({email:true,approve:true,twofa:false,logs:true});const tg=k=>setO({...o,[k]:!o[k]});
return <div className="grid2"><Card title="Organisation"><form className="stack" onSubmit={e=>{e.preventDefault();toast('Settings saved (mock)')}}><Field label="Organisation name"><input defaultValue="TSI"/></Field><Field label="Contact email"><input defaultValue="admin@tsi.example"/></Field><Field label="Time zone"><select><option>Africa/Kampala (EAT)</option></select></Field><button className="primary">Save changes</button></form></Card>
<Card title="Preferences">{[['email','Email notifications'],['approve','Notify me of new approvals'],['twofa','Require two-factor sign-in'],['logs','Keep activity logs for 12 months']].map(([k,l])=><label className="switch" key={k}><span>{l}</span><input type="checkbox" checked={o[k]} onChange={()=>tg(k)}/></label>)}</Card>
<Card title="Backend connection" cls="span2"><p className="muted">Supabase authentication is connected by environment variables. Talent, approval, assessment, staff and report data still use local preview data until the existing database schema is mapped.</p></Card></div>}
