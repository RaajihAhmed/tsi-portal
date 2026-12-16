import {Component,useState} from 'react';
import * as L from 'lucide-react';
export const I=({n,s=18})=>{const C=L[n]||L.Circle;return <C size={s}/>};
export const Card=({title,action,children,cls=''})=><section className={'card '+cls}>{(title||action)&&<header><h3>{title}</h3>{action}</header>}{children}</section>;
export const Stat=({icon,label,value,delta})=><div className="card stat"><span className="ic"><I n={icon}/></span><div><p>{label}</p><b>{value}</b>{delta&&<small>{delta}</small>}</div></div>;
export const Badge=({v})=>{const label=String(v??'Unknown');return <span className={'badge '+label.toLowerCase().replace(/[^a-z0-9]+/g,'')}>{label}</span>;};
export class PageErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('TSI Portal page render error:', error, info); }
  render() {
    if (this.state.error) {
      return <section className="card" role="alert">
        <h2>This section could not be displayed</h2>
        <p className="muted">The rest of TSI Portal is protected. Return to the dashboard or open another section.</p>
        <details><summary>Technical details</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{String(this.state.error?.message||this.state.error)}</pre></details>
        <div className="actions">
          <button className="ghost" onClick={()=>{this.setState({error:null});window.location.hash='/dashboard';}}>Return to dashboard</button>
          <button className="primary" onClick={()=>window.location.reload()}>Reload portal</button>
        </div>
      </section>;
    }
    return this.props.children;
  }
}
export const Modal=({title,onClose,children,wide=false})=><div className="overlay" onClick={onClose}><div className={"modal"+(wide?" wide":"")} onClick={e=>e.stopPropagation()}><header><h3>{title}</h3><button className="ghost" aria-label="Close" onClick={onClose}><I n="X"/></button></header>{children}</div></div>;
export const Field=({label,error,children})=><label className="field"><span>{label}</span>{children}{error&&<em>{error}</em>}</label>;
export function Table({cols,rows,onRow}){const[p,setP]=useState(0);const n=8,pages=Math.max(1,Math.ceil(rows.length/n)),c=Math.min(p,pages-1),v=rows.slice(c*n,c*n+n);
return <div><div className="tw"><table><thead><tr>{cols.map(x=><th key={x.k}>{x.h}</th>)}</tr></thead><tbody>{v.map((r,i)=><tr key={r.id||r.dbId||i} className={onRow?'click':''} tabIndex={onRow?0:undefined} aria-label={onRow?'Open record':undefined} onClick={()=>onRow&&onRow(r)} onKeyDown={event=>{if(!onRow||event.target.closest('button,a,input,select,textarea'))return;if(event.key==='Enter'||event.key===' '){event.preventDefault();onRow(r);}}}>{cols.map(x=><td key={x.k}>{x.r?x.r(r):r[x.k]}</td>)}</tr>)}{!v.length&&<tr><td colSpan={cols.length} className="empty">Nothing matches. Clear the filters to see all records.</td></tr>}</tbody></table></div>
<div className="pager"><span>{rows.length} records</span><div><button className="ghost" disabled={c===0} onClick={()=>setP(c-1)}>Previous</button><span> {c+1} of {pages} </span><button className="ghost" disabled={c>=pages-1} onClick={()=>setP(c+1)}>Next</button></div></div></div>}
export const Bars=({data=[]})=>{const m=Math.max(0,...data.map(d=>Number(d.v)||0));return <div className="bars">{data.map(d=><div key={d.l}><b>{d.v}</b><i style={{height:(m>0?(Number(d.v)||0)/m*100:0)+'%'}}/><span>{d.l}</span></div>)}</div>};
export const Donut=({data=[]})=>{const t=data.reduce((a,d)=>a+(Number(d.v)||0),0),cs=['#0f1f3d','#2f6fed','#9db8f5','#cbd5e1'];let a=0;const g=t>0?data.map((d,i)=>{const s=a;a+=(Number(d.v)||0)/t*100;return (cs[i%cs.length])+' '+s+'% '+a+'%'}).join(','):'#e2e8f0 0% 100%';
return <div className="donut"><div style={{background:'conic-gradient('+g+')'}}/><ul>{data.map((d,i)=><li key={d.l}><i style={{background:cs[i%cs.length]}}/>{d.l}<b>{d.v}</b></li>)}</ul></div>};
