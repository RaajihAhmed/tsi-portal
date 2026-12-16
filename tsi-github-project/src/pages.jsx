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
<div className="grid4"><Stat icon="Users" label="Total talents" value={talents.length} /><Stat icon="Clock" label="Pending approval" value={cnt(talents,t=>t.status==='Pending')} delta="Needs review"/><Stat icon="BadgeCheck" label="Approved" value={cnt(talents,t=>t.status==='Approved')}/><Stat icon="ClipboardCheck" label="Assessments" value={assessments.length}/></div>
<div className="grid2"><Card title="Registrations by month"><Bars data={monthly}/></Card><Card title="Talent by category"><Donut data={by}/></Card></div>
<div className="grid2"><Card title="Recent registrations" action={<a href="#/talents">View all</a>}><Table cols={[{k:'name',h:'Name'},{k:'type',h:'Category'},{k:'status',h:'Status',r:r=><Badge v={r.status}/>}]} rows={talents.slice(0,5)} onRow={r=>go('/talent/'+r.id)}/></Card>
<Card title="Latest activity"><ul className="feed">{logs.slice(0,6).map(l=><li key={l.id}><b>{l.user}</b> {l.action.toLowerCase()} <em>{l.target}</em><small>{l.time}</small></li>)}</ul></Card></div></>}

export function TalentList({talents,type}){const[q,setQ]=useState('');const[s,setS]=useState('All');
const rows=talents.filter(t=>(!type||t.type===type)&&(s==='All'||t.status===s)&&(t.name+t.id+t.city).toLowerCase().includes(q.toLowerCase()));
return <Card title={type?type+'s':'All talents'} action={<button className="primary" onClick={()=>go('/register/'+(type?slug[type]:'dancers'))}><I n="Plus"/> Register talent</button>}>
<div className="toolbar"><div className="search"><I n="Search"/><input placeholder="Search by name, ID or city" value={q} onChange={e=>setQ(e.target.value)}/></div><select value={s} onChange={e=>setS(e.target.value)}>{['All','Approved','Pending','Rejected'].map(x=><option key={x}>{x}</option>)}</select></div>
<Table rows={rows} onRow={r=>go('/talent/'+r.id)} cols={[{k:'id',h:'ID'},{k:'name',h:'Name'},...(type?[]:[{k:'type',h:'Category'}]),{k:'skill',h:'Specialty'},{k:'city',h:'City'},{k:'score',h:'Score'},{k:'status',h:'Status',r:r=><Badge v={r.status}/>}]}/></Card>}

