"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Showcase from "./Showcase";
import Activity from "./Activity";
import Chat from "./Chat";
import {Lab, QuickLab, Skills, useLab} from "./Lab";
import {Terminal,LocalTime,CopyMail} from "./Tools";
import LiquidWorld from "./LiquidWorld";
import Intro from "./Intro";

import {cuts,stops,last,sceneOffset,sceneWipe} from "./timeline";
const projects = ["WebScope", "DeskFlow", "Build a Rescue Robot"];
const projectNotes = {
  tr: ["Web performansı ve rapor karşılaştırma","Destek talepleri ve SLA takibi","Roblox’ta robot tasarımı ve kurtarma"],
  en: ["Web performance and report comparison","Support tickets and SLA tracking","Robot building and rescue in Roblox"],
};
const covers = ["webscope.png", "deskflow-cover.webp", "build-a-rescue-robot-cover.webp"];
const stacks = ["Node.js / SQLite","ITSM / JavaScript","Roblox / Luau"];
const mail = "yagozdemir0@gmail.com";
const github = "https://github.com/Yagozdemir";
const linkedin = "https://www.linkedin.com/in/yağız-özdemir-2a224a31a/";

function Profiles() {
  return <>
    <a href={github} lang="en">GitHub ↗</a>
    <a href={linkedin} lang="en">LinkedIn ↗</a>
  </>;
}

