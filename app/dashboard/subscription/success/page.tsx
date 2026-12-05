'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { effectiveForgePlan, getPlan } from '@/lib/plans';
import { CheckCircle2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

function SuccessContent(){
  const {user,loading}=useAuth();
  const params=useSearchParams();
  const plan=getPlan(params.get('plan'));
  const current=effectiveForgePlan(user?.subscriptionTier,user?.subscriptionStatus);
  if(loading)return <Loader2 className="mx-auto animate-spin text-emerald-500" size={34}/>;
  if(!user||!plan||current.id!==plan.id)return <div className="text-center"><AlertCircle className="mx-auto mb-4 text-amber-500" size={40}/><h1 className="text-2xl font-black">Não foi possível confirmar o plano</h1><Link href="/dashboard/subscription" className="mt-5 inline-block font-bold text-emerald-600">Voltar às subscrições</Link></div>;
  const cancelled=plan.id==='STARTER';
  return <div className="mx-auto max-w-xl rounded-[32px] border border-border bg-card-bg p-8 text-center shadow-lg md:p-12"><div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"><CheckCircle2 size={48}/></div><p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Alteração concluída</p><h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">{cancelled?'Subscrição cancelada':'O teu plano está ativo!'}</h1><p className="mt-4 text-text-secondary">{cancelled?'Voltaste ao plano Starter. Os teus dados continuam na tua conta.':'O plano '+plan.name+' está disponível na tua conta. Já podes utilizar as funcionalidades incluídas.'} Não foi efetuada nenhuma cobrança nesta alteração.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white">Ir para o painel <ArrowRight size={17}/></Link><Link href="/dashboard/subscription" className="rounded-xl border border-border px-5 py-3 font-bold">Ver subscrição</Link></div></div>;
}
export default function SuccessPage(){return <main className="grid min-h-[65vh] place-items-center px-4 py-10"><Suspense fallback={<Loader2 className="animate-spin text-emerald-500" size={34}/>}><SuccessContent/></Suspense></main>;}