export function Register({type,onAdd,toast}) {
  const [f,setF]=useState({
    name:'',stageName:'',dateOfBirth:'',gender:'',nationality:'',
    district:'',city:'',address:'',phone:'',email:'',skill:'',
    experience:'',portfolio:'',guardianName:'',guardianRelationship:'',
    guardianPhone:'',guardianEmail:'',guardianConsent:false,
    emergencyName:'',emergencyPhone:'',idType:'',idReference:'',notes:''
  });

  const [photo,setPhoto]=useState(null);
  const [er,setEr]=useState({});
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const today=new Date().toISOString().slice(0,10);

  const age=f.dateOfBirth ? (() => {
    const [y,m,d]=f.dateOfBirth.split('-').map(Number);
    const birth=new Date(y,m-1,d);
    const now=new Date();
    let a=now.getFullYear()-y;
    if (now.getMonth()<m-1 || (now.getMonth()===m-1 && now.getDate()<d)) a--;
    return a;
  })() : null;

  const minor=age!==null && age<18;
  const lab={
    Dancer:'Dance style',
    'Musical Artist':'Genre',
    Model:'Modelling category'
  }[type];

  const sub=async ev=>{
    ev.preventDefault();
    const x={};

    if(!f.name.trim()) x.name='Enter the legal full name.';
    if(!f.dateOfBirth) x.dateOfBirth='Date of birth is required.';
    else if(age<10) x.dateOfBirth='Talent must be at least 10 years old.';
    if(!f.phone.trim()) x.phone='Enter a phone number.';
    if(f.email && !/\S+@\S+\.\S+/.test(f.email)) x.email='Enter a valid email.';
    if(minor && !f.guardianName.trim()) x.guardianName='Guardian name is required.';
    if(minor && !f.guardianPhone.trim()) x.guardianPhone='Guardian phone is required.';
    if(minor && !f.guardianConsent) x.guardianConsent='Guardian consent is required.';
    if(photo && !['image/jpeg','image/png','image/webp'].includes(photo.type)) x.photo='Use JPG, PNG or WebP.';
    if(photo && photo.size>5*1024*1024) x.photo='Photo must be 5 MB or smaller.';

    setEr(x);
    if(Object.keys(x).length) return;

    const result=await onAdd({
      ...f,
      age,
      photo,
      type,
      experience:Number(f.experience)||0
    });

    if(result===false) return;
    
    go('/'+slug[type]);
  };

  return (
    <Card title={'Official registration — '+type}>
      <form className="form" onSubmit={sub} key={type}>

        <h3 className="span2">Talent identity</h3>

        <Field label="Legal full name" error={er.name}>
          <input required value={f.name} onChange={set('name')}/>
        </Field>

        <Field label="Stage / professional name">
          <input value={f.stageName} onChange={set('stageName')}/>
        </Field>

        <Field label="Date of birth" error={er.dateOfBirth}>
          <input type="date" max={today} value={f.dateOfBirth} onChange={set('dateOfBirth')}/>
        </Field>

        <Field label="Calculated age">
          <input readOnly value={age===null?'Enter date of birth':age+' years'}/>
        </Field>

        <Field label="Gender">
          <select value={f.gender} onChange={set('gender')}>
            <option value="">Select</option>
            <option>Female</option>
            <option>Male</option>
            <option>Prefer not to say</option>
          </select>
        </Field>

        <Field label="Talent photo (JPG, PNG or WebP, max 5 MB)" error={er.photo}>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)}/>
        </Field>

        <h3 className="span2">Contact and professional details</h3>

        <Field label="Talent phone" error={er.phone}>
          <input value={f.phone} onChange={set('phone')}/>
        </Field>

        <Field label="Talent email" error={er.email}>
          <input type="email" value={f.email} onChange={set('email')}/>
        </Field>

        <Field label="Nationality">
          <input value={f.nationality} onChange={set('nationality')}/>
        </Field>

        <Field label="District">
          <input value={f.district} onChange={set('district')}/>
        </Field>

        <Field label="City / Town">
          <input value={f.city} onChange={set('city')}/>
        </Field>

        <Field label="Physical address">
          <input value={f.address} onChange={set('address')}/>
        </Field>

        <Field label={lab}>
          <input value={f.skill} onChange={set('skill')}/>
        </Field>

        <Field label="Years of experience">
          <input type="number" min="0" value={f.experience} onChange={set('experience')}/>
        </Field>

        <Field label="Portfolio or media link">
          <input type="url" placeholder="https://" value={f.portfolio} onChange={set('portfolio')}/>
        </Field>

        <h3 className="span2">Parent / guardian details</h3>

        <Field label="Guardian full name" error={er.guardianName}>
          <input value={f.guardianName} onChange={set('guardianName')}/>
        </Field>

        <Field label="Relationship to talent">
          <input value={f.guardianRelationship} onChange={set('guardianRelationship')}/>
        </Field>

        <Field label="Guardian phone" error={er.guardianPhone}>
          <input value={f.guardianPhone} onChange={set('guardianPhone')}/>
        </Field>

        <Field label="Guardian email">
          <input type="email" value={f.guardianEmail} onChange={set('guardianEmail')}/>
        </Field>

        <label className="field span2">
          <span>
            <input type="checkbox" checked={f.guardianConsent} onChange={e=>setF({...f,guardianConsent:e.target.checked})}/>
            {' '}Parent / guardian consent has been obtained.
          </span>
          {er.guardianConsent && <small className="error">{er.guardianConsent}</small>}
        </label>

        {minor && <p className="muted span2">This talent is under 18. Guardian name, phone and consent are required.</p>}

        <h3 className="span2">Emergency and identification details</h3>

        <Field label="Emergency contact name">
          <input value={f.emergencyName} onChange={set('emergencyName')}/>
        </Field>

        <Field label="Emergency contact phone">
          <input value={f.emergencyPhone} onChange={set('emergencyPhone')}/>
        </Field>

        <Field label="Identification document type">
          <select value={f.idType} onChange={set('idType')}>
            <option value="">Select / not provided</option>
            <option>National ID</option>
            <option>Passport</option>
            <option>Birth certificate</option>
            <option>Other</option>
          </select>
        </Field>

        <Field label="Identification reference">
          <input value={f.idReference} onChange={set('idReference')}/>
        </Field>

        <Field label="Additional notes">
          <textarea rows="3" value={f.notes} onChange={set('notes')}/>
        </Field>

        <div className="actions span2">
          <button type="button" className="ghost" onClick={()=>history.back()}>Cancel</button>
          <button className="primary">Submit official registration</button>
        </div>
      </form>
    </Card>
  );
}



