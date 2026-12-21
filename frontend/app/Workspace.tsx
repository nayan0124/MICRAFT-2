"use client";

import React, {createContext, useContext, useEffect, useRef, useState, type ReactNode} from "react";
import { LayoutGrid, Telescope, Building2, Users, Sparkles, Layers3, Send, CalendarClock, ChartNoAxesCombined, FileText, Settings2, Search, Sun, Moon, ChevronRight, Menu, X, LogOut, PanelLeft, Database, FileUp, ClipboardCheck, ScanSearch, Crosshair, ArrowUpRight, CirclePlay } from "lucide-react";

type RouteLink = React.ComponentType<{href:string;className?:string;children:ReactNode;title?:string;"aria-current"?:"page"}>;
const Routing = createContext<RouteLink>(props=><a {...props}/>);
export function Go(props:React.ComponentProps<RouteLink>){
  const Anchor=useContext(Routing);
  return <Anchor {...props}/>;
}
export function Brand(){
  return <span className="mc-brand"><svg viewBox="0 0 44 38" fill="none" aria-hidden="true">
    <path fill="#8f87ff" d="M1 31 12 6Q14 2 17 5L23 14 19 24 15 17 9 31Z"/>
    <path fill="#6550ec" d="m15 17 5-7 7 11-5 10Z"/>
    <path fill="#bfb6ff" d="M19 25 29 5Q31 2 33 6L44 31h-9l-5-14-7 14h-1z"/>
    <path fill="#65d4ff" d="M1 31h8l-2 4H0z"/>
  </svg>Micraft<span>AI</span></span>
}
const groups=[
  {name:"Workspace",items:[
    ["/","Overview",LayoutGrid],["/discovery","Discovery",Telescope],["/companies","Companies",Building2],
    ["/leads","Leads",Users],["/pipeline","Pipeline",Layers3],["/opportunities","Opportunities",Crosshair]
  ]},
  {name:"Engagement",items:[
    ["/ai-insights","AI insights",Sparkles],["/outreach","Outreach",Send],["/follow-ups","Follow-ups",CalendarClock]
  ]},
  {name:"Intelligence",items:[["/analytics","Analytics",ChartNoAxesCombined],["/reports","Reports",FileText]]},
  {name:"Tools",items:[["/ai-search","AI search",ScanSearch],["/database","Database",Database],["/import","Import",FileUp],["/review","Review",ClipboardCheck]]}
] as const;
const flat=groups.flatMap(g=>[...g.items]);
interface ShellProps {
  children:ReactNode; route:string; name:string; role:string; light:boolean; toggle:()=>void;
  openSearch:()=>void; notifications:ReactNode; link:RouteLink; logout?:()=>void; demo?:boolean;
}
export function Workspace({children,route,name,role,light,toggle,openSearch,notifications,link,logout,demo}:ShellProps){
  const [drawer,setDrawer]=useState(false),[compact,setCompact]=useState(false);
  const menu=useRef<HTMLButtonElement>(null);
  const side=useRef<HTMLElement>(null);
  const realRoute=route.split("?")[0];
  const section=realRoute.startsWith("/company/")?"/companies":realRoute.startsWith("/lead/")?"/leads":realRoute;
  const title=flat.find(([url])=>url===section)?.[1] || (section==="/settings"?"Settings":"Workspace");
  useEffect(()=>{setDrawer(false);window.scrollTo(0,0)},[route]);
  useEffect(()=>{
    const onkey=(e:KeyboardEvent)=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"&&!document.querySelector("dialog[open]")){
        e.preventDefault();openSearch();
      }
      if(!drawer)return;
      if(e.key==="Escape"){setDrawer(false);menu.current?.focus()}
      if(e.key==="Tab"){
        const nodes=Array.from(side.current!.querySelectorAll<HTMLElement>("button,a")).filter(el=>el.offsetWidth);
        const first=nodes[0],last=nodes[nodes.length-1];
        if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus()}
        if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus()}
      }
    };
    window.addEventListener("keydown",onkey);
    return ()=>window.removeEventListener("keydown",onkey);
  },[drawer,openSearch]);
  useEffect(()=>{
    if(!drawer)return;
    side.current?.querySelector("button")?.focus();
    const old=document.body.style.overflow;document.body.style.overflow="hidden";
    const mq=matchMedia("(min-width: 961px)"),close=()=>setDrawer(false);
    mq.addEventListener("change",close);
    return ()=>{document.body.style.overflow=old;mq.removeEventListener("change",close)};
  },[drawer]);
  return <Routing.Provider value={link}>
    <div className={"mc-shell"+(compact?" mc-compact":"")+(drawer?" mc-open":"")}>
      {drawer && <div className="mc-scrim" onClick={()=>setDrawer(false)}/>}
      <aside ref={side} className="mc-sidebar" aria-label="Workspace navigation" onClick={e=>{if((e.target as Element).closest("a"))setDrawer(false)}}>
        <div className="mc-brandrow"><Go href="/" title="Micraft AI home"><Brand/></Go>
        <button className="mc-mobile mc-icon" aria-label="Close menu" onClick={()=>setDrawer(false)}><X/></button></div>
        <nav>
          {groups.map(g=><section key={g.name}><h2>{g.name}</h2>
            {g.items.filter(([u])=>!demo||!["/import","/review","/database","/ai-search"].includes(u)).map(([u,label,Icon])=>
              <Go key={u} href={u} title={label} className="mc-nav" aria-current={section===u?"page":undefined}><Icon/><span>{label}</span></Go>)}
          </section>)}
        </nav>
        <div className="mc-foot">
          {!demo && <a className="mc-nav" href="/?preview=1" title="Open demo"><CirclePlay/><span>Try preview</span></a>}
          <Go className="mc-nav" title="Settings" href="/settings" aria-current={section==="/settings"?"page":undefined}><Settings2/><span>Settings</span></Go>
          <div className="mc-profile"><Go href="/settings" title={name} className="mc-user">
            <span className="mc-avatar">{name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase()}</span>
            <span><b>{name}</b><small>{role}</small></span></Go>
            {logout && <button className="mc-icon" title={demo?"Exit preview":"Sign out"} aria-label={demo?"Exit preview":"Sign out"} onClick={logout}><LogOut/></button>}
          </div>
        </div>
      </aside>
      <div className="mc-body">
        <header className="mc-top">
          <button ref={menu} className="mc-mobile mc-icon" aria-label="Open menu" aria-expanded={drawer} onClick={()=>setDrawer(true)}><Menu/></button>
          <button className="mc-desktop mc-icon" aria-label="Toggle sidebar" aria-expanded={!compact} onClick={()=>setCompact(!compact)}><PanelLeft/></button>
          <div className="mc-crumb"><span>Workspace</span><ChevronRight/><strong>{title}</strong></div>
          <div className="mc-tools">
            {demo && <span className="mc-demo"><i/>Preview</span>}
            <button className="mc-search" aria-label="Search companies and leads" onClick={openSearch}><Search/><span>Search leads...</span><kbd>Ctrl K</kbd></button>
            <button className="mc-icon" title={"Switch to "+(light?"dark":"light")+" mode"} aria-label={"Switch to "+(light?"dark":"light")+" mode"} onClick={toggle}>{light?<Moon/>:<Sun/>}</button>
            {notifications}
          </div>
        </header>
        <main key={route} className="mc-main">{children}</main>
      </div>
    </div>
  </Routing.Provider>
}
