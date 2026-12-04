"use client";
import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Play,Film,ShoppingBag} from 'lucide-react';
import Link from 'next/link';

const videoSrc='/media/shopforge-apresentacao.mp4';
const posterSrc='/media/shopforge-capa.jpg';
export default function ProductFilm({href,cta}:{href:string;cta:string}){
 const video=useRef<HTMLVideoElement>(null);
 const [started,setStarted]=useState(false);
 const [failed,setFailed]=useState(false);
 const [ready,setReady]=useState(false);
 useEffect(()=>{const controller=new AbortController();fetch(videoSrc,{method:'HEAD',signal:controller.signal}).then(r=>{if(!r.ok||!r.headers.get('content-type')?.includes('video/'))setFailed(true);else setReady(true);}).catch(e=>{if(e.name!=='AbortError')setFailed(true);});return()=>controller.abort();},[]);
 async function play(){if(!video.current)return;try{await video.current.play();setStarted(true);}catch{setStarted(true);}}
 return <section id="presentation" aria-labelledby="presentation-heading" className="scroll-mt-24 border-y border-[#284637] bg-[#0b1712] py-16 text-[#f3f8f4] sm:py-24">
  <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
   <div className="mx-auto mb-9 max-w-3xl text-center sm:mb-12">
    <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.19em] text-[#a3f5b5]"><Film size={15}/> Descobre a ShopForge</p>
    <h2 id="presentation-heading" className="text-4xl font-semibold leading-[1.05] tracking-[-.055em] sm:text-6xl">Conhece a ShopForge.<br/><span className="text-[#a3f5b5]">Em 30 segundos.</span></h2>
    <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#b8cdbf] sm:text-base">Da primeira ideia à gestão e ao crescimento. Descobre como a ShopForge reúne a tua loja, a inteligência artificial e as ferramentas de marketing num só lugar.</p>
   </div>
   <div className="relative mx-auto max-w-[1000px] overflow-hidden rounded-[20px] border border-[#345b45] bg-[#142e21] shadow-[0_24px_70px_-20px_#000] sm:rounded-[28px]">
    <div className="relative aspect-video overflow-hidden bg-[#0b1712]">
     {ready&&!failed?<><video ref={video} className="absolute inset-0 h-full w-full object-contain" src={videoSrc} poster={posterSrc} preload="none" playsInline controls={started} onPlay={()=>setStarted(true)} onError={()=>setFailed(true)} aria-label="Apresentação de 30 segundos da ShopForge"><track kind="captions" src="/media/shopforge-apresentacao.vtt" srcLang="pt" label="Português" default/></video>
      {!started&&<button type="button" onClick={play} aria-label="Reproduzir apresentação de 30 segundos" className="group absolute inset-0 grid place-items-center bg-black/10 transition hover:bg-black/20 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#a3f5b5]"><span className="grid h-14 w-14 place-items-center rounded-full bg-[#a3f5b5] text-[#10261c] shadow-xl transition motion-safe:group-hover:scale-110 sm:h-20 sm:w-20"><Play size={29} fill="currentColor" className="ml-1"/></span><span className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white sm:bottom-5 sm:right-5">0:30</span></button>}</>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,#204633,#0b1712_75%)] p-4 text-center">
       <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#a3f5b5] text-[#10261c] sm:h-14 sm:w-14"><ShoppingBag size={26}/></span><p className="text-2xl font-bold tracking-tight sm:text-5xl">A tua ideia.<br/><span className="text-[#a3f5b5]">O teu negócio.</span></p>
       {failed?<a href="#demo" className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#a3f5b5] px-4 py-2 text-xs font-semibold text-[#10261c] sm:text-sm">Explorar demonstração <ArrowRight size={16}/></a>:<p className="text-xs text-[#b8cdbf]" role="status">A preparar o leitor…</p>}
     </div>}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#345b45] bg-[#132b20] px-4 py-3 text-xs text-[#b8cdbf] sm:px-6 sm:py-4"><span className="flex items-center gap-2 font-semibold text-[#f3f8f4]"><Film size={15} className="text-[#a3f5b5]"/> Apresentação da plataforma</span><span>30 s · PT · Sem áudio · Dados ilustrativos</span></div>
   </div>
   <div className="mt-8 flex flex-wrap items-center justify-center gap-4"><Link href={href} className="inline-flex items-center gap-2 rounded-xl bg-[#a3f5b5] px-6 py-3 text-sm font-bold text-[#10261c] transition hover:bg-[#c5ffd1]">{cta}<ArrowRight size={17}/></Link><a href="#demo" className="text-sm font-semibold text-[#b8cdbf] underline-offset-4 hover:text-white hover:underline">Explorar demonstração interativa</a></div>
  </div>
 </section>;
}