export function Profile({id,talents,setStatus,role,onUpdate}) {
  const t = talents.find(x => x.id === id);
  const [editing,setEditing] = useState(false);
  const [form,setForm] = useState({});
  const [photo,setPhoto] = useState(null);
  const [saving,setSaving] = useState(false);

  if (!t) {
    return (
      <Card title="Talent not found">
        <a href="#/talents">Back to talents</a>
      </Card>
    );
  }

  const canManage = role === 'Admin' || role === 'Super Admin';
  const canApprove = role !== 'Staff';
  const as = assessments.filter(a => a.talent === t.name);

  const startEdit = () => {
    setForm({
      fullName:t.name || '',
      stageName:t.stageName || '',
      dateOfBirth:t.dateOfBirth || '',
      gender:t.gender || '',
      nationality:t.nationality || '',
      district:t.district || '',
      city:t.city || '',
      address:t.address || '',
      phone:t.phone || '',
      email:t.email || '',
      skill:t.skill || '',
      experience:String(t.experience ?? 0),
      portfolio:t.portfolio || '',
      notes:t.notes || '',
      guardianName:t.guardianName || '',
      guardianRelationship:t.guardianRelationship || '',
      guardianPhone:t.guardianPhone || '',
      guardianEmail:t.guardianEmail || '',
      guardianConsent:Boolean(t.guardianConsent),
      emergencyName:t.emergencyName || '',
      emergencyPhone:t.emergencyPhone || '',
      idType:t.idType || '',
      idReference:t.idReference || ''
    });
    setPhoto(null);
    setEditing(true);
  };

  const change = key => event => setForm(current => ({
    ...current,
    [key]:event.target.type === 'checkbox' ? event.target.checked : event.target.value
  }));

  const submitEdit = async event => {
    event.preventDefault();
    if (!form.fullName.trim()) return alert('Enter the talent’s legal full name.');
    if (!form.dateOfBirth) return alert('Enter the talent’s date of birth.');
    if (photo && !['image/jpeg','image/png','image/webp'].includes(photo.type)) {
      return alert('Use a JPG, PNG or WebP photo.');
    }
    if (photo && photo.size > 5 * 1024 * 1024) {
      return alert('Photo must be 5 MB or smaller.');
    }

    setSaving(true);
    const saved = await onUpdate(t.id,form,photo);
    setSaving(false);
    if (saved) setEditing(false);
  };

  return (
    <>
      <div className="grid2">
        <Card
          title={t.name}
          cls="prof"
          action={canManage ? <button className="ghost" onClick={startEdit}><I n="Pencil"/> Edit</button> : null}
        >
          {t.photoUrl ? (
            <img src={t.photoUrl} alt={t.name} className="avatar" />
          ) : (
            <div className="avatar">
              {t.name.split(' ').map(w => w[0]).join('')}
            </div>
          )}

          <p className="muted">{t.type} · {t.id}</p>
          <Badge v={t.status} />

          {canApprove && t.status === 'Pending' && (
            <div className="actions">
              <button
                className="ghost danger"
                onClick={() => setStatus(t.id,'Rejected')}
              >
                Reject
              </button>
              <button
                className="primary"
                onClick={() => setStatus(t.id,'Approved')}
              >
                Approve
              </button>
            </div>
          )}
        </Card>

        <Card title="Details">
          <dl>
            {[
              ['Specialty',t.skill],
              ['Age',t.age],
              ['City',t.city],
              ['Phone',t.phone],
              ['Email',t.email],
              ['Experience',t.experience+' years'],
              ['Registered',t.joined],
              ['Latest score',t.score || 'Not assessed']
            ].map(([k,v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title="Assessment history" cls="span2">
          <Table
            rows={as}
            cols={[
              {k:'id',h:'ID'},
              {k:'date',h:'Date'},
              {k:'assessor',h:'Assessor'},
              {k:'score',h:'Score'},
              {k:'result',h:'Result',r:r => <Badge v={r.result}/>}
            ]}
          />
        </Card>
      </div>

      {editing && (
        <Modal title={'Edit talent — '+t.name} onClose={()=>!saving && setEditing(false)} wide>
          <form className="form edit-form" onSubmit={submitEdit}>
            <h3 className="span2">Talent identity</h3>
            <Field label="Legal full name">
              <input required value={form.fullName} onChange={change('fullName')}/>
            </Field>
            <Field label="Stage / professional name">
              <input value={form.stageName} onChange={change('stageName')}/>
            </Field>
            <Field label="Date of birth">
              <input type="date" value={form.dateOfBirth} onChange={change('dateOfBirth')}/>
            </Field>
            <Field label="Gender">
              <select value={form.gender} onChange={change('gender')}>
                <option value="">Select</option><option>Female</option><option>Male</option><option>Prefer not to say</option>
              </select>
            </Field>
            <Field label="Nationality">
              <input value={form.nationality} onChange={change('nationality')}/>
            </Field>
            <Field label="District">
              <input value={form.district} onChange={change('district')}/>
            </Field>
            <Field label="City / town">
              <input value={form.city} onChange={change('city')}/>
            </Field>
            <Field label="Physical address">
              <input value={form.address} onChange={change('address')}/>
            </Field>

            <h3 className="span2">Contact and professional details</h3>
            <Field label="Phone">
              <input value={form.phone} onChange={change('phone')}/>
            </Field>
            <Field label="Email">
              <input type="email" value={form.email} onChange={change('email')}/>
            </Field>
            <Field label="Specialty / skill">
              <input value={form.skill} onChange={change('skill')}/>
            </Field>
            <Field label="Years of experience">
              <input type="number" min="0" value={form.experience} onChange={change('experience')}/>
            </Field>
            <Field label="Portfolio link">
              <input type="url" value={form.portfolio} onChange={change('portfolio')}/>
            </Field>
            <Field label="Replace talent photo (JPG, PNG or WebP, max 5 MB)">
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0] || null)}/>
            </Field>
            <Field label="Additional notes">
              <textarea rows="3" value={form.notes} onChange={change('notes')}/>
            </Field>

            <h3 className="span2">Parent / guardian details</h3>
            <Field label="Guardian full name">
              <input value={form.guardianName} onChange={change('guardianName')}/>
            </Field>
            <Field label="Relationship">
              <input value={form.guardianRelationship} onChange={change('guardianRelationship')}/>
            </Field>
            <Field label="Guardian phone">
              <input value={form.guardianPhone} onChange={change('guardianPhone')}/>
            </Field>
            <Field label="Guardian email">
              <input type="email" value={form.guardianEmail} onChange={change('guardianEmail')}/>
            </Field>
            <label className="field span2">
              <span><input type="checkbox" checked={form.guardianConsent} onChange={change('guardianConsent')}/> Parent / guardian consent obtained</span>
            </label>

            <h3 className="span2">Emergency and identification details</h3>
            <Field label="Emergency contact name">
              <input value={form.emergencyName} onChange={change('emergencyName')}/>
            </Field>
            <Field label="Emergency contact phone">
              <input value={form.emergencyPhone} onChange={change('emergencyPhone')}/>
            </Field>
            <Field label="Identification document type">
              <select value={form.idType} onChange={change('idType')}>
                <option value="">Select / not provided</option><option>National ID</option><option>Passport</option><option>Birth certificate</option><option>Other</option>
              </select>
            </Field>
            <Field label="Identification reference">
              <input value={form.idReference} onChange={change('idReference')}/>
            </Field>
            <div className="actions span2">
              <button type="button" className="ghost" disabled={saving} onClick={()=>setEditing(false)}>Cancel</button>
              <button className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}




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
return <div className="grid2"><Card title="Organisation"><form className="stack" onSubmit={e=>{e.preventDefault();toast('Settings are not connected to the database yet.')}}><Field label="Organisation name"><input defaultValue="TSI"/></Field><Field label="Contact email"><input defaultValue=""/></Field><Field label="Time zone"><select><option>Africa/Kampala (EAT)</option></select></Field><button className="primary">Save changes</button></form></Card>
<Card title="Preferences">{[['email','Email notifications'],['approve','Notify me of new approvals'],['twofa','Require two-factor sign-in'],['logs','Keep activity logs for 12 months']].map(([k,l])=><label className="switch" key={k}><span>{l}</span><input type="checkbox" checked={o[k]} onChange={()=>tg(k)}/></label>)}</Card>
<Card title="Backend connection" cls="span2"><p className="muted">Talent registrations, profiles and approval status are connected to Supabase. Assessments, staff management, activity logs and organisation settings are not connected yet.</p></Card></div>}
