import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {
  LayoutDashboard, ClipboardList, House, Package, RefreshCcw, Plus, AlertCircle,
  CheckCircle2, MapPin, LogOut, Search, ShieldCheck, ArrowRight, Heart,
  Clock3, ArrowUpRight, Users, Eye, EyeOff, Menu, X, LifeBuoy, ChevronRight,
  LockKeyhole, Send, Trash2, Filter, Check, Info, Shield, Phone, CalendarDays,
  CircleDot, Bell, Boxes, UserRound, Sparkles
} from 'lucide-react';
// Bootstrap 5.3.6 framework, followed by the original SakloloPH visual theme.
import './vendor/bootstrap.min.css';
import './style.css';

const TOKEN_KEY='sakloloph.token';
// Set VITE_API_BASE_URL to the HTTPS Railway origin on Vercel; blank uses Vite's local /api proxy.
const API=(import.meta.env.VITE_API_BASE_URL||'').trim().replace(/\/+$/,'')+'/api';
const categories=['Food','Water','Medicine','Evacuation','Rescue support','Other'];
const initialRequest={barangay:'',contactNumber:'',category:'Food',description:'',householdSize:1};
const dateLabel=(date)=>date?new Date(date).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}):'—';
const timeLabel=(date)=>date?new Date(date).toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'}):'';

async function api(path,{token,...options}={}){
  const response=await fetch(API+path,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}) ,...(options.headers||{})}});
  if(response.status===204)return null;
  if(!response.ok){
    let message=`Request failed (${response.status})`;
    try {const body=await response.json();message=body.detail||body.message||body.error||message;
      if(body.errors?.length)message=body.errors.map(e=>e.defaultMessage).join(', ');
    }catch{}
    const error=new Error(message);error.status=response.status;throw error;
  }
  return response.json();
}
const admintabs=[['dashboard','Overview',LayoutDashboard],['requests','Assistance requests',ClipboardList],['centers','Evacuation centers',House],['inventory','Relief inventory',Boxes]];
const residenttabs=[['home','My overview',LayoutDashboard],['requests','My requests',ClipboardList],['centers','Evacuation centers',House]];
const subtitles={
  dashboard:'A real-time snapshot of your community relief operations.',
  home:'Your personal assistance hub. We’re here to help.',
  requests:'Every request matters. Keep relief efforts moving forward.',
  centers:'Keeping communities safe, one space at a time.',
  inventory:'Know what’s available and where support is needed.'
};

