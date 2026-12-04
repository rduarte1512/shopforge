"use client";
import {useEffect,useRef,useState} from 'react';
import {Volume2,VolumeX} from 'lucide-react';

const preference='shopforge-landing-music';
const source='/media/shopforge-ambient.wav';

export default function LandingMusic(){
 const audio=useRef<HTMLAudioElement>(null);
 const requested=useRef(false);
 const blocked=useRef(false);
 const pending=useRef(false);
 const [enabled,setEnabled]=useState(false);
 const [playing,setPlaying]=useState(false);
 const [unavailable,setUnavailable]=useState(false);

 function remember(value:string){try{sessionStorage.setItem(preference,value);}catch{}}
 function videoPlaying(){return Array.from(document.querySelectorAll<HTMLVideoElement>('#presentation video')).some(v=>!v.paused&&!v.ended);}
 async function resume(){
  const el=audio.current;
  if(!el||!requested.current||pending.current||document.hidden||videoPlaying()||!el.paused)return;
  pending.current=true;
  try{
   el.volume=.32;
   await el.play();
   if(!requested.current||document.hidden||videoPlaying())el.pause();
   else blocked.current=false;
  }catch(error){
   if(requested.current&&!document.hidden&&!videoPlaying()){
    blocked.current=true;
    requested.current=false;setEnabled(false);
    if(error instanceof DOMException&&error.name==='NotSupportedError')setUnavailable(true);
   }
  }finally{pending.current=false;}
 }
 function toggle(){
  if(requested.current){
   requested.current=false;setEnabled(false);remember('off');audio.current?.pause();
  }else{
   requested.current=true;blocked.current=false;setEnabled(true);remember('on');
   if(audio.current?.error)audio.current.load();
   setUnavailable(false);void resume();
  }
 }
 useEffect(()=>{
  let allow=true;try{allow=sessionStorage.getItem(preference)!=='off';}catch{}
  requested.current=allow;setEnabled(allow);if(allow)void resume();
  const visibility=()=>{if(document.hidden)audio.current?.pause();else if(!blocked.current)void resume();};
  const media=(event:Event)=>{
   if(!(event.target instanceof HTMLVideoElement)||!event.target.closest('#presentation'))return;
   if(event.type==='play')audio.current?.pause();else if(!blocked.current)void resume();
  };
  document.addEventListener('visibilitychange',visibility);
  document.addEventListener('play',media,true);
  document.addEventListener('pause',media,true);
  document.addEventListener('ended',media,true);
  const el=audio.current;
  return()=>{requested.current=false;el?.pause();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('play',media,true);document.removeEventListener('pause',media,true);document.removeEventListener('ended',media,true);};
  // This effect owns the audio element for the landing page lifetime.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);

 const label=enabled?'Desligar música ambiente':unavailable?'Tentar reproduzir música ambiente':'Ligar música ambiente';
 return <div className="relative shrink-0">
  <audio ref={audio} src={source} loop preload="none" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{requested.current=false;setEnabled(false);setPlaying(false);setUnavailable(true);}}/>
  <button type="button" onClick={toggle} aria-label={label} aria-pressed={enabled} title={label} className={'group relative flex h-10 w-10 items-center justify-center gap-2 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--sf-ca3f5b5,#a3f5b5)] 2xl:w-auto 2xl:px-3 '+(enabled?'border-[color:var(--sf-ca3f5b5,#a3f5b5)]/40 bg-white/10 text-[color:var(--sf-ca3f5b5,#a3f5b5)]':'border-white/15 text-[color:var(--sf-cb9cebf,#b9cebf)] hover:bg-white/10 hover:text-white')}>
   {enabled?<Volume2 size={17} strokeWidth={1.8}/>:<VolumeX size={17} strokeWidth={1.8}/>}
   <span className="hidden text-[11px] font-medium 2xl:inline">Som</span>
   {playing&&<span aria-hidden="true" className="flex h-3 items-center gap-[2px]"><span className="h-2 w-[2px] rounded-full bg-current motion-safe:animate-pulse"/><span className="h-3 w-[2px] rounded-full bg-current motion-safe:animate-pulse [animation-delay:150ms]"/><span className="h-1.5 w-[2px] rounded-full bg-current motion-safe:animate-pulse [animation-delay:300ms]"/></span>}
  </button>
 </div>;
}
