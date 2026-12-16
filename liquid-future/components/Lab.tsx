"use client";

import {useState} from "react";

// Synthetic observations: affected users, impact (0–10), priority class.
export const samples = [
  [4,1,0],[10,2,0],[6,3,0],[17,1,0],[24,2,0],[29,1,0],[12,4,0],[36,2,0],
  [8,6,1],[24,5,1],[35,4,1],[42,5,1],[50,3,1],[60,2,1],[70,2,1],[55,5,1],[35,7,1],
  [16,9,2],[31,9,2],[48,8,2],[63,7,2],[74,6,2],[85,5,2],[94,7,2],[72,9,2],[90,9,2],
];
export const colors=["#82d2ff","#c5a6ff","#ffaf83"];
export function useLab(en:boolean){
  const [users,setUsers]=useState(46);
  const [impact,setImpact]=useState(6);
  const [k,setK]=useState(5);
  const names=en?["Low","Medium","High"]:["Düşük","Orta","Yüksek"];
  const near=samples.map(([x,y,type],index)=>({x,y,index,type,d:Math.hypot((x-users)/100,(y-impact)/10)}))
    .sort((a,b)=>a.d-b.d).slice(0,k);
  const votes=names.map((_,i)=>near.filter(n=>n.type===i).length);
  const winner=near.find(n=>votes[n.type]===Math.max(...votes))!.type;
  return {en,users,setUsers,impact,setImpact,k,setK,names,near,votes,winner};
}

export type Experiment=ReturnType<typeof useLab>;

export function QuickLab({model,open,chat}:{model:Experiment;open:()=>void;chat:()=>void}){
  const {en,users,impact,setUsers,setImpact,names,winner,votes,k}=model;
  const cases=[
    {name:en?"Printer":"Yazıcı",users:4,impact:2},
    {name:en?"Slow network":"Yavaş ağ",users:46,impact:6},
    {name:en?"Outage":"Kesinti",users:92,impact:9}
  ];
  return <div className="quick-lab">
    <div className="cases" role="group" aria-label={en?"Scenarios":"Senaryolar"}>
      {cases.map(c=><button key={c.name} aria-pressed={c.users===users && c.impact===impact}
        onClick={()=>{setUsers(c.users);setImpact(c.impact);}}>{c.name}</button>)}
    </div>
    <div className="quick-result" aria-live="polite">
      <span>{users} {en?"users":"kullanıcı"} · {en?"Impact":"Etki"} {impact}/10</span>
      <strong style={{color:colors[winner]}}>{en?"Priority":"Öncelik"} · {names[winner]} ({votes[winner]}/{k})</strong>
    </div>
    <div className="lf-links"><button className="chat-start" onClick={chat}>{en?"Start chat":"Sohbet et"} ↗</button><button onClick={open}>{en?"Adjust model":"Modeli ayarla"} ↗</button></div>
  </div>;
}