export default function Experience() {
  const stage = useRef<HTMLElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const go = useRef<(i:number)=>void>(()=>{});
  const [p, setProgress] = useState(0);
  const [en, setEn] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const [drawn,setDrawn]=useState(false);
  const [detail, setDetail] = useState<number|null>(null);
  const model=useLab(en);
  const active = cuts.filter(c=>p>=c).length;
  const wipe = reduced ? null : sceneWipe(p);
  const labels = en ? ["Home","About me","Experience","Projects","AI Lab","Contact"] : ["Ana sayfa","Hakkımda","Deneyim","Projeler","AI Lab","İletişim"];
  const scenes = en ? [
    ["Software developer · Ankara","Yağız","Özdemir.","I’m a software developer with a background in IT support. My current focus is AI engineering."],
    ["About me","Code and","curiosity.","Working in IT taught me to ask where people get stuck. That question guides how I design interfaces, from DeskFlow’s support tickets to the controls in my Roblox game."],
    ["My background","Experience","& education.","At Bilkent Kurumsal Çözümler, I helped people use Zirve accounting software. I also studied front-end development at BilgeAdam."],
    ["Selected work","My projects.","","Explore WebScope, a service desk and a Roblox game."],
    ["Interactive experiments","AI Lab","","Ask about my work or pick a sample ticket to see how k-NN predicts its priority."],
    ["Contact","Say hi.","","If you have a question or just want to say hello, drop me a line."]
  ] : [
    ["Yazılım geliştirici · Ankara","Yağız","Özdemir.","IT destek deneyimi olan bir yazılımcıyım. Şu an odağım yapay zekâ mühendisliği."],
    ["Hakkımda","Kod ve","merak.","Teknik destek bana önce kullanıcının nerede takıldığını sormayı öğretti. DeskFlow’da bir destek talebinin nasıl açılacağını da Roblox oyunumda bir robotun nasıl yönetileceğini de böyle düşünüyorum."],
    ["Yolculuğum","Deneyim","ve eğitim.","Bilkent Kurumsal Çözümler’de Zirve kullanıcılarına yazılım desteği verdim. BilgeAdam’da front-end geliştirme eğitimi aldım."],
    ["Seçili çalışmalar","Projelerim.","","Web analizi, teknik destek ve oyun geliştirme üzerine üç projem."],
    ["İnteraktif deneyler","AI Lab","","Asistana beni sor ya da bir destek talebi seçip k-NN modelinin öncelik tahminini gör."],
    ["İletişim","Selam ver.","","Bir şey sormak ya da sadece tanışmak istersen bana yazabilirsin."]
  ];
  useEffect(()=>{ document.documentElement.lang = en ? "en" : "tr"; },[en]);
  useEffect(()=>{
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = ()=>setReduced(media.matches);
    sync();
    media.addEventListener("change",sync);
    const gl = document.createElement("canvas").getContext("webgl2");
    setWebgl(!!gl);
    if(!gl)setDrawn(true);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ()=>media.removeEventListener("change",sync);
  },[]);
  useEffect(()=>{
    if(reduced){
      go.current = i=>document.getElementById("scene-"+i)?.scrollIntoView();
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({lerp:.12,autoRaf:true});
    lenis.on("scroll",ScrollTrigger.update);
    const state = {value:0};
    const animation = gsap.to(state,{value:1,ease:"none",onUpdate:()=>setProgress(state.value),
      scrollTrigger:{trigger:stage.current,start:"top top",end:()=>"+="+innerHeight*last,pin:true,scrub:.32,invalidateOnRefresh:true}
    });
    const trigger = animation.scrollTrigger!;
    go.current = i=>lenis.scrollTo(trigger.start+(trigger.end-trigger.start)*stops[i],{duration:.85});
    function key(e:KeyboardEvent){
      if(e.defaultPrevented || document.querySelector("dialog[open]") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if(e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable=true]"))return;
      const at = cuts.filter(c=>state.value>=c).length;
      const keys:Record<string,number>={ArrowDown:at+1,ArrowUp:at-1,PageDown:at+1,PageUp:at-1,Home:0,End:last};
      if(!(e.key in keys)) return;
      e.preventDefault();
      go.current(Math.max(0,Math.min(last,keys[e.key])));
    }
    window.addEventListener("keydown",key);
    return ()=>{window.removeEventListener("keydown",key);trigger.kill();animation.kill();lenis.destroy();};
  },[reduced]);
  function show(i:number){setDetail(i);}
  useEffect(()=>{
    if(detail===null)return;
    const el=modal.current!;
    if(!el.open)el.showModal();
    el.scrollTop=0;
  },[detail]);
  return <main className={"lf-experience"+(reduced?" lf-reduced":"")} data-phase={active} style={{"--progress":p,"--scene-travel":wipe?Math.abs(sceneOffset(p,active)):0,"--scene-edge":wipe?.edge} as React.CSSProperties}>
    <Intro ready={drawn} reduced={reduced}/>
    <section ref={stage} className="lf-stage">
      <div className="lf-tide" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          {Array.from({length:28},(_,n)=><path key={n} strokeWidth={n%7===0?1.3:.65}
            d={`M -80 ${675+n*9} C 330 ${1020-n*13}, 570 ${255+n*21}, 950 ${392+n*11} S 1300 ${210+n*15}, 1600 ${55+n*7}`}/>)}
        </svg>
      </div>
      <div className="lf-world" aria-hidden="true">{webgl && !reduced && <LiquidWorld model={model} progress={p} reducedMotion={detail!==null} onReady={()=>setDrawn(true)}/>}</div>
      <header className="lf-header">
        <button className="lf-brand" aria-label={en?"Yağız Özdemir · Home":"Yağız Özdemir · Ana sayfa"} onClick={()=>go.current(0)}>
          <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/y.svg"} alt="" width="40" height="40"/>
          <span>yagozdemir</span>
        </button>
        <LocalTime/>
        <Terminal en={en} projects={projects} mail={mail} github={github} jump={i=>i<0?show(i):go.current(i)}/>
        <button className="lf-language" onClick={()=>setEn(!en)}
          aria-label={en?"EN · Switch to Turkish":"TR · İngilizceye geç"}
          title={en?"Switch to Turkish":"İngilizceye geç"}>{en?"EN":"TR"}</button>
      </header>
      <nav className="lf-nav" aria-label={en?"Scenes":"Sahneler"}>{labels.map((label,i)=>
        <button key={i} onClick={()=>go.current(i)} aria-current={!reduced && active===i?"step":undefined}>
          <span className="scene-index" aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
          <span className="scene-label">{label}</span>
        </button>)}</nav>
      {scenes.map(([tag,a,b,desc],i)=>{
        const upcoming = wipe?.index===i-1;
        const outgoing = wipe?.index===i;
        const visible = reduced || i===active || upcoming || outgoing;
        const interactive = reduced || i===active;
        const offset = sceneOffset(p,i);
        const Title = i===0?"h1":"h2";
        const clipPath = wipe&&outgoing ? `inset(0 0 0 ${wipe.edge})` :
          wipe&&upcoming ? `inset(0 calc(100% - ${wipe.edge}) 0 0)` : undefined;
        return <div className="lf-frame" key={i} data-active={interactive} inert={!interactive} hidden={!visible} style={{clipPath}}>
          <article className="lf-copy" id={"scene-"+i} data-phase={i} style={reduced?undefined:{"--scene-offset":offset,"--scene-distance":Math.abs(offset)} as React.CSSProperties}>
            <p className="lf-eyebrow">{i===last && <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/y.svg"} alt="" width="34" height="34"/>}{tag}</p>
            <Title className="lf-title"><span>{a}</span>{b && <>{" "}<span>{b}</span></>}</Title>
            <p className="lf-description">{desc}</p>
            {i===0 && <div className="lf-links hero-actions">
              <button type="button" className="hero-projects" onClick={event=>{
                if(event.detail===0 && !reduced)stage.current?.querySelector<HTMLButtonElement>(".lf-nav button:nth-child(4)")?.focus({preventScroll:true});
                go.current(3);
              }}>{en?"Explore projects":"Projelerimi keşfet"}</button>
              <Profiles/>
            </div>}
            {i===1 && <div className="lf-links exploration">
              <button onClick={()=>show(-3)}>{en?"Skills":"Yeteneklerim"} ↗</button>
            </div>}
            {i===2 && <div className="lf-links"><button onClick={()=>show(-1)}>{en?"View timeline":"Geçmişimi incele"} ↗</button></div>}
            {i===3 && <><div className="lf-project-rail">{projects.map((title,j)=>
              <button className="lf-project-card" key={title} aria-haspopup="dialog" onClick={()=>show(j)}>
                <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/projects/"+covers[j]} alt=""/>
                <span className="project-label"><strong>{title}</strong><small>{projectNotes[en?"en":"tr"][j]}</small></span>
                <span className="project-arrow" aria-hidden="true">↗</span>
              </button>)}</div>
              <button className="repo-link" onClick={()=>show(-4)}>{en?"GitHub activity":"GitHub hareketleri"} ↗</button></>}
            {i===4 && <QuickLab model={model} open={()=>show(-2)} chat={()=>show(-5)}/>}
            {i===last && <div className="lf-links lf-contact"><a href={"mailto:"+mail}>{mail} ↗</a><Profiles/><CopyMail en={en} mail={mail}/></div>}
          </article>
        </div>;
      })}
    </section>
    <dialog className={detail!==null && detail>=0?"project-view":detail===-2?"lab-view":detail===-5?"chat-view":""} ref={modal} data-lenis-prevent="" aria-labelledby="detail-title" onClose={()=>setDetail(null)} onClick={e=>{if(e.target===modal.current)modal.current.close();}}>
      <div className="lf-detail">
        <button className="lf-close" aria-label={en?"Close":"Kapat"} onClick={()=>modal.current?.close()}>×</button>
        {detail===null?null:detail===-5?<Chat en={en} profile={{mail,github,linkedin}}/>:detail===-2?<Lab model={model}/>:detail===-3?<Skills en={en}/>:detail===-4?<Activity en={en}/>:
        detail===-1 ? <><h2 id="detail-title">{en?"Experience & education":"Deneyim ve eğitim"}</h2>
        <dl>{[
          ["05.2025 – 07.2025","Bilkent Kurumsal Çözümler · Zirve",en?"Call centre operator · Software support":"Çağrı merkezi operatörü · Yazılım desteği"],
          ["03.2022 – 06.2023","Tepe İnşaat Sanayi A.Ş.",en?"Accounting and office assistant":"Muhasebe ve ofis elemanı"],
          ["06.2021 – 02.2022","Tepe İnşaat Sanayi A.Ş.",en?"Accounting intern":"Muhasebe stajyeri"],
          ["09.2023","BilgeAdam Akademi",en?"Front-end development · 200 hours":"Front-end geliştirme · 200 saat"],
          ["2019 – 2023","Etimesgut Şehit Salih Helvacı Ticaret Mesleki ve Teknik Anadolu Lisesi",en?"Accounting and finance":"Muhasebe ve finans"]
        ].map(([date,name,role])=><div key={date}><dt>{date} · {name}</dt><dd>{role}</dd></div>)}</dl></> :
        <Showcase key={detail} i={detail} en={en} title={projects[detail]} cover={covers[detail]} stack={stacks[detail]}
          next={()=>{setDetail((detail+1)%projects.length);modal.current?.scrollTo(0,0);modal.current?.querySelector("button")?.focus();}}/>}
      </div>
    </dialog>
  </main>;
}
