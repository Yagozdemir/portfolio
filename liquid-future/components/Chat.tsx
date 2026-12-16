"use client";

import {useEffect,useRef,useState} from "react";
import {answer,type Reply,type Profile} from "./portfolioAnswers";

export default function Chat({profile,en}:{profile:Profile;en:boolean}){
  const [turns,setTurns]=useState<{question:string;reply:Reply}[]>([]);
  const log=useRef<HTMLDivElement>(null);
  const field=useRef<HTMLInputElement>(null);
  const previous=turns.at(-1)?.reply.topic;
  function ask(raw:string){
    const question=raw.trim();
    if(!question)return;
    const reply=answer(question,en,profile,previous);
    setTurns(old=>[...old.slice(-29),{question,reply}]);
    if(field.current)field.current.value="";
    if(matchMedia("(pointer:fine)").matches)field.current?.focus();
  }
  useEffect(()=>{
    const el=log.current;
    if(el)el.scrollTop=el.scrollHeight;
  },[turns]);
  const listShown=turns.at(-1)?.reply.text.includes("WebScope ·");
  const questions=listShown?["WebScope","DeskFlow","Build a Rescue Robot"]:previous?
    (en?["Which technologies?","Is there a demo?","All projects"]:["Hangi teknolojiler?","Demosu var mı?","Tüm projeler"]):
    (en?["Who is Yağız?","Projects","Experience","Education","Skills","Contact"]:["Yağız kimdir?","Projeleri","Deneyimi","Eğitimi","Yetenekleri","İletişim"]);
  return <div className="chat-box">
    <header>
      <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/y.svg"} alt="" width="42" height="42"/>
      <div><h2 id="detail-title">{en?"Ask about Yağız":"Yağız’a dair"}</h2>
        <small>{en?"Local portfolio assistant":"Yerel portfolyo asistanı"}</small>
      </div>
    </header>
    <div className="chat-log" role="log" ref={log} tabIndex={0} aria-label={en?"Conversation":"Sohbet"}>
      <p>{en?"Hi! I can tell you about Yağız, his projects and his IT background. What would you like to know?":"Selam! Yağız’ın projelerini, eğitimini ve teknik destek deneyimini anlatabilirim. Neyi merak ediyorsun?"}</p>
      {turns.map(({question,reply},i)=><div key={i}>
        <p className="question">{question}</p>
        <p>{reply.text}</p>
        {reply.links?.length ? <div className="chat-actions">{reply.links.map(([label,url])=>
          <a key={url} href={url} target={url.startsWith("https")?"_blank":undefined} rel="noreferrer">{label} ↗</a>)}</div>:null}
      </div>)}
    </div>
    <div className="chat-actions">{questions.map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
    <form onSubmit={e=>{e.preventDefault();ask(field.current!.value);}}>
      <input aria-label={en?"Question":"Sorun"} placeholder={en?"Ask about a project…":"Bir soru yaz…"} autoComplete="off" ref={field} maxLength={360}/>
      <button aria-label={en?"Send":"Gönder"}>↑</button>
    </form>
    <footer><small>{en?"Answers use this portfolio. No messages are sent to a server.":"Yanıtlar portfolyoyla sınırlı. Mesajlar tarayıcında kalır."}</small>
      <button disabled={!turns.length} onClick={()=>setTurns([])}>{en?"Clear":"Temizle"}</button>
    </footer>
  </div>;
}
