"use client";

import {useState} from "react";

const extras=["comparison.png","desk.png","rescue.png"];
export default function Showcase({i,en,title,cover,stack,next}:{i:number;en:boolean;title:string;cover:string;stack:string;next:()=>void}){
  const [second,setSecond]=useState(false);
  const copy=en?[
    ["Website diagnostics","Where does a slow page lose time? I built WebScope to separate DNS, connection and server response times instead of relying on a single score.","Run Lighthouse locally, compare two reports and export the results as PDF or JSON.","Comparison"],
    ["IT service management","When several requests arrive at once, the most urgent one can get lost. DeskFlow brings tickets, incidents and equipment into one workspace.","The dashboard shows open requests and SLA deadlines so support teams can decide what to handle next.","Dashboard"],
    ["Roblox · In development","Build a robot, manage limited resources and take it on a rescue mission. Each upgrade changes what you can do on the next run.","I’m working on the upgrade economy and the interface in Roblox Studio, using Luau for game logic.","Game artwork"]
  ]:[
    ["Web performansı","Bir site yavaşsa zaman nerede kayboluyor? WebScope’u DNS, bağlantı ve sunucu yanıt sürelerini ayrı ayrı görebilmek için geliştirdim.","Lighthouse testlerini bilgisayarında çalıştırabilir, iki raporu karşılaştırıp sonuçları PDF veya JSON olarak alabilirsin.","Karşılaştırma"],
    ["BT hizmet yönetimi","Aynı anda birden fazla talep geldiğinde hangisi önce ele alınmalı? DeskFlow’da destek taleplerini, olayları ve ekipmanları tek yerde topladım.","Açık talepleri ve hizmet süresi hedeflerini aynı ekranda göstererek ekibin öncelik belirlemesini kolaylaştırdım.","Kontrol paneli"],
    ["Roblox · Geliştirme aşamasında","Robotunu tasarla, kaynaklarını yönet ve kurtarma görevine çık. Her görevden sonra hangi parçayı geliştireceğine sen karar veriyorsun.","Roblox Studio’da oyun mantığını Luau ile yazıyorum. Şu sıralar geliştirme maliyetleri ve oyuncu arayüzü üzerinde çalışıyorum.","Oyun görseli"]
  ];
  const [kind,summary,approach,caption]=copy[i];
  return <article className="showcase" onKeyDown={e=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight")setSecond(e.key==="ArrowRight");
  }}>
    <div className="story">
      <p className="lf-eyebrow">0{i+1} / 03 · {kind}</p>
      <h2 id="detail-title">{title}</h2>
      <p>{summary}</p><p>{approach}</p>
      <small>{stack} · {["Lighthouse","Service Desk","Roblox Studio"][i]}</small>
      {i!==2 && <div className="lf-links">
        {i===1 && <a href="https://yagozdemir.github.io/DeskFlow/">{en?"Try demo":"Demoyu aç"} ↗</a>}
        <a lang="en" href={"https://github.com/Yagozdemir/"+title}>GitHub ↗</a>
      </div>}
    </div>
    <figure>
      <img key={String(second)} src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/projects/"+(second?extras[i]:cover)} alt={title+" · "+(second?caption:kind)}/>
      <figcaption>{[en?"Overview":"Genel bakış",caption].map((item,j)=>
        <button key={item} aria-pressed={Number(second)===j} onClick={()=>setSecond(!!j)}>0{j+1} / {item}</button>)}</figcaption>
    </figure>
    <button className="next-work" onClick={next}>{en?"Next project":"Sonraki proje"} →</button>
  </article>;
}
