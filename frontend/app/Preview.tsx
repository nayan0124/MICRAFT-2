"use client";

import React,{useEffect,useRef,useState} from "react";
import {ArrowRight, Bell, ChevronRight, X, Download, Copy, Check, RotateCcw} from "lucide-react";
import {Workspace,Go} from "./Workspace";
import {Overview,Metrics,Velocity,Monogram,Empty,Mix} from "./Overview";
import type {DashboardSummaryResponse as Summary} from "@/types/api";

const samples=[
  ["Astra Precision","Pune","Manufacturing","MES",96,"A new production line needs shift reporting and machine monitoring."],
  ["Northstar Logistics","Mumbai","Logistics","Courier",94,"A second dispatch hub needs proof of delivery across routes."],
  ["Vertex Pharma","Hyderabad","Life sciences","DMS",91,"The quality team wants version control for audit records."],
  ["Orbit Auto Parts","Chennai","Automotive","MES",88,"The plant is moving production schedules off spreadsheets."],
  ["Delta Freight","Pune","Logistics","Courier",79,"Dispatchers are reconciling parcel handovers manually."],
  ["Helix Medical","Ahmedabad","Healthcare","DMS",76,"Procurement needs a central register for vendor contracts."],
  ["Mira Robotics","Bengaluru","Manufacturing","MES",72,"Factory supervisors need a shared view of line stoppages."],
  ["Cobalt Papers","Delhi","Packaging","DMS",66,"Revision approvals currently travel by email."],
  ["Solace Express","Surat","Logistics","Courier",58,"A regional carrier wants automated tracking updates."],
  ["Opal Textiles","Nagpur","Textiles","MES",54,"Management wants a better view of daily output."],
  ["Nexa Tools","Nashik","Engineering","MES",49,"The team is assessing options for maintenance reporting."],
  ["Lumen Print","Indore","Printing","DMS",42,"Work orders need a searchable archive."]
] as const;
const stages=["New lead","Contacted","Qualified","Won"];
const leads=samples.map(([name,city,industry,product,score,reasoning],i)=>({
  id:i+1,lead_id:"D"+(100+i),name,city,country:"India",industry,product_opportunity:product,
  lead_score_cached:score,reasoning,requirement_snippet:reasoning,sales_stage:stages[i%4]
}));
const date=(offset:number)=>{const d=new Date();d.setDate(d.getDate()+offset);return d.toLocaleDateString("en-GB",{day:"numeric",month:"short"})};
const tile=(value:number,change_pct:number,sparkline:number[])=>({value,change_pct,sparkline,link:""});
const activity=["Reviewed Astra Precision","Drafted a note for Northstar Logistics","Qualified Vertex Pharma"];
function summary(done:number[],moves:Record<number,string>):Summary{
  const top=leads[0];
  const tasks=leads.slice(0,3).filter(c=>!done.includes(c.id));
  const active=leads.filter(c=>c.lead_score_cached>=80 && (moves[c.id]||c.sales_stage)!=="Won");
  // Assign every sample to one of the seven daily cohorts.
  const dayIndex=[0,1,3,4,2,5,4,6,1,3,4,6];
  const daily=Array.from({length:7},(_,i)=>{
    const cohort=leads.filter((_,j)=>dayIndex[j]===i);
    return {
      date:date(i-6),total:cohort.length,
      hot:cohort.filter(c=>c.lead_score_cached>=80).length,
      qualified:cohort.filter(c=>["Qualified","Won"].includes(moves[c.id]||c.sales_stage)).length
    };
  });
  const q=daily.reduce((sum,d)=>sum+d.qualified,0);
  const hot=leads.filter(c=>c.lead_score_cached>=80);
  return {
    greeting:{user_name:"Nayan",overdue_tasks_count:tasks.length,hot_uncontacted_count:active.length,today_discovered_count:daily[6].total,
      dynamic_subline:"You have "+active.length+" open hot lead"+(active.length===1?"":"s")+" and "+tasks.length+" follow-up"+(tasks.length===1?"":"s")+" due today."},
    stat_tiles:{
      total_leads:tile(leads.length,20,daily.map(d=>d.total)),
      hot_opportunities:tile(hot.length,33.3,daily.map(d=>d.hot)),
      qualified_this_week:tile(q,Math.round((q-5)*20),daily.map(d=>d.qualified)),
      verified_decision_makers:tile(18,12.5,[1,3,2,4,2,2,4])
    },
    priorities:{overdue_followups_count:tasks.length,urgent_hot_leads:active,
      overdue_followups:tasks.map(c=>({id:c.id,company_id:c.id,company_name:c.name,description:"Discuss "+c.product_opportunity+" requirements",due_date:null,due_label:"Today",priority:"HOT",assigned_to:"Nayan"})),
      recent_ai_jobs:leads.slice(0,4).map(c=>({id:c.id,company_id:c.id,company_name:c.name,action:"Matched to "+c.product_opportunity,method:"Rules",timestamp:"",time_ago:c.id*5+"m ago",confidence:c.lead_score_cached}))},
    editorial_spotlight:{...top,state:"Maharashtra",size_range:"201–500",employee_count_approx:320,ai_reasoning:null,recommended_product:"MES",decision_maker:null},
    hot_leads_carousel:hot, charts:{
      trend_7d:daily,
      product_fit_split:["MES","DMS","Courier"].map(name=>{const count=leads.filter(c=>c.product_opportunity===name).length;return {name,count,value:Math.round(1000*count/leads.length)/10,color:""}})},
    activity_feed:activity.map((title,i)=>({id:i,title,actor:"Nayan",time_ago:5*(i+1)+"m ago",timestamp:"",type:"demo",resource_id:null})),
    team_leaderboard:[{rank:1,name:"Nayan Nemade",role:"Admin",email:"",leads_progressed:12,deals_won:leads.filter(c=>(moves[c.id]||c.sales_stage)==="Won").length,trend:"same"}],
    goal_progress:{monthly_target:10,current_qualified:q,progress_pct:q*10,pace_status:"ON_TRACK",pace_label:Math.max(0,10-q)+" more to reach your goal"},
    ai_status:{mode:"rule_based",provider:"Sample data",has_api_key:false,total_analyzed:12,avg_confidence:Math.round(leads.reduce((s,c)=>s+c.lead_score_cached,0)/12),recent_actions:[]}
  };
}
type Store={moves:Record<number,string>;done:number[];drafts:Record<number,string>;light:boolean};
const initial:Store={moves:{},done:[],drafts:{},light:false};
const key="micraft-demo-v1";
const read=():Store=>{try{return {...initial,...JSON.parse(localStorage.getItem(key)||"{}")}}catch{return initial}};
function DemoLink({href,...props}:React.ComponentProps<"a">){return <a href={"#"+href} {...props}/>}
function route(){return location.hash.slice(1)||"/"}
const match=(c:typeof leads[number],term:string)=>term.trim().toLowerCase().split(/\s+/).every(k=>[c.name,c.product_opportunity,c.industry,c.city].join(" ").toLowerCase().includes(k));

