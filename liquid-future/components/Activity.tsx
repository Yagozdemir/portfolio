"use client";

import {useEffect,useState} from "react";

type Repo={name:string;language:string|null;stargazers_count:number;pushed_at:string;fork:boolean};
type Commit={sha:string;commit:{message:string;author:{date:string}}};
const profile="https://github.com/Yagozdemir";
const api="https://api.github.com";
const cache=new Map<string,{time:number;items:unknown[]}>();

function useFeed<T>(url:string){
  const [attempt,retry]=useState(0);
  const [result,setResult]=useState<{url:string;data:T[]|null}>();
  useEffect(()=>{
    const cached=cache.get(url);
    if(cached && Date.now()-cached.time<300000){
      setResult({url,data:cached.items as T[]});
      return;
    }
    const controller=new AbortController();
    let active=true;
    const timer=setTimeout(()=>controller.abort(),8500);
    fetch(api+url,{signal:controller.signal,referrerPolicy:"no-referrer"})
      .then(response=>{if(!response.ok)throw Error();return response.json();})
      .then(items=>{
        if(!Array.isArray(items))throw Error();
        cache.set(url,{time:Date.now(),items});
        if(active)setResult({url,data:items});
      }).catch(()=>{if(active)setResult({url,data:null});})
      .finally(()=>clearTimeout(timer));
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[url,attempt]);
  return {data:result?.url===url?result.data:undefined,refresh:()=>{
    cache.delete(url);setResult(undefined);retry(v=>v+1);
  }};
}

function Commits({name,en}:{name:string;en:boolean}){
  const {data}=useFeed<Commit>("/repos/Yagozdemir/"+encodeURIComponent(name)+"/commits?per_page=3");
  if(!data?.length)return <p>{data===undefined?"…":en?"Commit history unavailable.":"Değişiklik geçmişi alınamadı."}</p>;
  return <div className="commits">{data.map(({sha,commit})=>
    <a key={sha} href={profile+"/"+encodeURIComponent(name)+"/commit/"+sha} target="_blank" rel="noreferrer">
      <code>{sha.slice(0,7)}</code><span>{commit.message.split("\n")[0]}</span> ↗
    </a>)}</div>;
}

export default function Activity({en}:{en:boolean}){
  const {data,refresh}=useFeed<Repo>("/users/Yagozdemir/repos?per_page=100&sort=pushed&type=owner");
  const [selected,setSelected]=useState("");
  const repos=data?.filter(r=>!r.fork && r.name.toLowerCase()!=="yagozdemir")??[];
  const date=new Intl.DateTimeFormat(en?"en-GB":"tr-TR",{day:"numeric",month:"short",year:"numeric",timeZone:"Europe/Istanbul"});
  return <div className="activity">
    <p className="lf-eyebrow" lang="en">GitHub / @Yagozdemir</p>
    <h2 id="detail-title">{en?"Recent activity":"Son çalışmalarım"}</h2>
    <p role="status">{data===undefined?(en?"Loading repositories…":"Depolar yükleniyor…"):data===null?
      (en?"Couldn’t reach GitHub. You can open my profile directly.":"GitHub verileri alınamadı. Profilimi doğrudan açabilirsin."):
      repos.length?(en?"Pick a repository to see its latest commits.":"Son değişiklikleri görmek için bir depo seç."):(en?"No public repositories.":"Herkese açık depo bulunamadı.")}</p>
    {repos.map((repo,i)=>{
      const open=(selected||repos[0].name)===repo.name;
      return <section key={repo.name} className="repo">
        <button aria-expanded={open} onClick={()=>setSelected(open?"-":repo.name)}>
          <strong>{repo.name}</strong><small>{repo.language} · ☆ {repo.stargazers_count}</small>
          <time dateTime={repo.pushed_at}>{date.format(new Date(repo.pushed_at))}</time>{open?"−":"+"}
        </button>
        {open && <Commits key={i} name={repo.name} en={en}/>}
      </section>;
    })}
    <div className="lf-links"><a href={profile} target="_blank" rel="noreferrer">{en?"GitHub profile":"GitHub profilim"} ↗</a>
      <button disabled={data===undefined} onClick={()=>{cache.clear();setSelected("");refresh();}}>{en?"Refresh":"Yenile"} ↻</button>
    </div>
  </div>;
}
