"use client";

import {useEffect,useRef,useState} from "react";

export function LocalTime(){
  const [time,setTime]=useState("");
  useEffect(()=>{
    const format=new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit"});
    const update=()=>setTime(format.format(new Date()));
    update();
    const id=setInterval(update,10000);
    return ()=>clearInterval(id);
  },[]);
  return <span className="local-time">Ankara · {time}</span>;
}

export function CopyMail({mail,en}:{mail:string;en:boolean}){
  const [result,setResult]=useState("");
  useEffect(()=>{
    if(!result)return;
    const id=setTimeout(()=>setResult(""),2600);
    return ()=>clearTimeout(id);
  },[result]);
  return <button className="copy-mail" aria-live="polite" onClick={async()=>{
    try{await navigator.clipboard.writeText(mail);setResult(en?"Copied ✓":"Kopyalandı ✓");}
    catch{window.prompt(en?"Copy address":"Adresi kopyala",mail);}
  }}>{result||(en?"Copy email":"E-postayı kopyala")}</button>;
}

type TerminalProps={en:boolean; mail:string; github:string; projects:string[]; jump:(i:number)=>void};
export function Terminal({en,mail,github,projects,jump}:TerminalProps){
  const dialog=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const log=useRef<HTMLDivElement>(null);
  const [history,setHistory]=useState<string[]>(["whoami"]);
  const index=useRef(1);
  function toggle(){
    const el=dialog.current!;
    if(el.open){el.close();return;}
    if(document.querySelector("dialog[open]"))return;
    el.showModal();
    input.current?.focus();
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==="~"||e.key==="`"||e.code==="Backquote"){
        e.preventDefault();toggle();
      }
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;},[history]);
  const commands=["help","whoami","skills","lab","chat","projects","contact","github","activity","clear","exit"];
  function execute(raw:string){
    const cmd=raw.trim().toLowerCase();
    if(input.current){input.current.value="";input.current.focus();}
    if(!cmd)return;
    if(cmd==="exit"){dialog.current?.close();return;}
    const next=cmd==="clear"?[]:[...history.slice(-29),cmd];
    index.current=next.length;
    setHistory(next);
  }
  function goto(i:number){dialog.current?.close();jump(i);}
  function output(cmd:string){
    switch(cmd){
      case "help":return commands.join("  ·  ");
      case "whoami":return en?"Yağız Özdemir · Ankara\nSoftware developer studying AI engineering.":"Yağız Özdemir · Ankara\nYazılım geliştiriciyim. Yapay zekâ mühendisliği eğitimi alıyorum.";
      case "skills":return <button onClick={()=>goto(-3)}>JavaScript · TypeScript · Node.js · Luau · IT Support ↗</button>;
      case "lab":return <button onClick={()=>goto(4)}>AI Lab · k-NN ↗</button>;
      case "chat":return <button onClick={()=>goto(-5)}>{en?"Start chat":"Sohbet et"} ↗</button>;
      case "activity":return <button onClick={()=>goto(-4)}>GitHub · {en?"Recent activity":"Son çalışmalarım"} ↗</button>;
      case "projects":return <button onClick={()=>goto(3)}>{projects.join(" · ")} ↗</button>;
      case "contact":return <a href={"mailto:"+mail}>{mail} ↗</a>;
      case "github":return <a href={github}>github.com/Yagozdemir ↗</a>;
      case "y.":return "01011001 · Merhaba, dünya!";
      default:return en?"Unknown command. Try help.":"Böyle bir komut yok. help yazabilirsin.";
    }
  }
  return <>
    <button className="terminal-trigger" aria-haspopup="dialog" onClick={toggle} title="Terminal (~)"><b aria-hidden="true">&gt;_</b> Terminal</button>
    <dialog className="terminal" ref={dialog} data-lenis-prevent="" aria-label="Terminal" onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
      <div>
        <header>yagiz@portfolio <span>~/</span><button className="lf-close" aria-label={en?"Close":"Kapat"} onClick={toggle}>×</button></header>
        <div className="terminal-log" ref={log} role="log">
          {history.map((cmd,i)=><div key={i}><b>❯ {cmd}</b><div>{output(cmd)}</div></div>)}
        </div>
        <form onSubmit={e=>{e.preventDefault();execute(input.current!.value);}}>
          <span>❯</span><input ref={input} autoCapitalize="none" autoComplete="off" spellCheck={false} maxLength={90}
            aria-label={en?"Command":"Komut"} placeholder={en?"Type help":"help yaz"} onKeyDown={e=>{
              if(!["ArrowUp","ArrowDown"].includes(e.key))return;
              e.preventDefault();
              index.current=Math.max(0,Math.min(history.length,index.current+(e.key==="ArrowUp"?-1:1)));
              e.currentTarget.value=history[index.current]??"";
            }}/>
          <button aria-label={en?"Run":"Çalıştır"}>↵</button>
        </form>
        <div className="terminal-keys">{commands.map(cmd=><button key={cmd} onClick={()=>execute(cmd)}>{cmd}</button>)}</div>
      </div>
    </dialog>
  </>;
}