export function Lab({model}:{model:Experiment}){
  const {en,users,setUsers,impact,setImpact,k,setK,names,near,votes,winner}=model;
  const x=users*5+16, y=256-impact*24;
  return <div className="lab">
    <p className="lf-eyebrow" lang="en">AI Lab / 01 · k-NN</p>
    <h2 id="detail-title">{en?"Which ticket comes first?":"Hangi talep daha acil?"}</h2>
    <p>{en?"Pick a point or move the sliders. The closest examples vote on a support ticket’s priority.":"Grafikte bir noktaya dokun ya da değerleri değiştir. En yakın örneklerin oyları destek talebinin önceliğini belirlesin."}</p>
    <div className="lab-layout">
      <div>
        <div className="lab-status" aria-live="polite">{en?"Priority":"Öncelik"} <b style={{color:colors[winner]}}>{names[winner]} · {votes[winner]}/{k} {en?"votes":"oy"}</b></div>
        <svg viewBox="0 0 532 272" role="img" aria-label={en?"Impact by number of users":"Kullanıcı sayısına göre etki"} onClick={e=>{
          const box=e.currentTarget.getBoundingClientRect();
          setUsers(Math.max(1,Math.min(100,Math.round(((e.clientX-box.left)*532/box.width-16)/5))));
          setImpact(Math.max(0,Math.min(10,Math.round((256-(e.clientY-box.top)*272/box.height)/24))));
        }}>
          <defs><pattern id="lab-grid" width="50" height="48" x="16" y="16" patternUnits="userSpaceOnUse"><path d="M0 48V0H50" stroke="#284163" fill="none"/></pattern></defs>
          <rect width="500" height="240" x="16" y="16" fill="url(#lab-grid)" stroke="#284163"/>
          {near.map(n=><line key={n.index} x1={x} y1={y} x2={16+n.x*5} y2={256-n.y*24} stroke={colors[n.type]} strokeWidth="1.8" strokeDasharray="5 4"/>)}
          {samples.map(([a,b,c],i)=><circle key={i} cx={16+a*5} cy={256-b*24} r={near.some(n=>n.index===i)?7:4.5} fill={colors[c]}/>)}
          <circle cx={x} cy={y} r="12" fill="#0c183a" stroke="white" strokeWidth="2"/>
          <path d={`M${x-6} ${y}h12 M${x} ${y-6}v12`} stroke="white" strokeWidth="2"/>
        </svg>
        <div className="legend">{names.map((name,i)=><span key={name} style={{color:colors[i]}}>● {name} · {votes[i]}</span>)}</div>
      </div>
      <div className="lab-input">
        <label>{en?"Affected users":"Etkilenen kullanıcı"} <b>{users}</b>
          <input type="range" min="1" max="100" value={users} onChange={e=>setUsers(+e.target.value)}/></label>
        <label>{en?"Impact":"İş akışına etkisi"} <b>{impact}/10</b>
          <input type="range" min="0" max="10" value={impact} onChange={e=>setImpact(+e.target.value)}/></label>
        <span>{en?"Neighbors":"Komşu sayısı"}</span>
        <div className="lab-options">{[1,3,5,7].map(v=><button key={v} aria-pressed={v===k} onClick={()=>setK(v)}>k = {v}</button>)}</div>
      </div>
    </div>
    <details><summary>{en?"How does this work?":"Nasıl çalışıyor?"}</summary>
      <p>{en?"This demo runs in your browser with 26 synthetic examples. It scales both inputs to the same range, finds the k closest points by Euclidean distance and counts their votes. The nearest tied class breaks a tie.":"Bu deney tarayıcında 26 temsili örnekle çalışıyor. İki değeri aynı ölçeğe getiriyor, Öklid uzaklığıyla en yakın k noktayı buluyor ve oylarını sayıyor. Eşitlikte, eşit oy alan sınıflardan en yakın örneğe sahip olan kazanıyor."}</p>
    </details>
  </div>;
}

export function Skills({en}:{en:boolean}){
  const rows=en?[
    ["Software development","I build web interfaces and use Node.js and SQLite for local applications like WebScope.","JavaScript · TypeScript · HTML · CSS · Node.js · SQLite"],
    ["IT support","I helped Zirve users troubleshoot software issues. DeskFlow brings ticket tracking and service targets together.","Help desk · Troubleshooting · ITSM · SLA"],
    ["AI engineering","I’m studying AI engineering. In the lab I explore how small changes to inputs affect a classifier.","k-NN · Classification · AI-assisted development"],
    ["Game development","I’m designing rescue missions and robot upgrades in Roblox Studio.","Luau · Roblox Studio · UI design"]
  ]:[
    ["Yazılım geliştirme","Web arayüzleri geliştiriyorum. WebScope gibi yerel uygulamalarda Node.js ve SQLite kullanıyorum.","JavaScript · TypeScript · HTML · CSS · Node.js · SQLite"],
    ["Teknik destek","Zirve kullanıcılarının yazılım sorunlarını çözmelerine yardımcı oldum. DeskFlow’da talep takibini ve hizmet hedeflerini aynı ekranda topladım.","Kullanıcı desteği · Sorun giderme · ITSM · SLA"],
    ["Yapay zekâ mühendisliği","Yapay zekâ mühendisliği eğitimi alıyorum. AI Lab’de girdi değerlerinin sınıflandırma sonucunu nasıl değiştirdiğini inceliyorum.","k-NN · Sınıflandırma · Yapay zekâ destekli geliştirme"],
    ["Oyun geliştirme","Roblox Studio’da kurtarma görevleri ve robot geliştirme mekanikleri tasarlıyorum.","Luau · Roblox Studio · Arayüz tasarımı"]
  ];
  return <><h2 id="detail-title">{en?"Skills & tools":"Yetenekler ve araçlar"}</h2>
    {rows.map(([title,desc,stack],i)=><section className="skill-line" key={title}><h3>0{i+1} / {title}</h3><p>{desc}</p><small>{stack}</small></section>)}</>;
}