export default function Preview({exit}:{exit?:()=>void}){
  const [path,setPath]=useState(route);
  const [store,save]=useState(read),[term,setTerm]=useState(""),[filter,choose]=useState("All");
  const [dialog,setDialog]=useState(""),[find,setFind]=useState(""),[notice,setNotice]=useState("");
  const modal=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const update=()=>{setPath(route());setTerm("");choose("All");setDialog("");setNotice("")};
    window.addEventListener("hashchange",update);
    return ()=>window.removeEventListener("hashchange",update);
  },[]);
  useEffect(()=>{
    document.documentElement.classList.toggle("light",store.light);
    document.documentElement.classList.toggle("dark",!store.light);
    try{localStorage.setItem(key,JSON.stringify(store))}catch{}
  },[store]);
  useEffect(()=>{
    if(dialog){modal.current?.showModal();modal.current?.querySelector("input")?.focus()}
    else modal.current?.close();
  },[dialog]);
  const data=summary(store.done,store.moves);
  const [page,query]=path.split("?");
  const params=new URLSearchParams(query);
  const selected=leads.find(c=>c.id===Number(page.split("/")[2]||params.get("id")))||leads[0];
  const stage=(id:number)=>store.moves[id]||leads[id-1].sales_stage;
  const move=(id:number,next:string)=>save({...store,moves:{...store.moves,[id]:next}});
  const toggle=()=>save({...store,light:!store.light});
  const stageControl=(id:number)=><select className="mc-field" aria-label={"Stage for "+leads[id-1].name} value={stage(id)} onChange={e=>move(id,e.target.value)}>{stages.map(s=><option key={s}>{s}</option>)}</select>;
  const rows=leads.filter(c=>match(c,term)&&(filter==="All"||c.product_opportunity===filter)
    &&(params.get("priority")!=="HOT"||c.lead_score_cached>=80)
    &&(params.get("verified")!=="true"||c.id<=9)
    &&(page!=="/opportunities"||c.lead_score_cached>=70));
  const download=()=>{
    const csv=["Company,City,Product,Score,Stage",...rows.map(c=>[c.name,c.city,c.product_opportunity,c.lead_score_cached,stage(c.id)].join(","))].join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    const el=document.createElement("a");el.href=url;el.download="Micraft-preview.csv";el.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  const draft=store.drafts[selected.id]??("Hello "+selected.name+" team,\n\n"+selected.reasoning+" Would a short walkthrough of our "+selected.product_opportunity+" workflow help your team evaluate the next step?\n\nRegards,\nNayan");
  const list=(c:typeof leads[number])=><Go className="mc-listrow" href={"/company/"+c.id} key={c.id}><Monogram name={c.name}/><span className="mc-desc"><b>{c.name}</b><small>{c.city} · {c.product_opportunity} · {stage(c.id)}</small></span><b>{c.lead_score_cached}</b><ChevronRight/></Go>;
  const titles:Record<string,string>={"/companies":"Companies","/leads":"Leads","/database":"Verified contacts by company","/discovery":"Discover leads","/opportunities":"Top opportunities","/reports":"Reports","/ai-insights":"AI insights"};
  const pick=<select className="mc-field" aria-label="Company" value={selected.id} onChange={e=>{location.hash="/outreach?id="+e.target.value}}>{leads.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select>;
  let screen:React.ReactNode;
  if(page==="/")screen=<Overview data={data}/>;
  else if(page==="/pipeline")screen=<div className="mc-stack"><h1>Sales pipeline</h1><div className="mc-demo-board">{stages.map(s=>{
    const group=leads.filter(c=>stage(c.id)===s);
    return <section className="mc-panel" key={s} onDragOver={e=>e.preventDefault()} onDrop={e=>{const id=Number(e.dataTransfer.getData("text/plain"));if(leads.some(c=>c.id===id))move(id,s)}}>
      <h2>{s} · {group.length}</h2>
      {group.map(c=><article draggable onDragStart={e=>e.dataTransfer.setData("text/plain",String(c.id))} key={c.id}>
        <Go className="mc-link" href={"/company/"+c.id}>{c.name}</Go><p>{c.product_opportunity} · {c.lead_score_cached}/100</p>{stageControl(c.id)}</article>)}
    </section>})}</div><small>Drag a card or select a stage. Preview changes stay on this device.</small></div>;
  else if(page.startsWith("/company/"))screen=<div className="mc-stack">
    <h1>{selected.name}</h1><section className="mc-panel"><h2>{selected.industry} · {selected.city}</h2><p>{selected.reasoning}</p>
      <p>Recommended product · {selected.product_opportunity} &nbsp; / &nbsp; Lead score · {selected.lead_score_cached}/100</p>
      <label>Pipeline stage{stageControl(selected.id)}</label>
      <div className="mc-actions"><Go className="mc-primary" href={"/outreach?id="+selected.id}>Draft outreach <ArrowRight/></Go><Go className="mc-secondary" href="/pipeline">View pipeline</Go></div></section></div>;
  else if(page==="/follow-ups")screen=<div className="mc-stack"><h1>Follow-ups</h1><section className="mc-panel"><h2>Today · {3-store.done.length} open</h2>
    {leads.slice(0,3).map(c=><div className="mc-listrow" key={c.id}><span className="mc-desc"><b>{c.name}</b><small>Discuss {c.product_opportunity} requirements</small></span>
      <button className="mc-secondary" onClick={()=>save({...store,done:store.done.includes(c.id)?store.done.filter(i=>i!==c.id):[...store.done,c.id]})}>{store.done.includes(c.id)?<><RotateCcw/>Reopen</>:<><Check/>Complete</>}</button></div>)}</section></div>;
  else if(page==="/analytics")screen=<div className="mc-stack"><h1>Analytics</h1><Metrics data={data.stat_tiles}/><div className="mc-duo"><Velocity points={data.charts.trend_7d}/><Mix data={data.charts.product_fit_split}/></div></div>;
  else if(page==="/outreach")screen=<div className="mc-stack"><h1>Outreach</h1><section className="mc-panel">{pick}
    <label>Draft message<textarea className="mc-field" value={draft} onChange={e=>{setNotice("");save({...store,drafts:{...store.drafts,[selected.id]:e.target.value}})}}/></label>
    <button className="mc-primary" onClick={async()=>{try{await navigator.clipboard.writeText(draft);setNotice("Copied to clipboard.")}catch{setNotice("Select the draft and press Ctrl+C to copy.")}}}><Copy/>Copy draft</button>
    <p role="status">{notice||"Drafts stay on this device. The preview does not send emails."}</p></section></div>;
  else if(page==="/settings")screen=<div className="mc-stack"><h1>Preview settings</h1><section className="mc-panel"><h2>Local sample workspace</h2>
    <p>Explore 12 fictional companies. Changes are saved in this browser when local storage is available.</p>
    <div className="mc-actions"><button className="mc-primary" onClick={toggle}>Use {store.light?"dark":"light"} theme</button>
    <button className="mc-secondary" onClick={()=>setDialog("Reset preview")}>Reset sample data</button></div></section></div>;
  else screen=<div className="mc-stack"><h1>{params.get("verified")==="true"?"Companies with verified contacts":params.get("priority")==="HOT"?"Hot leads":titles[page]||"Companies"}</h1>
    <section className="mc-panel">
      <div className="mc-row"><input className="mc-field" type="search" placeholder="Search companies, cities or industries" aria-label="Filter companies" style={{flex:1}} value={term} onChange={e=>setTerm(e.target.value)}/>
        <select className="mc-field" aria-label="Product" value={filter} onChange={e=>choose(e.target.value)}>{["All","MES","DMS","Courier"].map(s=><option key={s} value={s}>{s==="All"?"All products":s}</option>)}</select>
        {page==="/reports"&&<button disabled={!rows.length} className="mc-primary" onClick={download}><Download/>Export CSV</button>}
      </div>
      <p>{params.get("verified")==="true"?"2 fictional contacts per company · ":""}{rows.length} sample {rows.length===1?"company":"companies"} {page==="/opportunities"?"with scores of 70 or more":""}</p>
      {page==="/ai-insights"?rows.map(c=><Go className="mc-listrow" key={c.id} href={"/company/"+c.id}><span><b>{c.name} · {c.product_opportunity}</b><p>{c.reasoning}</p></span><ArrowRight/></Go>):rows.map(list)}
      {!rows.length&&<Empty text="No companies match these filters."/>}</section></div>;
  return <Workspace link={DemoLink} route={path} name="Nayan Nemade" role="Sample workspace" demo logout={exit} light={store.light} toggle={toggle}
    openSearch={()=>{setFind("");setDialog("Search")}} notifications={<button className="mc-icon" aria-label="Notifications" onClick={()=>setDialog("Notifications")}><Bell/></button>}>
    {screen}
    <dialog className="mc-modal" ref={modal} onClose={()=>setDialog("")} aria-label={dialog}>
      <div className="mc-head"><h2>{dialog}</h2><button className="mc-icon" aria-label="Close" onClick={()=>setDialog("")}><X/></button></div>
      {dialog==="Search"?<><input type="search" className="mc-field" aria-label="Search sample leads" placeholder="Company, city or product" value={find} onChange={e=>setFind(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){const hit=leads.find(c=>match(c,find));if(hit){setDialog("");location.hash="/company/"+hit.id}}}}/>
        <div onClick={()=>setDialog("")}>{leads.filter(c=>match(c,find)).map(list)}</div>
        {!leads.some(c=>match(c,find))&&<Empty text="No matches."/>}</>:dialog==="Notifications"?<><p>{3-store.done.length} follow-ups are due today.</p><span onClick={()=>setDialog("")}><Go className="mc-link" href="/follow-ups">View follow-ups <ArrowRight/></Go></span></>:<>
          <p>Restore the sample pipeline, tasks and drafts?</p><button className="mc-primary" onClick={()=>{save({...initial,light:store.light});setDialog("")}}>Restore samples</button></>}
    </dialog>
  </Workspace>;
}
