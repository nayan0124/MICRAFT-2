"use client";

import React,{useEffect,useId,useState} from "react";
import {ArrowRight,ArrowUpRight,ArrowDownRight,Flame,Users,UserCheck,ScanFace,CalendarDays,Telescope,ChevronRight,Activity,Layers3,ChevronDown,ChartSpline,Target,Clock3,AudioLines} from "lucide-react";
import {Go} from "./Workspace";
import {SignalScene} from "./SignalScene";
import type {DashboardSummaryResponse as Summary,DashboardTrendPoint} from "@/types/api";

function line(series:number[],w:number,h:number,max:number) {
  const pts=series.map((v,i)=>[i*w/Math.max(series.length-1,1),h-h*v/Math.max(max,1)]);
  return pts.reduce((s,[x,y],i)=>{
    if(!i)return "M0 "+y;
    const [a,b]=pts[i-1],dx=(x-a)*.45;
    return s+" C"+(a+dx)+" "+b+" "+(x-dx)+" "+y+" "+x+" "+y;
  },"");
}
function Spark({values}:{values:number[]}){
  const id="s"+useId().replace(/:/g,"");
  const min=Math.min(...values)*.92;
  const path=line(values.map(v=>v-min),100,34,Math.max(...values)-min);
  return <svg className="mc-spark" viewBox="-2 -2 104 42" aria-hidden="true" preserveAspectRatio="none">
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".34"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
    <path d={path+" L100 40 H0 Z"} fill={"url(#"+id+")"}/><path className="mc-draw" d={path} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" pathLength="1"/>
  </svg>
}
export function Metrics({data}:{data:Summary["stat_tiles"]}){
  const items=[
    ["Total leads",Users,data.total_leads,"/companies","#9583ff"],
    ["Hot leads",Flame,data.hot_opportunities,"/leads?priority=HOT","#ff8965"],
    ["Qualified leads",UserCheck,data.qualified_this_week,"/pipeline","#39d3ad"],
    ["Verified contacts",ScanFace,data.verified_decision_makers,"/leads?verified=true","#61bbff"]
  ] as const;
  return <div className="mc-metrics">
    {items.map(([name,Icon,kpi,href,color])=><Go href={href} key={name} className="mc-panel mc-metric">
      <div style={{"--tone":color} as React.CSSProperties}>
        <div className="mc-row"><span className="mc-tile"><Icon/></span><span>{name}</span></div>
        <b>{kpi.value.toLocaleString("en-IN")}</b>
        <div className="mc-row mc-delta" title="New records in the last 7 days versus the previous 7">{Number.isFinite(kpi.change_pct)?<><span className={(kpi.change_pct??0)<0?"mc-down":""}>{(kpi.change_pct??0)<0?<ArrowDownRight/>:<ArrowUpRight/>}{Math.abs(kpi.change_pct??0)}%</span>vs last week</>:<>{kpi.sparkline.reduce((a,b)=>a+b,0)} new this week</>}</div>
        {kpi.sparkline.length>1 && <Spark values={kpi.sparkline}/>}
      </div>
    </Go>)}
  </div>
}
export function Velocity({points}:{points:DashboardTrendPoint[]}){
  const id="area"+useId().replace(/:/g,"");
  const [series,setSeries]=useState<"total"|"hot">("total");
  const [active,setActive]=useState(-1);
  const values=points.map(p=>p[series]),qual=points.map(p=>p.qualified);
  const peak=Math.max(4,...values,...qual);
  const step=Math.pow(10,Math.floor(Math.log10(peak/4)));
  const max=4*step*Math.ceil(peak/(4*step));
  const path=line(values,600,170,max);
  return <section className="mc-panel mc-chart">
    <div className="mc-head"><h2>New leads by day</h2>
      <label className="mc-select"><select aria-label="Lead activity series" value={series} onChange={e=>setSeries(e.target.value as "total"|"hot")}><option value="total">All leads</option><option value="hot">Hot leads</option></select><ChevronDown/></label></div>
    <div className="mc-legend"><span>{series==="total"?"Total":"Hot"} leads</span><span>Qualified</span><small>Last 7 days</small></div>
    {points.length?<div className="mc-plot">
      {[4,3,2,1,0].map(i=><div key={i} style={{top:(4-i)*25+"%"}} className="mc-gridline"><span>{i*max/4}</span></div>)}
      <svg viewBox="0 0 600 170" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8767ff" stopOpacity=".46"/><stop offset="1" stopColor="#7254ff" stopOpacity=".01"/></linearGradient></defs>
        <path d={path+" L600 170 H0 Z"} fill={"url(#"+id+")"}/>
        {[path,line(qual,600,170,max)].map((d,i)=><path key={i} d={d} stroke={i?"#39d7b5":"#9477ff"} fill="none" strokeWidth={i?2:2.8} vectorEffect="non-scaling-stroke" strokeLinecap="round"/>)}
      </svg>
      {points.map((p,i)=><button className="mc-point" key={p.date} style={{left:i*100/Math.max(points.length-1,1)+"%"}} aria-label={p.date+", "+values[i]+" "+series+" leads, "+p.qualified+" qualified"}
        onFocus={()=>setActive(i)} onBlur={()=>setActive(-1)} onMouseEnter={()=>setActive(i)} onMouseLeave={()=>setActive(-1)} onClick={()=>setActive(i)}>
        <span>{p.date}</span>
        {(i===active||i===points.length-1)&&<i style={{bottom:values[i]*100/max+"%"}}/>}
        {active===i&&<strong style={{left:i<2?"40%":undefined,right:i>points.length-3?"40%":undefined}}>{p.date}<br/>{values[i]} {series} · {p.qualified} qualified</strong>}
      </button>)}
    </div>:<Empty text="Activity will appear as leads arrive."/>}
  </section>
}
export function Empty({text}:{text:string}){
  return <p className="mc-empty">{text}</p>
}
export function Monogram({name}:{name:string}){
  const hue=[255,176,220,28,320][(name.charCodeAt(0)+name.length)%5];
  return <span className="mc-monogram" style={{"--tone":"hsl("+hue+" 82% 70%)"} as React.CSSProperties}>{name.split(" ").slice(0,2).map(s=>s[0]).join("")}</span>
}
function Queue({data}:{data:Summary}){
  const [tab,setTab]=useState(0);
  const p=data.priorities;
  const leads=p.urgent_hot_leads.length?p.urgent_hot_leads:data.hot_leads_carousel;
  const items=[
    leads.map(c=>({name:c.name,line:[c.city,c.product_opportunity].filter(Boolean).join(" · "),url:"/company/"+c.id,end:c.lead_score_cached})),
    p.overdue_followups.map(c=>({name:c.company_name,line:c.description,url:"/follow-ups",end:c.due_label})),
    p.recent_ai_jobs.map(c=>({name:c.company_name,line:c.action,url:"/company/"+c.company_id,end:c.time_ago}))
  ][tab];
  return <section className="mc-panel mc-queue">
    <div className="mc-head"><h2>Today’s priorities</h2><Go className="mc-link" href={["/leads?priority=HOT","/follow-ups","/ai-insights"][tab]}>View all <ArrowRight/></Go></div>
    <div className="mc-tabs">{["Hot leads","Follow-ups","AI activity"].map((n,i)=><button key={n} aria-pressed={tab===i} onClick={()=>setTab(i)}>{n}</button>)}</div>
    {items.length?items.slice(0,4).map((item,i)=><Go key={i} href={item.url} className="mc-listrow">
      <Monogram name={item.name}/><span className="mc-desc"><b>{item.name}</b><small>{item.line}</small></span>
      <span className={tab?"mc-meta":"mc-score"}>{!tab&&<Flame/>}{item.end}</span><ChevronRight/>
    </Go>):<Empty text={["No hot leads yet.","No overdue follow-ups.","No recent AI activity."][tab]}/>}
  </section>;
}
export function Mix({data}:{data:Summary["charts"]["product_fit_split"]}){
  return <section className="mc-panel"><div className="mc-head"><h2>Product fit</h2><Layers3/></div>
    {!data.length && <Empty text="Classify a lead to see its product fit."/>}
    {data.map((item,i)=><div className="mc-stat" key={item.name}><span>{item.name} · {item.count}</span><b>{item.value}%</b>
      <div><i style={{width:Math.min(100,item.value)+"%",background:["#937afa","#38d0bb","#66b8ff","#f3936d"][i%4]}}/></div></div>)}
  </section>
}
export function Overview({data}:{data:Summary}){
  const [now,setNow]=useState<Date>();
  useEffect(()=>{setNow(new Date());const timer=setInterval(()=>setNow(new Date()),60000);return ()=>clearInterval(timer)},[]);
  const hour=now?.getHours()??12;
  const greeting=hour<5||hour>=17?"evening":hour<12?"morning":"afternoon";
  const first=data.greeting.user_name?.split(" ")[0]||"there";
  const p=data.editorial_spotlight,g=data.goal_progress,ai=data.ai_status;
  return <div className="mc-overview">
    <section className="mc-hero">
      <SignalScene/>
      <div className="mc-intro">
        <div className="mc-date"><CalendarDays/>{now?.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</div>
        <h1>Good {greeting}, <em>{first}.</em></h1>
        <p>{data.greeting.dynamic_subline}</p>
        <div className="mc-actions"><Go href="/discovery" className="mc-primary"><Telescope/>Discover leads</Go>
          <Go href="/pipeline" className="mc-secondary">View pipeline <ArrowUpRight/></Go></div>
      </div>
    </section>
    <Metrics data={data.stat_tiles}/>
    <div className="mc-duo"><Velocity points={data.charts.trend_7d}/><Queue data={data}/></div>
    <div className="mc-duo">
      <section className="mc-panel"><div className="mc-head"><h2>Opportunity spotlight</h2><Target/></div>
        {p?<><h3>{p.name}</h3><p>{[p.industry,p.city,p.product_opportunity].filter(Boolean).join(" · ")} · Score {p.lead_score_cached}/100</p>
          <p>{p.reasoning}</p>{p.decision_maker&&<p>{p.decision_maker.name} · {p.decision_maker.title}</p>}
          <Go href={"/company/"+p.id} className="mc-link">View company <ArrowRight/></Go></>:<Go href="/discovery" className="mc-link">Discover your first opportunity <ArrowRight/></Go>}
      </section>
      <Mix data={data.charts.product_fit_split}/>
    </div>
    {!!data.hot_leads_carousel.length&&<section className="mc-panel"><div className="mc-head"><h2>Hot opportunities</h2><Go href="/leads?priority=HOT" className="mc-link">All hot leads <ArrowRight/></Go></div>
      <div className="mc-strip">{data.hot_leads_carousel.map(c=><Go key={c.id} href={"/company/"+c.id}><Monogram name={c.name}/><b>{c.name}</b><small>{c.city} · {c.product_opportunity} · {c.lead_score_cached}/100</small></Go>)}</div></section>}
    <div className="mc-duo">
      <section className="mc-panel"><div className="mc-head"><h2>Team activity</h2><Activity/></div>
        {data.activity_feed.slice(0,5).map(a=><div className="mc-listrow" key={a.id}><Monogram name={a.actor}/><span className="mc-desc"><b>{a.title}</b><small>{a.actor}</small></span><small>{a.time_ago}</small></div>)}
        {!data.activity_feed.length&&<Empty text="No recent team activity."/>}
      </section>
      <section className="mc-panel"><div className="mc-head"><h2>Monthly target</h2><ChartSpline/></div>
        <div className="mc-stat"><span>{g.current_qualified} of {g.monthly_target} qualified</span><b>{g.progress_pct}%</b><div><i style={{width:Math.min(100,g.progress_pct)+"%"}}/></div></div>
        <p>{g.pace_label}</p>
        {data.team_leaderboard.map(rep=><div className="mc-listrow" key={rep.email}><b>{rep.rank}. {rep.name}</b><small>{rep.leads_progressed} assigned · {rep.deals_won} won</small></div>)}
      </section>
    </div>
    <section className="mc-panel"><div className="mc-head"><h2>Intelligence engine</h2><AudioLines/></div>
      <p>{ai.provider} · {ai.mode==="rule_based"?"Rule-based scoring":"Language model"} · {ai.total_analyzed} analysed · {ai.avg_confidence}% average confidence</p>
      {ai.recent_actions.map((a,i)=><div className="mc-listrow" key={i}><Clock3/><span className="mc-desc"><b>{a.company_name}</b><small>{a.action}</small></span><small>{a.time_ago}</small></div>)}
    </section>
  </div>;
}