function App(){
  const [token,setToken]=useState(()=>sessionStorage.getItem(TOKEN_KEY)||'');
  const [user,setUser]=useState(null);
  const [initializing,setInitializing]=useState(!!sessionStorage.getItem(TOKEN_KEY));
  const [authMode,setAuthMode]=useState('login');
  const [authError,setAuthError]=useState('');
  const [authBusy,setAuthBusy]=useState(false);
  const [tab,setTab]=useState('dashboard');
  const [data,setData]=useState({requests:[],centers:[],inventory:[],stats:{}});
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [modal,setModal]=useState('');
  const [form,setForm]=useState({});
  const [busy,setBusy]=useState(false);
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState('ALL');
  const [mobileNav,setMobileNav]=useState(false);
  const [showPassword,setShowPassword]=useState(false);

  const logout=useCallback(()=>{
    sessionStorage.removeItem(TOKEN_KEY);setToken('');setUser(null);
    setData({requests:[],centers:[],inventory:[],stats:{}});setModal('');setError('');setNotice('');
    setTab('dashboard');setMobileNav(false);
  },[]);
  useEffect(()=>{
    let cancelled=false;
    if(!token){setInitializing(false);return;}
    setInitializing(true);
    api('/auth/me',{token}).then(u=>{if(!cancelled){setUser(u);setTab(u.role==='ADMIN'?'dashboard':'home');}})
      .catch(()=>{if(!cancelled)logout();})
      .finally(()=>{if(!cancelled)setInitializing(false);});
    return ()=>{cancelled=true;};
  },[token,logout]);
  const isAdmin=user?.role==='ADMIN';
  const tabs=isAdmin?admintabs:residenttabs;
  const refresh=useCallback(async()=>{
    if(!token||!user)return;
    setLoading(true);
    try{
      const paths=isAdmin?['/requests','/centers','/inventory','/stats']:['/requests','/centers'];
      const result=await Promise.all(paths.map(path=>api(path,{token})));
      setData(isAdmin?{requests:result[0],centers:result[1],inventory:result[2],stats:result[3]}:
        {requests:result[0],centers:result[1],inventory:[],stats:{}});
      setError('');
    }catch(e){if(e.status===401)logout();else setError(`Could not load information: ${e.message}`);}
    finally{setLoading(false);}
  },[token,user,isAdmin,logout]);
  useEffect(()=>{if(user)refresh();},[user,refresh]);

  const authSubmit=async(event)=>{
    event.preventDefault();setAuthError('');setAuthBusy(true);
    const fd=new FormData(event.currentTarget);
    const input=Object.fromEntries(fd.entries());
    try{
      const response=await api('/auth/'+(authMode==='login'?'login':'register'),{
        method:'POST',body:JSON.stringify(input)
      });
      sessionStorage.setItem(TOKEN_KEY,response.token);
      setToken(response.token);setUser(response.user);
      setTab(response.user.role==='ADMIN'?'dashboard':'home');
      setData({requests:[],centers:[],inventory:[],stats:{}});
      setAuthError('');
    }catch(e){setAuthError(e.message);}
    finally{setAuthBusy(false);}
  };
  const open=(kind,record)=>{
    setModal(kind);setError('');setNotice('');
    setForm(record?{...record}:kind==='request'?{...initialRequest}:kind==='center'?{
      name:'',barangay:'',capacity:100,occupants:0
    }:{name:'',unit:'packs',quantity:0,minimumStock:10});
  };
  const save=async(event)=>{
    event.preventDefault();setBusy(true);setError('');
    try{
      const route=modal==='request'?'/requests':modal==='center'?'/centers':'/inventory';
      await api(route+(form.id?'/'+form.id:''),{token,method:form.id?'PUT':'POST',body:JSON.stringify(form)});
      setModal('');setNotice(modal==='request'?'Your request has been submitted successfully.':'Changes saved successfully.');
      await refresh();
    }catch(e){setError(e.message);}
    finally{setBusy(false);}
  };
  const updateStatus=async(id,status)=>{
    setError('');
    try{
      await api(`/requests/${id}/status`,{token,method:'PATCH',body:JSON.stringify({status})});
      setNotice(`Request #${id} updated to ${status.replace('_',' ').toLowerCase()}.`);
      await refresh();
    }catch(e){setError(e.message);}
  };
  const remove=async(kind,id)=>{
    if(!window.confirm(`Delete this ${kind==='center'?'evacuation center':'inventory item'}? This cannot be undone.`))return;
    setError('');
    try{await api(`${kind==='center'?'/centers':'/inventory'}/${id}`,{token,method:'DELETE'});
      setNotice('Item deleted.');await refresh();}
    catch(e){setError(e.message);}
  };
  const filtered=useMemo(()=>data.requests.filter(r=>{
    const q=search.toLowerCase().trim();
    return (filter==='ALL'||r.status===filter)&&(!q||[r.id,r.residentName,r.barangay,r.category,r.description].some(x=>String(x??'').toLowerCase().includes(q)));
  }),[data.requests,search,filter]);
  const ownPending=data.requests.filter(r=>r.status==='PENDING').length;
  const ownActive=data.requests.filter(r=>r.status==='IN_PROGRESS').length;
  const ownResolved=data.requests.filter(r=>r.status==='RESOLVED').length;
  const navigate=(id)=>{setTab(id);setNotice('');setError('');setMobileNav(false);};

  if(initializing)return <div className="loading-page"><img src="/branding/mark.svg" alt="SakloloPH"/><div className="loading-spinner"/><p>Preparing your workspace…</p></div>;
  if(!user)return <div className="auth-layout">
    <section className="auth-main">
      <div className="auth-inner">
        <img className="auth-logo" src="/branding/logo.svg" alt="SakloloPH"/>
        <div className="auth-kicker"><span className="kicker-dot"/> COMMUNITY RESPONSE PLATFORM</div>
        <h1>{authMode==='login'?'Welcome back.':'Join the circle of care.'}</h1>
        <p className="auth-intro">{authMode==='login'?'Sign in to stay connected with your community and the support that matters.':'Create your resident account to request and track community assistance.'}</p>
        {authError&&<div className="alert alert-danger" role="alert"><AlertCircle size={17}/>{authError}</div>}
        <form className="auth-form needs-validation" onSubmit={authSubmit} key={authMode}>
          {authMode==='register'&&<label>Full name<input className="form-control" name="fullName" required minLength={2} maxLength={120} autoComplete="name" placeholder="Juan Dela Cruz"/></label>}
          <label>Email address<input className="form-control" name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></label>
          <label>Password<div className="password-wrap"><input className="form-control" name="password" type={showPassword?'text':'password'} required minLength={authMode==='register'?8:undefined} maxLength={72} autoComplete={authMode==='register'?'new-password':'current-password'} placeholder={authMode==='register'?'At least 8 characters':'Enter your password'}/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(x=>!x)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
          <button className="primary btn btn-primary auth-submit" disabled={authBusy}>{authBusy?'Please wait…':authMode==='login'?'Sign in to SakloloPH':'Create my account'} <ArrowRight size={18}/></button>
        </form>
        <p className="auth-switch">{authMode==='login'?'New to SakloloPH?':'Already have an account?'} <button onClick={()=>{setAuthMode(x=>x==='login'?'register':'login');setAuthError('');}}>{authMode==='login'?'Create a resident account':'Sign in'}</button></p>
        <div className="auth-foot"><ShieldCheck size={16}/> Your requests are private to your account. <span>Academic demonstration system.</span></div>
      </div>
    </section>
    <aside className="auth-promo">
      <div className="promo-pattern promo-pattern-a"/><div className="promo-pattern promo-pattern-b"/>
      <div className="promo-top"><span className="live-indicator"/> UNITED IN EVERY EMERGENCY</div>
      <div className="promo-center"><div className="promo-icon"><img src="/branding/mark.svg" alt=""/></div>
        <div className="promo-tag">BAYANIHAN, POWERED BY TECHNOLOGY</div>
        <h2>When help is needed,<br/><em>we show up together.</em></h2>
        <p>One platform to connect communities, coordinate assistance, and make every act of help count.</p>
        <div className="promo-steps"><span><Heart size={17}/> Compassion first</span><span><Shield size={17}/> Community driven</span></div>
      </div>
      <div className="promo-bottom"><span className="sun-mark">✳</span> Sama-sama sa pagbangon. <span>SAKLOLOPH · EST. 2026</span></div>
    </aside>
  </div>;

  const stats=data.stats;
  return <div className="shell">
    <aside className={'sidebar '+(mobileNav?'show':'')}>
      <div className="sidebar-brand"><div className="sidebar-brand-mark d-flex align-items-center justify-content-center"><img src="/branding/mark.svg" alt=""/></div><div><strong>Saklolo<span>PH</span></strong><small>COMMUNITY RESPONSE</small></div><button className="mobile-close" aria-label="Close navigation" onClick={()=>setMobileNav(false)}><X size={21}/></button></div>
      <div className="sidebar-divider"/>
      <div className="navlabel">{isAdmin?'ADMINISTRATION':'MY SPACE'}</div>
      <nav className="nav flex-column" aria-label="Main navigation">{tabs.map(([id,label,Icon])=><button key={id} type="button" className={'nav-link '+(tab===id?'active':'')} onClick={()=>navigate(id)}><Icon size={19}/><span>{label}</span>{tab===id&&<ChevronRight size={16} className="nav-arrow"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><span className="sun-mark">✳</span><strong>Bayanihan in action.</strong><small>Helping one another, every step of the way.</small></div><div className="sidebar-user d-flex align-items-center"><div className="user-avatar">{user.fullName[0]?.toUpperCase()}</div><div className="user-meta"><strong>{user.fullName}</strong><small>{isAdmin?'Administrator':'Resident'}</small></div><button aria-label="Sign out" title="Sign out" onClick={logout}><LogOut size={18}/></button></div></div>
    </aside>
    {mobileNav&&<button className="mobile-backdrop" onClick={()=>setMobileNav(false)} aria-label="Close navigation"/>}
    <div className="app-frame"><div className="topbar"><div className="topbar-left d-flex align-items-center"><button className="menu-toggle" aria-label="Open navigation" onClick={()=>setMobileNav(true)}><Menu size={22}/></button><span className="breadcrumb">SakloloPH</span><ChevronRight size={14}/><strong>{tabs.find(t=>t[0]===tab)?.[1]}</strong></div><div className="topbar-right d-flex align-items-center"><span className="demo-pill"><span/> ACADEMIC DEMO</span><div className="top-avatar">{user.fullName[0]?.toUpperCase()}</div></div></div>
    <main className="main"><header className="page-header"><div><div className="eyebrow"><span className="eyebrow-line"/> {isAdmin?'OPERATIONS COMMAND CENTER':'YOUR COMMUNITY HUB'}</div><h1>{tab==='home'?`Mabuhay, ${user.fullName.split(' ')[0]}!`:tabs.find(t=>t[0]===tab)?.[1]}</h1><p>{subtitles[tab]}</p></div><div className="header-buttons d-flex align-items-center"><button className="outline btn btn-outline-primary" onClick={refresh} disabled={loading}><RefreshCcw size={16} className={loading?'spin':''}/> Refresh</button>{(tab==='requests'||tab==='home')&&<button className="primary btn btn-primary" onClick={()=>open('request')}><Plus size={17}/> New request</button>}</div></header>
    {error&&<div className="alert alert-danger" role="alert"><AlertCircle size={18}/><span>{error}</span><button className="alert-close" onClick={()=>setError('')} aria-label="Dismiss error"><X size={18}/></button></div>}
    {notice&&<div className="notice alert alert-success" role="status"><CheckCircle2 size={18}/><span>{notice}</span><button className="alert-close" onClick={()=>setNotice('')} aria-label="Dismiss notification"><X size={18}/></button></div>}
    {(tab==='dashboard'||tab==='home')&&<>
      <div className="hero-banner"><div className="hero-glow"/><div className="hero-body"><div className="banner-kicker"><span className="hero-pulse"/> {isAdmin?'RELIEF OPERATIONS · LIVE OVERVIEW':'WE’RE HERE FOR YOU'}</div><h2>{isAdmin?<>Stronger communities<br/>start with <span>every response.</span></>:<>A helping hand,<br/><span>when you need it.</span></>}</h2><p>{isAdmin?'Monitor requests, prioritize community needs, and coordinate relief efforts—all from one place.':'Your request is heard. Submit what you need and follow every update along the way.'}</p><button className="banner-button btn btn-primary" onClick={()=>isAdmin?navigate('requests'):open('request')}>{isAdmin?'Review assistance requests':'Request assistance'} <ArrowUpRight size={18}/></button></div><div className="hero-art"><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-shield"><img src="/branding/mark.svg" alt=""/></div><div className="hero-star star-1">✳</div><div className="hero-star star-2">✳</div></div></div>
      <div className="section-heading"><div><div className="section-kicker">AT A GLANCE</div><h2>{isAdmin?'Community impact':'Your request summary'}</h2></div><span className="as-of"><CircleDot size={13}/> Live from PostgreSQL</span></div>
      <div className="stats">{[
        [isAdmin?'Total requests':'My requests',isAdmin?stats.totalRequests||0:data.requests.length,ClipboardList,'blue'],
        ['Pending',isAdmin?stats.pendingRequests||0:ownPending,Clock3,'gold'],
        ['In progress',isAdmin?stats.inProgressRequests||0:ownActive,RefreshCcw,'violet'],
        ['Resolved',isAdmin?stats.resolvedRequests||0:ownResolved,CheckCircle2,'green']
      ].map(([label,value,Icon,accent])=><div className="stat card" key={label}><div className={'stat-icon '+accent}><Icon size={20}/></div><span>{label}</span><strong>{value}</strong><small>{label==='Resolved'?'Successfully coordinated':'Updated in real time'}</small></div>)}</div>
      <div className="twocol"><section className="panel card"><div className="panelhead d-flex justify-content-between"><div><div className="section-kicker">LATEST ACTIVITY</div><h2>{isAdmin?'Recent assistance requests':'My recent requests'}</h2></div><button className="textbutton" onClick={()=>navigate('requests')}>View all <ArrowRight size={16}/></button></div>{data.requests.length?data.requests.slice(0,5).map(r=><div className="minirow" key={r.id}><div className="request-symbol"><ClipboardList size={18}/></div><div className="minirow-info"><strong>{isAdmin?r.residentName:r.category+' assistance'}</strong><small>{r.barangay} · {dateLabel(r.createdAt)}</small></div><Status value={r.status}/></div>):<Empty text="No requests yet. Start by submitting one."/>}</section>
      <section className="panel card"><div className="panelhead d-flex justify-content-between"><div><div className="section-kicker">{isAdmin?'RESOURCE STATUS':'GOOD TO KNOW'}</div><h2>{isAdmin?'Operations snapshot':'How it works'}</h2></div><div className="panel-mark"><ShieldCheck size={18}/></div></div>{isAdmin?<div className="snapshot"><div><span><House size={17}/> Evacuation centers</span><strong>{stats.centers||0}</strong></div><div><span><Users size={17}/> Registered evacuees</span><strong>{stats.evacuees||0}</strong></div><div><span><Package size={17}/> Low-stock supplies</span><strong className="warn">{stats.lowStockItems||0}</strong></div><button className="outline btn btn-outline-primary wide" onClick={()=>navigate('inventory')}>Manage relief inventory <ArrowRight size={15}/></button></div>:<div className="resident-steps"><div><span>01</span><div><strong>Tell us what you need</strong><small>Submit a request with your location and situation.</small></div></div><div><span>02</span><div><strong>We review your request</strong><small>Coordinators assess and update progress.</small></div></div><div><span>03</span><div><strong>Follow every update</strong><small>Check your status anytime in My requests.</small></div></div><button className="outline btn btn-outline-primary wide" onClick={()=>navigate('requests')}>View my requests <ArrowRight size={15}/></button></div>}</section></div>
    </>}
    {tab==='requests'&&<section className="panel card request-panel"><div className="panelhead request-head d-flex justify-content-between"><div><div className="section-kicker">{isAdmin?'COMMUNITY INBOX':'PERSONAL TRACKER'}</div><h2>{isAdmin?'Request management':'Your assistance requests'} <span className="count">{data.requests.length}</span></h2><p>{isAdmin?'Review each case and keep residents informed.':'A record of every request you’ve submitted.'}</p></div><button className="primary btn btn-primary" onClick={()=>open('request')}><Plus size={17}/> Submit request</button></div>
      <div className="toolbar"><div className="search-input"><Search size={17}/><input className="form-control" aria-label="Search requests" value={search} onChange={e=>setSearch(e.target.value)} placeholder={isAdmin?'Search residents, barangays, categories…':'Search your requests…'}/></div><div className="filter-wrap"><Filter size={15}/><select className="form-select" aria-label="Filter requests by status" value={filter} onChange={e=>setFilter(e.target.value)}>{[['ALL','All statuses'],['PENDING','Pending'],['IN_PROGRESS','In progress'],['RESOLVED','Resolved']].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div></div>
      <div className="tablewrap table-responsive"><table className="table"><thead><tr><th>Request</th>{isAdmin&&<th>Resident</th>}<th>Location</th><th>Category</th><th>Submitted</th><th>Status</th>{isAdmin&&<th>Update status</th>}</tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><strong className="request-id">#{String(r.id).padStart(4,'0')}</strong><small>{r.description}</small></td>{isAdmin&&<td><strong>{r.residentName}</strong><small>{r.contactNumber}</small></td>}<td><span className="location-cell"><MapPin size={14}/>{r.barangay}</span></td><td>{r.category}</td><td>{dateLabel(r.createdAt)}<small>{timeLabel(r.createdAt)}</small></td><td><Status value={r.status}/></td>{isAdmin&&<td><select className="form-select" aria-label={`Status for request ${r.id}`} value={r.status} onChange={e=>updateStatus(r.id,e.target.value)}>{[['PENDING','Pending'],['IN_PROGRESS','In progress'],['RESOLVED','Resolved']].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></td>}</tr>)}</tbody></table>{!filtered.length&&<Empty text={data.requests.length?'No requests match your filters.':'No requests yet. Create your first assistance request.'}/>}</div>
    </section>}
    {tab==='centers'&&<section className="panel card"><div className="panelhead d-flex justify-content-between"><div><div className="section-kicker">SAFE SPACES</div><h2>Evacuation center directory <span className="count">{data.centers.length}</span></h2><p>Community shelter availability at a glance.</p></div>{isAdmin&&<button className="primary btn btn-primary" onClick={()=>open('center')}><Plus size={17}/> Add center</button>}</div><div className="cards">{data.centers.map(c=><div className="itemcard card" key={c.id}><div className="card-icon"><House size={23}/></div><h3>{c.name}</h3><p className="card-location"><MapPin size={15}/>{c.barangay}</p><div className="metric"><span>Occupancy</span><div><strong>{c.occupants}</strong><span> / {c.capacity} people</span></div></div><div className="progress" role="progressbar" aria-label={`Occupancy at ${c.name}`} aria-valuenow={c.occupants} aria-valuemin={0} aria-valuemax={c.capacity}><div className="progress-bar" style={{width:Math.min(100,100*c.occupants/Math.max(1,c.capacity))+'%'}}/></div><small className="capacity-note">{Math.max(0,c.capacity-c.occupants)} spaces remaining</small>{isAdmin&&<div className="card-actions"><button className="outline btn btn-outline-primary wide" onClick={()=>open('center',c)}>Update occupancy <ArrowRight size={15}/></button><button className="icon-danger" title="Delete center" aria-label={'Delete '+c.name} onClick={()=>remove('center',c.id)}><Trash2 size={16}/></button></div>}</div>)}</div>{!data.centers.length&&<Empty text="No evacuation centers have been added yet."/>}</section>}
    {tab==='inventory'&&isAdmin&&<section className="panel card"><div className="panelhead d-flex justify-content-between"><div><div className="section-kicker">SUPPLY MANAGEMENT</div><h2>Relief inventory <span className="count">{data.inventory.length}</span></h2><p>Monitor and replenish essential goods for the community.</p></div><button className="primary btn btn-primary" onClick={()=>open('item')}><Plus size={17}/> Add supply</button></div><div className="tablewrap table-responsive"><table className="table"><thead><tr><th>Supply item</th><th>Available</th><th>Minimum stock</th><th>Stock status</th><th>Actions</th></tr></thead><tbody>{data.inventory.map(i=><tr key={i.id}><td><strong>{i.name}</strong><small>Essential relief supply</small></td><td><strong>{i.quantity.toLocaleString()}</strong> {i.unit}</td><td>{i.minimumStock} {i.unit}</td><td><span className={'pill badge '+(i.quantity<=i.minimumStock?'pending':'resolved')}>{i.quantity<=i.minimumStock?'Low stock':'Sufficient'}</span></td><td><div className="table-actions"><button className="outline btn btn-outline-primary" onClick={()=>open('item',i)}>Edit stock</button><button className="icon-danger" aria-label={'Delete '+i.name} title="Delete item" onClick={()=>remove('item',i.id)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{!data.inventory.length&&<Empty text="No relief supplies recorded yet."/>}</div></section>}
    <footer><img src="/branding/mark-small.svg" alt=""/> <span>Made for communities, inspired by bayanihan.</span> <span>SakloloPH · Academic prototype · Not an emergency dispatch service</span></footer>
    </main></div>
    {modal&&<div className="overlay modal show" role="dialog" aria-modal="true" aria-labelledby="saklolo-dialog-title" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)setModal('');}}><form className="dialog modal-dialog modal-content" onSubmit={save}><div className="dialoghead modal-header"><div><div className="section-kicker">{modal==='request'?'REACH OUT':modal==='center'?'SAFE SPACES':'RELIEF SUPPLIES'}</div><h2 id="saklolo-dialog-title">{modal==='request'?'Request assistance':modal==='center'?(form.id?'Update evacuation center':'Add evacuation center'):(form.id?'Update relief item':'Add relief item')}</h2></div><button type="button" aria-label="Close dialog" onClick={()=>setModal('')}><X size={21}/></button></div>{modal==='request'&&<p className="dialog-description">Share a few details so our team can understand your situation. Submitted as <strong>{user.fullName}</strong>.</p>}
      <div className="fields">{(modal==='request'?[['barangay','Barangay / Location','text'],['contactNumber','Contact number','tel'],['category','Type of assistance','category'],['householdSize','Household members','number'],['description','Describe what you need','textarea']]:modal==='center'?[['name','Center name','text'],['barangay','Barangay','text'],['capacity','Total capacity','number'],['occupants','Current occupants','number']]:[['name','Supply name','text'],['unit','Unit (packs, bottles, etc.)','text'],['quantity','Quantity','number'],['minimumStock','Low-stock threshold','number']]).map(([key,label,type])=><label key={key}>{label}{type==='textarea'?<textarea className="form-control" required maxLength={1000} value={form[key]??''} placeholder="Tell us about your situation…" onChange={e=>setForm({...form,[key]:e.target.value})}/>:type==='category'?<select className="form-select" value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}>{categories.map(v=><option key={v}>{v}</option>)}</select>:<input className="form-control" required type={type} min={type==='number'?(key==='householdSize'||key==='capacity'?1:0):undefined} max={key==='householdSize'?10000:undefined} maxLength={type==='number'?undefined:100} value={form[key]??''} onChange={e=>setForm({...form,[key]:type==='number'?Number(e.target.value):e.target.value})}/>}</label>)}</div>
      {modal==='request'&&<div className="dialog-advice"><Info size={17}/> This is an academic demonstration, not an emergency service. For urgent danger, contact your local emergency authorities.</div>}
      <div className="dialogactions modal-footer"><button type="button" className="outline btn btn-outline-primary" onClick={()=>setModal('')}>Cancel</button><button className="primary btn btn-primary" disabled={busy}>{busy?'Saving…':modal==='request'?'Submit request':'Save changes'} <ArrowRight size={16}/></button></div></form></div>}
  </div>;
}
function Status({value}) { const icons={PENDING:Clock3,IN_PROGRESS:RefreshCcw,RESOLVED:CheckCircle2};const Icon=icons[value]||Clock3;return <span className={'pill badge '+(value||'').toLowerCase()}><Icon size={13}/>{(value||'Unknown').replace('_',' ')}</span>; }
function Empty({text}) {return <div className="empty"><div className="empty-icon"><ClipboardList size={26}/></div><strong>Nothing here yet</strong><p>{text}</p></div>;}
createRoot(document.getElementById('root')).render(<App/>);
