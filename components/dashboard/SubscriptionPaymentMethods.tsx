'use client';

import { useState } from 'react';
import { CreditCard, Wallet, Smartphone, Landmark, CheckCircle2, LockKeyhole, Globe2 } from 'lucide-react';
import { PAYMENT_METHODS, type PaymentMethod, type TestCard, EMPTY_TEST_CARD, TEST_CARDS, testCardPrefix, formatTestNumber, validTestCard } from '@/lib/subscription-payment-methods';

const brands:Record<PaymentMethod,string> = {
 card:'bg-slate-950 text-white',paypal:'bg-[#003087] text-white',apple_pay:'bg-slate-950 text-white',google_pay:'bg-white text-[#4285f4] border border-slate-200',revolut_pay:'bg-slate-950 text-white',sepa:'bg-indigo-100 text-indigo-800',mbway:'bg-red-600 text-white',multibanco:'bg-blue-800 text-white',pix:'bg-teal-100 text-teal-800'
};
const icons = {card:CreditCard,paypal:Wallet,apple_pay:Smartphone,google_pay:Smartphone,revolut_pay:Wallet,sepa:Landmark,mbway:Smartphone,multibanco:Landmark,pix:Globe2};
export default function SubscriptionPaymentMethods({value,onChange,card,onCardChange,disabled=false}:{value:PaymentMethod|null;onChange:(method:PaymentMethod)=>void;card:TestCard;onCardChange:(card:TestCard)=>void;disabled?:boolean}){
 const [numberError,setNumberError]=useState(false);
 const fixture=TEST_CARDS.find(item=>item.number===card.number);
 const update=(field:keyof TestCard,next:string)=>onCardChange({...card,[field]:next});
 const changeNumber=(raw:string)=>{
  const digits=raw.replace(/\s/g,'');
  if(!testCardPrefix(digits)){setNumberError(true);update('number','');return;}
  setNumberError(false);update('number',digits);
 };
 const changeExpiry=(raw:string)=>{
  const digits=raw.replace(/\D/g,'').slice(0,4);
  update('expiry',digits.length>2?digits.slice(0,2)+'/'+digits.slice(2):digits);
 };
 const example=()=>{setNumberError(false);onCardChange({holder:'Cliente Teste',number:TEST_CARDS[0].number,expiry:'12/'+String(new Date().getFullYear()+3).slice(-2),code:'123'});};
 const fieldClass='mt-1.5 block w-full rounded-xl border border-border bg-card-bg px-4 py-3.5 text-sm font-medium text-text-primary outline-none transition placeholder:text-text-muted focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 disabled:opacity-60';
 const chosen=PAYMENT_METHODS.find(method=>method.id===value);
 return <section className="rounded-3xl border border-border bg-card-bg p-6 md:p-8">
  <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Método de pagamento</p><h2 className="mt-2 text-xl font-black">Como preferes pagar?</h2><p className="mt-2 text-sm leading-relaxed text-text-secondary">Seleciona uma opção para continuar. Os pagamentos ainda não estão ativos, pelo que esta escolha não autoriza qualquer cobrança.</p></div><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><Wallet size={22}/></div></div>
  <fieldset disabled={disabled} className="mt-6 min-w-0"><legend className="sr-only">Seleciona o método de pagamento</legend>
   <div className="grid gap-3 sm:grid-cols-2">{PAYMENT_METHODS.map(method=>{const Icon=icons[method.id];const selected=value===method.id;return <label key={method.id} className={'relative flex min-w-0 cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition focus-within:ring-2 focus-within:ring-emerald-500/40 '+(selected?'border-emerald-500 bg-emerald-500/5 ring-1 ring-emerald-500':'border-border hover:border-emerald-500/50')+(disabled?' pointer-events-none opacity-60':'')}>
    <input type="radio" name="payment-method" value={method.id} checked={selected} onChange={()=>{onChange(method.id);onCardChange({...EMPTY_TEST_CARD});setNumberError(false);}} className="sr-only"/>
    <span className={'grid h-10 w-14 shrink-0 place-items-center rounded-lg px-1 text-center text-[10px] font-black '+brands[method.id]}>{method.id==='card'?<Icon size={22}/>:method.mark}</span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-tight">{method.name}</span><span className="mt-1 block text-xs leading-relaxed text-text-muted">{method.description}</span></span>
    {selected?<CheckCircle2 size={18} className="shrink-0 text-emerald-500"/>:<span className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full border border-border"/>}
   </label>})}</div>
  </fieldset>
  {value==='card'&&<div className="mt-6 space-y-5 rounded-2xl border border-border p-4 md:p-5">
   <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">Informações do cartão</h3><div className="flex gap-1.5 text-[10px] font-black"><span className="rounded border border-border px-2 py-1 text-text-primary">VISA</span><span className="rounded border border-border px-2 py-1 text-text-primary">MC</span><span className="rounded border border-border px-2 py-1 text-text-primary">AMEX</span></div></div>
   <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3"><p className="max-w-sm text-xs leading-relaxed text-text-secondary"><strong>Ambiente de simulação.</strong> Usa apenas dados fictícios e os cartões de teste indicados. Não introduzas os dados do teu cartão real.</p><button type="button" disabled={disabled} onClick={example} className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">Preencher exemplo</button></div>
   <div className="relative overflow-hidden rounded-2xl bg-slate-950 p-5 text-white shadow-lg transition"><div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-emerald-500/25 blur-3xl"/><div className="relative flex items-center justify-between"><CreditCard size={26} className="text-emerald-300"/><span className="text-xs font-bold tracking-widest text-slate-300">{fixture?.brand||'SHOPFORGE'}</span></div><div className="relative mt-6 font-mono text-lg tracking-widest">{card.number?formatTestNumber(card.number):'•••• •••• •••• ••••'}</div><div className="relative mt-5 flex items-center justify-between gap-3 text-xs uppercase tracking-wider text-slate-300"><span className="truncate">{card.holder||'Nome do titular'}</span><span className="shrink-0">{card.expiry||'MM/AA'}</span></div></div>
   <fieldset disabled={disabled} className="grid gap-4"><legend className="sr-only">Dados fictícios do cartão</legend>
    <label className="text-xs font-bold">Nome do titular<input autoComplete="off" data-lpignore="true" data-1p-ignore="true" spellCheck={false} value={card.holder} onChange={event=>update('holder',event.target.value.slice(0,60))} placeholder="Nome fictício" className={fieldClass}/></label>
    <div><label className="block text-xs font-bold">Número do cartão<div className="relative"><input inputMode="numeric" autoComplete="off" data-lpignore="true" data-1p-ignore="true" spellCheck={false} aria-invalid={numberError} aria-describedby="test-card-help" value={formatTestNumber(card.number)} onChange={event=>changeNumber(event.target.value)} placeholder="4242 4242 4242 4242" className={fieldClass+' pr-10'}/><CreditCard size={18} className="pointer-events-none absolute right-3 top-4 text-text-muted"/></div></label><p id="test-card-help" className={'mt-2 text-xs '+(numberError?'text-red-600 dark:text-red-300':'text-text-muted')}>{numberError?'Apenas os números de teste indicados são aceites.':'Cartão de teste: 4242 4242 4242 4242. Podes também preencher o exemplo automaticamente.'}</p></div>
    <div className="grid grid-cols-2 gap-3"><label className="text-xs font-bold">Data de validade<input inputMode="numeric" autoComplete="off" data-lpignore="true" data-1p-ignore="true" value={card.expiry} onChange={event=>changeExpiry(event.target.value)} placeholder="MM/AA" className={fieldClass}/></label><label className="text-xs font-bold">Código de segurança<input type="password" inputMode="numeric" autoComplete="off" data-lpignore="true" data-1p-ignore="true" value={card.code} onChange={event=>update('code',event.target.value.replace(/\D/g,'').slice(0,fixture?.codeLength||3))} placeholder="123" className={fieldClass}/></label></div>
   </fieldset>
   <div aria-live="polite" className="flex items-center gap-2 text-xs font-semibold">{validTestCard(card)?<><CheckCircle2 size={16} className="text-emerald-500"/> Dados de teste completos</>:<><LockKeyhole size={15} className="text-text-muted"/> Completa os campos com dados de teste válidos</>}</div>
  </div>}
  {chosen&&value!=='card'&&<div className="mt-5 flex items-start gap-3 rounded-xl bg-gray-100 p-4 dark:bg-white/5"><LockKeyhole className="mt-0.5 shrink-0 text-text-muted" size={18}/><div><p className="text-sm font-bold">{chosen.name} selecionado</p><p className="mt-1 text-xs leading-relaxed text-text-muted">A confirmação simula este método sem ligação ao fornecedor nem cobrança. Não introduzas credenciais reais.</p></div></div>}
 </section>;
}
