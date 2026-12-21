"use client";

import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play, X, ChevronRight, ChevronLeft } from "lucide-react";

const forms = ["Knot", "Orbit", "Pulse"];
const TAU = Math.PI*2;
const {sin,cos} = Math;
type Point = [number,number,number];
const mix = (a:number,b:number,t:number)=>a+(b-a)*t;

// Three closed space curves swept with a rotating tube. Normalized positions
// let the filaments change shape without tearing apart between camera cuts.
function curve(i:number,t:number):Point {
  if(i===0) return [0.37*(sin(t)+2*sin(2*t)),0.37*(cos(t)-2*cos(2*t)),-0.42*sin(3*t)];
  if(i===1) return [1.13*cos(t),.71*sin(t),.55*sin(3*t)];
  return [1.22*cos(t),.55*sin(2*t),.56*sin(t)];
}
function unit(x:number,y:number,z:number):Point {
  const l=Math.hypot(x,y,z)||1;
  return [x/l,y/l,z/l];
}
const colors = [
  [104,245,255],[42,162,255],[99,103,255],[169,94,255],
  [253,149,234],[164,115,255],[92,139,255],[104,245,255]
];
function ink(n:number,light:number,alpha:number) {
  const v=((n%1+1)%1)*(colors.length-1), i=Math.min(colors.length-2,Math.floor(v));
  const rgb=colors[i].map((a,j)=>Math.min(255,Math.round(mix(a,colors[i+1][j],v-i)*light)));
  return "rgba("+rgb.join(",")+","+alpha+")";
}
export function SignalScene({simple=false}:{simple?:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const modal=useRef<HTMLDialogElement>(null);
  const [large,setLarge]=useState(false);
  const [form,setForm]=useState(0);
  const [paused,setPaused]=useState(false);
  const state=useRef({form,paused,large});
  const render=useRef(()=>{});
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>setPaused(mq.matches);
    sync(); mq.addEventListener("change",sync);
    return ()=>mq.removeEventListener("change",sync);
  },[]);
  useEffect(()=>{
    if(large&&!modal.current?.open) modal.current?.showModal();
    state.current={form,paused,large};render.current();
  },[large,form,paused]);
  useEffect(()=>{
    const canvas=ref.current!;
    const context=canvas.getContext("2d");
    if(!context) return;
    const ctx=context;
    let visible=true,id=0,w=0,h=0,clock=0,prev=0,last=0,px=0,py=0,yaw=0,pitch=0;
    let start=0,drag=0,spin=0,auto=0;
    const weights=forms.map((_,i)=>+(i===form));
    let seed=101;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const stars=Array.from({length:350},()=>[rand(),rand(),rand(),rand()]);
    const pointer=(e:PointerEvent)=>{
      const r=canvas.getBoundingClientRect();
      px=((e.clientX-r.left)/w-.5)*.75;py=((e.clientY-r.top)/h-.5)*.5;
      if(canvas.hasPointerCapture(e.pointerId))spin=drag+(e.clientX-start)/120;
      if(state.current.paused && canvas.hasPointerCapture(e.pointerId)) schedule();
    };
    const down=(e:PointerEvent)=>{canvas.setPointerCapture(e.pointerId);drag=spin;start=e.clientX;};
    const leave=()=>{px=py=0;};
    const resize=()=>{
      w=canvas.clientWidth;h=canvas.clientHeight;
      const scale=Math.min(window.devicePixelRatio||1,1.75);
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      ctx.setTransform(scale,0,0,scale,0,0);schedule();
    };
    function schedule(){
      if(!id && visible && !document.hidden) id=requestAnimationFrame(draw);
    }
    function draw(now:number){
      id=0;
      const {form:goal,paused:still,large:full}=state.current;
      if(!visible || document.hidden || !w || !h)return;
      if(!still && now-prev<30){schedule();return;}
      const dt=still?0:Math.min((now-prev)/1000,.055);
      prev=now;clock+=dt;
      if(full && !still){
        if(last!==goal)auto=0;
        auto+=dt;
        if(auto>5.5){setForm((goal+1)%forms.length);auto=0}
      }
      last=goal;
      weights.forEach((v,i)=>weights[i]=mix(v,+(goal===i),still?1:1-Math.exp(-dt*4.6)));
      yaw=mix(yaw,px,.09);pitch=mix(pitch,py,.09);
      const t=clock,rx=.26+.24*sin(.53*t)+pitch,ry=spin+.4*sin(t*.52)+yaw,
        rz=.40+.19*sin(t*.38)+(full?.25*sin(.72*t):0);
      const r=Math.min(w*.312,h*.351)*(1+.035*sin(t*1.1)+(full?.12*sin(t*1.13):0));
      const cx=w*.51,cy=h*.493+r*.035*cos(.88*t);
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation="source-over";
      for(const [a,b,c,d] of stars){
        ctx.fillStyle="rgba(179,207,255,"+(.12+d*.52*(.55+.45*sin(a*80+t*c*2)))+")";
        ctx.fillRect((a*w+12*sin(t*c+12*b)+w)%w,(b*h+10*cos(.45*t+9*c)+h)%h,c*1.5+.4,c*1.5+.4);
      }
      const project=(x:number,y:number,z:number):Point=>{
        const yy=y*cos(rx)-z*sin(rx),zz=y*sin(rx)+z*cos(rx);
        const xx=x*cos(ry)+zz*sin(ry),depth=zz*cos(ry)-x*sin(ry);
        const k=4.6/(4.6-depth);
        return [cx+(xx*cos(rz)-yy*sin(rz))*r*k*1.23,cy+(xx*sin(rz)+yy*cos(rz))*r*k,depth];
      };
      const glow=(x:number,y:number,rad:number,color:string)=>{
        const grad=ctx.createRadialGradient(x,y,0,x,y,rad);
        grad.addColorStop(0,color);grad.addColorStop(1,"rgba(74,43,255,0)");
        ctx.fillStyle=grad;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);
      };
      const orbit=(front:boolean)=>{
        for(let i=0;i<3;i++){
          const a=-.25+i*.38+.12*sin(t*.44),R=r*(1.98+i*.15);
          ctx.save();ctx.translate(cx,cy);ctx.rotate(a);
          ctx.strokeStyle="rgba(164,185,255,"+(front?.22:.13)+")";ctx.lineWidth=.7;
          ctx.beginPath();ctx.ellipse(0,0,R,r*(.36+i*.08),0,front?0:Math.PI,front?Math.PI:TAU);ctx.stroke();
          const b=(t*(.53+i*.12)+i*2.75)%TAU;
          if((b<Math.PI)===front){
            const x=R*cos(b),y=r*(.36+i*.08)*sin(b);
            glow(x,y,12,"#68aaff");ctx.fillStyle="white";ctx.beginPath();ctx.arc(x,y,2,0,TAU);ctx.fill();
          }
          ctx.restore();
        }
      };
      orbit(false);
      const n=w<400?144:224, m=w<400?24:38;
      const points:Point[][]=[],depth:number[]=[];
      const center=(u:number):Point=>{
        const p:Point=[0,0,0];
        weights.forEach((k,i)=>{
          if(k<.001)return;
          const v=curve(i,u);for(let j=0;j<3;j++)p[j]+=k*v[j];
        });
        return p;
      };
      for(let i=0;i<n;i++){
        const u=TAU*i/n,p=center(u),q=center(u+.001);
        const [a,b,c]=unit(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
        const [d,e]=unit(-b,a,0);
        const tube=.265+.047*cos(3*u-1.15*t)+.025*sin(6*u+.76*t);
        depth.push(project(...p)[2]);points[i]=[];
        for(let j=0;j<m;j++){
          const angle=TAU*j/m+2*u+.45*t, s=tube*sin(angle),f=tube*cos(angle);
          points[i].push(project(p[0]+d*f-c*e*s,p[1]+e*f+c*d*s,p[2]+(a*e-b*d)*s));
        }
      }
      const order=depth.map((_,i)=>i).sort((a,b)=>depth[a]-depth[b]);
      ctx.lineCap="round";
      for(const i of order){
        const row=points[i], next=points[(i+1)%n],u=i/n;
        const hue=.23+u+.06*sin(t*.51);
        const strength=.95+.32*depth[i];
        for(let j=0;j<m;j++){
          const [x,y,z]=row[j],[x1,y1]=next[j];
          const shade=(z-depth[i])/.3;
          if(shade<-.42)continue;
          const hot=.5+.5*cos(TAU*j/m*3+u*19-t*1.4);
          const v=strength*(.7+.32*shade+.24*hot);
          ctx.strokeStyle=ink(hue+j/m*.09,v,.42+.21*hot);
          ctx.lineWidth=Math.max(.7,r*.0102);
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
          if((i+j)%3===0 || hot>.88){
            const s=(.47+hot*.85)*Math.max(.9,r*.009);
            ctx.fillStyle=ink(hue,1.22*v,.9);ctx.fillRect(x,y,s,s);
          }
        }
      }
      ctx.globalCompositeOperation="lighter";
      for(let i=0;i<14;i++){
        const a=(i/14+t*.094)%1;
        const [x,y]=points[Math.floor(a*n)][i*7%m];
        glow(x,y,r*(i%3?.09:.24),ink(.23+a,1,.47));
        ctx.fillStyle="rgba(240,249,255,.95)";ctx.fillRect(x-1,y-1,2,2);
      }
      orbit(true);
      if(!still)schedule();
    }
    render.current=schedule;
    const ro=new ResizeObserver(resize);ro.observe(canvas);
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});io.observe(canvas);
    document.addEventListener("visibilitychange",schedule);
    canvas.addEventListener("pointermove",pointer);canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointerleave",leave);
    resize();
    return ()=>{
      cancelAnimationFrame(id);ro.disconnect();io.disconnect();
      document.removeEventListener("visibilitychange",schedule);
      canvas.removeEventListener("pointermove",pointer);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointerleave",leave);
    };
  },[large]);
  const view=<div className="mc-signal">
    <canvas ref={ref} aria-label="Kinetic 3D light sculpture. Drag to rotate."/>
    <div className="mc-scene-tools">
      {!simple && <><button title="Previous shape" aria-label="Previous shape" onClick={()=>setForm((form+2)%3)}><ChevronLeft/></button>
      <span aria-live={large?"off":"polite"}>{forms[form]}</span>
      <button title="Next shape" aria-label="Next shape" onClick={()=>setForm((form+1)%3)}><ChevronRight/></button></>}
      <button title={paused?"Play animation":"Pause animation"} aria-label={paused?"Play animation":"Pause animation"} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>
      {!simple && <button title={large?"Exit reel":"Play 3D reel"} aria-label={large?"Exit reel":"Play 3D reel"} onClick={()=>large?modal.current?.close():setLarge(true)}>{large?<X/>:<Maximize2/>}</button>}
    </div>
  </div>;
  return <>{!large && view}<dialog className="mc-cinema" ref={modal} aria-label="Micraft 3D reel" onClose={()=>setLarge(false)}>
    {large && <><span className="mc-reel-title">Micraft AI &nbsp; / &nbsp; 0{form+1}</span>{view}</>}
  </dialog></>;
}
