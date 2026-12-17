"use client";

import {memo,useEffect,useState} from "react";

export default memo(function Intro({ready,reduced}:{ready:boolean;reduced:boolean}){
  const [fonts,setFonts]=useState(false);
  const [played,setPlayed]=useState(false);
  const [done,setDone]=useState(false);
  const [timeout,expire]=useState(false);
  const leaving=timeout||(ready&&fonts&&played);
  useEffect(()=>{
    if(done)return;
    function skip(){setDone(true);}
    if(reduced||window.scrollY>0){skip();return;}
    let mounted=true;
    document.fonts.ready.then(()=>{if(mounted)setFonts(true);});
    // Hydration can miss the logo's animationend event.
    const logo=setTimeout(()=>setPlayed(true),1050);
    const timer=setTimeout(()=>expire(true),2400);
    const finish=setTimeout(skip,3000);
    function handleKey(event:KeyboardEvent){
      if(["Escape","ArrowDown","ArrowUp","PageDown","PageUp","Home","End"].includes(event.key))skip();
    }
    window.addEventListener("keydown",handleKey);
    window.addEventListener("wheel",skip,{passive:true});
    window.addEventListener("touchmove",skip,{passive:true});
    return ()=>{
      mounted=false;
      clearTimeout(logo);clearTimeout(timer);clearTimeout(finish);
      window.removeEventListener("keydown",handleKey);
      window.removeEventListener("wheel",skip);
      window.removeEventListener("touchmove",skip);
    };
  },[done,reduced]);
  if(done||reduced)return null;
  return <div className="intro" data-leaving={leaving}
    onAnimationEnd={e=>{
      if(e.animationName==="inkIn")setPlayed(true);
      if(e.animationName==="liftCurtain")setDone(true);
    }}>
    <svg className="intro-waves" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs><linearGradient id="current"><stop stopColor="#2474ff"/><stop offset=".34" stopColor="#adf2ff"/><stop offset=".5" stopColor="#235fd1"/><stop offset=".69" stopColor="#87ccff"/><stop offset="1" stopColor="#396bfa"/></linearGradient></defs>
      {Array.from({length:32},(_,i)=><path key={i} pathLength="1" stroke="url(#current)"
        strokeOpacity={i%8===0?.82:.32} strokeWidth={i%8===0?1.3:.65}
        style={{animationDelay:(i*12-120)+"ms"}}
        d={`M-40 ${300+i*6} C180 ${-40+11*i} 280 ${570-11*i} 600 300 C900 ${10+11*i} 1020 ${660-12*i} 1240 ${115+i*6}`}/>)}
    </svg>
    <div className="intro-mark">
      <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/y.svg"} width="100" height="100" alt="yagozdemir"/>
      <div className="intro-line" aria-hidden="true"><i/></div>
    </div>
  </div>;
});
