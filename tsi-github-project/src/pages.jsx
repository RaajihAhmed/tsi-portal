import {useState,useEffect} from 'react';
import {Card,Stat,Badge,Modal,Field,Table,Bars,Donut,I} from './ui.jsx';
import {TYPES} from './mock.js';
const go=h=>{location.hash=h};
const slug={Dancer:'dancers','Musical Artist':'artists',Model:'models'};
const cnt=(a,f)=>a.filter(f).length;

function monthlyRegistrations(talents) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
    return { l: date.toLocaleDateString(undefined, { month: 'short' }), v: talents.filter(t => (t.joined || '').slice(0, 7) === key).length };
  });
}

export function Dashboard({talents,assessments=[],logs=[]}) {
  const by=TYPES.map(t=>({l:t,v:cnt(talents,x=>x.type===t)}));
  const monthData=monthlyRegistrations(talents);
  const passRate=assessments.length ? Math.round(assessments.filter(a=>a.result==='Passed').length/assessments.length*100) : 0;
  return <>
    <div className="grid4">
      <Stat icon="Users" label="Total talents" value={talents.length}/>
      <Stat icon="Clock" label="Pending approval" value={cnt(talents,t=>t.status==='Pending')} delta="Needs review"/>
      <Stat icon="BadgeCheck" label="Approved" value={cnt(talents,t=>t.status==='Approved')}/>
      <Stat icon="ClipboardCheck" label="Assessments" value={assessments.length}/>
    </div>
    <div className="grid2">
      <Card title="Registrations — last six months"><Bars data={monthData}/></Card>
      <Card title="Talent portfolio"><Donut data={by}/></Card>
    </div>
    <div className="grid2">
      <Card title="Recent registrations" action={<a href="#/talents">View all</a>}>
        <Table cols={[{k:'name',h:'Name'},{k:'type',h:'Category'},{k:'status',h:'Status',r:r=><Badge v={r.status}/>}]} rows={talents.slice(0,5)} onRow={r=>go('/talent/'+r.id)}/>
      </Card>
      <Card title="Recent activity">
        {logs.length ? <ul className="feed">{logs.slice(0,6).map(l=><li key={l.id}><b>{l.user}</b> {String(l.action).toLowerCase()} <em>{l.target}</em><small>{l.time}</small></li>)}</ul> : <p className="muted">No recorded activity yet. Actions will appear here as the team uses the portal.</p>}
      </Card>
    </div>
    <div className="grid2">
      <Card title="Assessment performance"><div className="stat"><div><p>Pass rate</p><b>{passRate}%</b><small>{assessments.length} recorded assessments</small></div></div></Card>
      <Card title="Operational snapshot"><dl><div><dt>Approved talent</dt><dd>{cnt(talents,t=>t.status==='Approved')}</dd></div><div><dt>Rejected registrations</dt><dd>{cnt(talents,t=>t.status==='Rejected')}</dd></div><div><dt>Unassessed approved talent</dt><dd>{talents.filter(t=>t.status==='Approved'&&!assessments.some(a=>a.talentId===t.dbId)).length}</dd></div><div><dt>Last refreshed</dt><dd>{new Date().toLocaleString()}</dd></div></dl></Card>
    </div>
  </>;
}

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
  const nowDate=new Date();
  const today=nowDate.getFullYear()+'-'+String(nowDate.getMonth()+1).padStart(2,'0')+'-'+String(nowDate.getDate()).padStart(2,'0');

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

    let result;
    try {
      result=await onAdd({
        ...f,
        age,
        photo,
        type,
        experience:Number(f.experience)||0
      });
    } catch (error) {
      toast('Registration failed: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
      return;
    }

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



export function Profile({id,talents,setStatus,role,onUpdate,assessmentRecords=[]}) {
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
  const as = assessmentRecords.filter(a => a.talentId === t.dbId);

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
    const [birthYear,birthMonth,birthDay] = form.dateOfBirth.split('-').map(Number);
    const birthDate = new Date(birthYear,birthMonth-1,birthDay);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (!Number.isFinite(birthDate.getTime()) || birthDate > today) return alert('Date of birth cannot be in the future.');
    let editedAge = today.getFullYear() - birthYear;
    if (today.getMonth() + 1 < birthMonth || (today.getMonth() + 1 === birthMonth && today.getDate() < birthDay)) editedAge--;
    if (editedAge < 10) return alert('Talent must be at least 10 years old.');
    if (editedAge < 18 && (!form.guardianName.trim() || !form.guardianPhone.trim() || !form.guardianConsent)) {
      return alert('For a talent under 18, guardian name, phone and consent are required.');
    }
    if (photo && !['image/jpeg','image/png','image/webp'].includes(photo.type)) {
      return alert('Use a JPG, PNG or WebP photo.');
    }
    if (photo && photo.size > 5 * 1024 * 1024) {
      return alert('Photo must be 5 MB or smaller.');
    }

    setSaving(true);
    try {
      const saved = await onUpdate(t.id,form,photo);
      if (saved) setEditing(false);
    } catch (error) {
      alert('Could not save talent changes: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSaving(false);
    }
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




export function Approvals({talents,setStatus,role,history=[]}) {
  const rows=talents.filter(t=>t.status==='Pending');
  const [decision,setDecision]=useState(null);
  const [notes,setNotes]=useState('');
  const [saving,setSaving]=useState(false);
  const confirmDecision=async()=>{
    if(!decision)return;
    setSaving(true);
    try {
      const ok=await setStatus(decision.id,decision.status,notes);
      if(ok){setDecision(null);setNotes('');}
    } catch (error) {
      alert('Decision could not be saved: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSaving(false);
    }
  };
  return <>
    <Card title={'Approval queue ('+rows.length+')'}>
      {role==='Staff'&&<p className="muted">Staff can view the queue. Admins make the decision.</p>}
      <Table rows={rows} onRow={r=>go('/talent/'+r.id)} cols={[
        {k:'name',h:'Name'},
        {k:'type',h:'Category'},
        {k:'joined',h:'Submitted'},
        {k:'a',h:'Decision',r:r=>role==='Staff'?'-':<span className="actions" onClick={e=>e.stopPropagation()}>
          <button className="ghost danger" onClick={()=>{setDecision({id:r.id,status:'Rejected',name:r.name});setNotes('');}}>Reject</button>
          <button className="primary" onClick={()=>{setDecision({id:r.id,status:'Approved',name:r.name});setNotes('');}}>Approve</button>
        </span>}
      ]}/>
    </Card>
    {role!=='Staff'&&<Card title={'Decision history · '+history.length}>
      <p className="muted">A permanent record of approval and rejection decisions, including the responsible account and timestamp.</p>
      <Table rows={history} cols={[
        {k:'date',h:'Decision date',r:r=>new Date(r.date).toLocaleString()},
        {k:'talent',h:'Talent'},
        {k:'talentCode',h:'Talent ID'},
        {k:'decision',h:'Decision',r:r=><Badge v={r.decision}/>},
        {k:'notes',h:'Notes',r:r=>r.notes||'—'},
        {k:'decidedBy',h:'Decided by',r:r=>String(r.decidedBy||'').slice(0,8)+'…'}
      ]}/>
      {!history.length&&<p className="muted">No approval decisions have been recorded yet.</p>}
    </Card>}
    {decision&&<Modal title={decision.status+' talent'} onClose={()=>!saving&&setDecision(null)}>
      <div className="stack">
        <p>Confirm {decision.status.toLowerCase()} for <b>{decision.name}</b>.</p>
        <Field label="Reviewer notes (optional)">
          <textarea rows="4" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Add a reason or feedback for the decision."/>
        </Field>
        <div className="actions">
          <button className="ghost" disabled={saving} onClick={()=>setDecision(null)}>Cancel</button>
          <button className="primary" disabled={saving} onClick={confirmDecision}>{saving?'Saving…':'Confirm decision'}</button>
        </div>
      </div>
    </Modal>}
  </>;
}

export function Assessments({talents,assessments=[],onAdd,toast}) {
  const [open,setOpen]=useState(false);
  const [saving,setSaving]=useState(false);
  const [f,setF]=useState({talent:'',type:'General',score:'',notes:''});
  const approved=talents.filter(t=>t.status==='Approved');
  const save=async e=>{
    e.preventDefault();
    const score=Number(f.score);
    if(!f.talent || !Number.isFinite(score) || score<0 || score>100) return toast('Choose a talent and enter a score from 0 to 100.');
    setSaving(true);
    try {
      const ok=await onAdd({talentId:f.talent,type:f.type,score,notes:f.notes});
      if(ok){setOpen(false);setF({talent:'',type:'General',score:'',notes:''});}
    } catch (error) {
      toast('Assessment could not be saved: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSaving(false);
    }
  };
  return <Card title={'Assessments · '+assessments.length} action={<button className="primary" onClick={()=>setOpen(true)}><I n="Plus"/> New assessment</button>}>
    <p className="muted">Assessments are saved to the organisation database and attributed to the signed-in assessor.</p>
    <Table rows={assessments} cols={[{k:'date',h:'Date',r:r=>new Date(r.date).toLocaleDateString()},{k:'talent',h:'Talent'},{k:'type',h:'Assessment'},{k:'assessor',h:'Assessor'},{k:'score',h:'Score'},{k:'result',h:'Result',r:r=><Badge v={r.result}/>} ]}/>
    {open&&<Modal title="Record assessment" onClose={()=>!saving&&setOpen(false)}><form className="stack" onSubmit={save}>
      <Field label="Approved talent"><select required value={f.talent} onChange={e=>setF({...f,talent:e.target.value})}><option value="">Select talent</option>{approved.map(t=><option key={t.dbId} value={t.dbId}>{t.name}</option>)}</select></Field>
      <Field label="Assessment type"><select value={f.type} onChange={e=>setF({...f,type:e.target.value})}><option>General</option><option>Technical skill</option><option>Performance</option><option>Professionalism</option><option>Portfolio review</option><option>Audition</option></select></Field>
      <Field label="Score (0–100)"><input type="number" min="0" max="100" required value={f.score} onChange={e=>setF({...f,score:e.target.value})}/></Field>
      <Field label="Assessor notes"><textarea rows="4" value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></Field>
      <button className="primary" disabled={saving}>{saving?'Saving…':'Save assessment'}</button>
    </form></Modal>}
  </Card>;
}

export function Staff({profiles=[],currentUser,onInvite,onRoleChange,onStatusChange,role}) {
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({fullName:'',email:'',role:'Staff'});
  const [saving,setSaving]=useState(false);
  const [savingRole,setSavingRole]=useState('');
  const [savingStatus,setSavingStatus]=useState('');
  const canManage=role==='Super Admin';
  // The staff endpoint may return either a direct array or a wrapped response.
  // Never let an unexpected response shape crash the entire Staff section.
  const staffRows = Array.isArray(profiles)
    ? profiles
    : Array.isArray(profiles?.profiles)
      ? profiles.profiles
      : Array.isArray(profiles?.data)
        ? profiles.data
        : [];
  const active=staffRows.filter(p=>p?.is_active).length;
  const admins=staffRows.filter(p=>['Admin','Super Admin'].includes(p?.role)).length;
  const submit=async e=>{
    e.preventDefault();setSaving(true);
    try {
      const ok=await onInvite(form);
      if(ok){setOpen(false);setForm({fullName:'',email:'',role:'Staff'});}
    } catch (error) {
      alert('Staff invitation failed: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSaving(false);
    }
  };
  const changeRole=async (id,nextRole)=>{
    setSavingRole(id);
    try {
      await onRoleChange(id,nextRole);
    } catch (error) {
      alert('Role update failed: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSavingRole('');
    }
  };
  const changeStatus=async profile=>{
    setSavingStatus(profile.id);
    try {
      await onStatusChange(profile.id,!profile.is_active);
    } catch (error) {
      alert('Staff access update failed: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSavingStatus('');
    }
  };
  return <>
    <div className="grid4"><Stat icon="Users" label="Staff accounts" value={staffRows.length}/><Stat icon="ShieldCheck" label="Active accounts" value={active}/><Stat icon="UserCog" label="Administrators" value={admins}/><Stat icon="UserCheck" label="Your access" value={role}/></div>
    <Card title="Authorised staff directory" action={canManage?<button className="primary" onClick={()=>setOpen(true)}><I n="UserPlus"/> Invite staff</button>:null}>
      <p className="muted">Staff access is provisioned through a secure server-side function. Role changes update both Supabase Auth app metadata and the staff profile; service credentials never enter the browser.</p>
      <Table rows={staffRows} cols={[
        {k:'full_name',h:'Staff member',r:r=>r.full_name||'Name not set'},
        {k:'email',h:'Work email',r:r=>r.email||'Not available'},
        {k:'role',h:'Access role',r:r=>canManage&&r.id!==currentUser?.id&&r.role!=='Super Admin'?<select disabled={savingRole===r.id} value={r.role} onClick={e=>e.stopPropagation()} onChange={e=>changeRole(r.id,e.target.value)}><option>Staff</option><option>Admin</option></select>:<Badge v={r.role}/>},
        {k:'is_active',h:'Account status',r:r=><Badge v={r.is_active?'Active':'Suspended'}/>},
        {k:'created_at',h:'Added',r:r=>new Date(r.created_at).toLocaleDateString()},
        {k:'id',h:'Account reference',r:r=>r.id.slice(0,8)+'…'},
        {k:'access',h:'Access control',r:r=>canManage&&r.id!==currentUser?.id&&r.role!=='Super Admin'?<button className={r.is_active?'ghost danger':'ghost'} disabled={savingStatus===r.id} onClick={e=>{e.stopPropagation();changeStatus(r);}}>{savingStatus===r.id?'Saving…':r.is_active?'Suspend':'Reactivate'}</button>:'Protected'}
      ]}/>
      {!staffRows.length&&<p className="muted">No staff profiles are visible to this account.</p>}
    </Card>
    {open&&<Modal title="Invite a staff member" onClose={()=>!saving&&setOpen(false)}><form className="stack" onSubmit={submit}>
      <Field label="Full name"><input required value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})}/></Field>
      <Field label="Work email"><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></Field>
      <Field label="Access role"><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option>Staff</option><option>Admin</option></select></Field>
      <p className="muted">New users receive an invitation email. If this email already has a TSI account, that account will be added to the staff directory and can sign in normally. Super Admin access cannot be granted from this form.</p>
      <button className="primary" disabled={saving}>{saving?'Sending invitation…':'Send secure invitation'}</button>
    </form></Modal>}
  </>;
}

function downloadCsv(filename, rows) {
  const quote=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
  const csv=rows.map(row=>row.map(quote).join(',')).join('\r\n');
  const blob=new Blob(['\\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function Reports({talents,assessments=[],toast}) {
  const statuses=['Approved','Pending','Rejected'].map(l=>({l,v:cnt(talents,t=>t.status===l)}));
  const categories=TYPES.map(t=>({l:t,v:cnt(talents,x=>x.type===t)}));
  const scoreData=TYPES.map(t=>{const a=assessments.filter(x=>talents.some(v=>v.dbId===x.talentId&&v.type===t));return {l:t.split(' ')[0],v:a.length?Math.round(a.reduce((sum,x)=>sum+x.score,0)/a.length):0};});
  const exportTalents=()=>downloadCsv('tsi-talent-register.csv',[['Talent ID','Full name','Category','Specialty','City','Status','Registered'],...talents.map(t=>[t.id,t.name,t.type,t.skill,t.city,t.status,t.joined])]);
  const exportAssessments=()=>downloadCsv('tsi-assessments.csv',[['Talent','Assessment','Score','Result','Assessed at'],...assessments.map(a=>[a.talent,a.type,a.score,a.result,a.date])]);
  return <>
    <div className="grid4"><Stat icon="Users" label="Talent records" value={talents.length}/><Stat icon="BadgeCheck" label="Approved" value={cnt(talents,t=>t.status==='Approved')}/><Stat icon="ClipboardCheck" label="Assessments" value={assessments.length}/><Stat icon="TrendingUp" label="Average score" value={assessments.length?Math.round(assessments.reduce((sum,a)=>sum+a.score,0)/assessments.length):'—'}/></div>
    <div className="grid2"><Card title="Talent status"><Donut data={statuses}/></Card><Card title="Talent categories"><Donut data={categories}/></Card><Card title="Average score by category"><Bars data={scoreData}/></Card><Card title="Management exports"><p className="muted">Export live database records for operational reviews and management reporting.</p><div className="actions"><button className="ghost" onClick={exportTalents}><I n="Download"/> Talent CSV</button><button className="ghost" onClick={exportAssessments}><I n="Download"/> Assessment CSV</button><button className="ghost" onClick={()=>window.print()}><I n="Printer"/> Print / PDF</button></div></Card></div>
  </>;
}

export function Logs({logs=[]}) {
  const[q,setQ]=useState('');
  const rows=logs.filter(l=>(l.user+l.action+l.target).toLowerCase().includes(q.toLowerCase()));
  return <Card title={'Audit trail · '+logs.length+' recent events'}>
    <p className="muted">Events are written to the audit table when supported actions are completed. This view is restricted to administrators by database policy.</p>
    <div className="toolbar"><div className="search"><I n="Search"/><input placeholder="Filter by user, action or record" value={q} onChange={e=>setQ(e.target.value)}/></div></div>
    <Table rows={rows} cols={[{k:'time',h:'Time'},{k:'user',h:'Actor'},{k:'action',h:'Action'},{k:'target',h:'Record'},{k:'details',h:'Details',r:r=>JSON.stringify(r.details||{})}]}/>
    {!logs.length&&<p className="muted">No audit events are visible yet.</p>}
  </Card>;
}

export function Settings({settings,onSave,role}) {
  const [form,setForm]=useState({organization_name:'TSI',contact_email:'',time_zone:'Africa/Kampala'});
  const [saving,setSaving]=useState(false);
  useEffect(()=>{if(settings)setForm({organization_name:settings.organization_name||'TSI',contact_email:settings.contact_email||'',time_zone:settings.time_zone||'Africa/Kampala'});},[settings]);
  const editable=role==='Super Admin';
  const save=async e=>{
    e.preventDefault();setSaving(true);
    try {
      await onSave(form);
    } catch (error) {
      alert('Organisation settings could not be saved: ' + (error instanceof Error ? error.message : 'Unexpected error.'));
    } finally {
      setSaving(false);
    }
  };
  return <div className="grid2">
    <Card title="Organisation profile"><form className="stack" onSubmit={save}>
      <Field label="Organisation name"><input required disabled={!editable} value={form.organization_name} onChange={e=>setForm({...form,organization_name:e.target.value})}/></Field>
      <Field label="Contact email"><input type="email" disabled={!editable} value={form.contact_email} onChange={e=>setForm({...form,contact_email:e.target.value})}/></Field>
      <Field label="Time zone"><select disabled={!editable} value={form.time_zone} onChange={e=>setForm({...form,time_zone:e.target.value})}><option value="Africa/Kampala">Africa/Kampala (EAT)</option><option value="UTC">UTC</option><option value="Europe/London">Europe/London</option></select></Field>
      {editable?<button className="primary" disabled={saving}>{saving?'Saving…':'Save organisation settings'}</button>:<p className="muted">Only Super Admin can change organisation settings.</p>}
    </form></Card>
    <Card title="Security and governance"><ul className="feed"><li><b>Authentication</b><small>Supabase Auth password sign-in and persistent sessions.</small></li><li><b>Database access</b><small>Row Level Security is enabled on the application tables.</small></li><li><b>Role enforcement</b><small>Database policies use trusted app metadata claims.</small></li><li><b>Audit history</b><small>Administrative audit records are stored separately from talent data.</small></li></ul></Card>
    <Card title="Platform configuration" cls="span2"><dl><div><dt>Organisation</dt><dd>{settings?.organization_name||'Loading…'}</dd></div><div><dt>Time zone</dt><dd>{settings?.time_zone||'Africa/Kampala'}</dd></div><div><dt>Last updated</dt><dd>{settings?.updated_at?new Date(settings.updated_at).toLocaleString():'Not available'}</dd></div></dl></Card>
  </div>;
}
