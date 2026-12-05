'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import SubscriptionPaymentMethods from '@/components/dashboard/SubscriptionPaymentMethods';
import { PAYMENT_METHODS, type PaymentMethod, type TestCard, EMPTY_TEST_CARD, validTestCard, simulatedSubscriptionTotals, SIMULATED_VAT_PERCENT } from '@/lib/subscription-payment-methods';
import { getPlan, effectiveForgePlan, SUBSCRIPTION_PLANS, tokenFormat } from '@/lib/plans';
import { ArrowLeft, ArrowRight, ShieldCheck, CheckCircle2, Loader2, Sparkles, AlertCircle, UserRound, LockKeyhole, Zap } from 'lucide-react';

const money = (amount: number) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(amount);

function CheckoutContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();
  const plan = getPlan(params.get('plan'));
  const yearly = params.get('billing') === 'yearly';
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod,setPaymentMethod] = useState<PaymentMethod|null>(null);
  const [testCard,setTestCard] = useState<TestCard>({...EMPTY_TEST_CARD});
  const current = effectiveForgePlan(user?.subscriptionTier, user?.subscriptionStatus);
  const cancel = plan?.id === 'STARTER';
  const downgrade = !!plan && SUBSCRIPTION_PLANS.indexOf(plan) < SUBSCRIPTION_PLANS.indexOf(current);
  const same = plan?.id === current.id;
  const cardReady = paymentMethod !== 'card' || validTestCard(testCard);

  if (!plan) return <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card-bg p-8 text-center"><AlertCircle className="mx-auto mb-4 text-amber-500" size={36}/><h1 className="text-2xl font-black">Plano não encontrado</h1><button onClick={() => router.push('/dashboard/subscription')} className="mt-6 rounded-xl bg-slate-950 px-5 py-3 text-white dark:bg-white dark:text-slate-950">Voltar aos planos</button></div>;

  const totals = simulatedSubscriptionTotals(plan.price, yearly && !cancel);

  const confirm = async () => {
    if (processing || loading || !user || same || (!cancel && (!paymentMethod || !cardReady))) return;
    setProcessing(true); setError('');
    try {
      const response = await fetch('/api/subscription/change', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({planId:plan.id, ...(cancel ? {} : {paymentMethod})})});
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'Não foi possível alterar o plano.');
      setTestCard({...EMPTY_TEST_CARD});
      await refreshUser();
      router.replace('/dashboard/subscription/success?plan=' + encodeURIComponent(plan.id));
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível alterar o plano. Tenta novamente.');
      setProcessing(false);
    }
  };

  return <main className="mx-auto max-w-6xl space-y-7 px-4 py-8 md:py-12">
    <button disabled={processing} onClick={() => router.push('/dashboard/subscription')} className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-text-primary disabled:opacity-50"><ArrowLeft size={17}/> Voltar aos planos</button>
    <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-text-muted"><span className="flex items-center gap-2"><CheckCircle2 className="text-emerald-500" size={17}/> Plano escolhido</span><span className="h-px w-8 bg-border"/><span className="text-emerald-600 dark:text-emerald-400">02 · Confirmação</span></div>
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div className="space-y-5">
        <section className="relative overflow-hidden rounded-[30px] bg-slate-950 p-7 text-white md:p-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/25 blur-3xl"/>
          <div className="relative"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-300"><Sparkles size={15}/> ShopForge</div><h1 className="text-3xl font-black tracking-tight md:text-5xl">{cancel?'Cancelar subscrição':downgrade?'Alterar o teu plano':'Desbloqueia o teu próximo nível'}</h1><p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 md:text-base">{cancel?'Confirma o regresso ao Starter. Os teus dados são mantidos, mas aplicam-se os limites e funcionalidades do plano gratuito.':'Confirma a tua escolha e acede imediatamente às funcionalidades do plano na tua conta.'}</p></div>
        </section>
        <section className="rounded-3xl border border-border bg-card-bg p-6 md:p-8">
          <h2 className="text-lg font-black">A tua conta</h2><p className="mt-1 text-sm text-text-muted">A alteração aplica-se apenas à conta autenticada.</p>
          <div className="mt-5 flex items-center gap-4 rounded-2xl border border-border p-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><UserRound size={23}/></div><div className="min-w-0"><p className="truncate font-bold">{user?.name || 'A carregar conta...'}</p><p className="truncate text-sm text-text-muted">{user?.email}</p></div><LockKeyhole className="ml-auto shrink-0 text-text-muted" size={18}/></div>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-gray-100 p-4 dark:bg-white/5"><div><p className="text-xs text-text-muted">Plano atual</p><p className="font-bold">{current.name}</p></div><ArrowRight className="text-text-muted" size={20}/><div className="text-right"><p className="text-xs text-text-muted">Novo plano</p><p className="font-bold text-emerald-600 dark:text-emerald-400">{plan.name}</p></div></div>
          {downgrade && <p className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-sm text-text-secondary">Os limites do novo plano entram em vigor de imediato. O consumo de tokens deste mês é mantido.</p>}
        </section>
        {!cancel && <SubscriptionPaymentMethods value={paymentMethod} onChange={setPaymentMethod} card={testCard} onCardChange={setTestCard} disabled={processing}/>}
        <section className="flex gap-4 rounded-3xl border border-border bg-card-bg p-6"><ShieldCheck className="shrink-0 text-emerald-600" size={25}/><div><h2 className="font-bold">Confirmação sem cobrança</h2><p className="mt-1 text-sm leading-relaxed text-text-secondary">O pagamento é simulado. Os campos do cartão aceitam números de teste e nunca são enviados ao servidor. O plano é ativado sem cobrança.</p></div></section>
      </div>
      <aside className="rounded-[30px] border border-border bg-card-bg p-6 shadow-lg lg:sticky lg:top-24 md:p-8">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-text-muted">Resumo do plano</p><h2 className="mt-2 text-3xl font-black">{plan.name}</h2><p className="mt-2 text-sm leading-relaxed text-text-secondary">{plan.description}</p></div><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><Zap size={24}/></div></div>
        <div className="mt-6 rounded-2xl border border-border p-4"><p className="text-xs text-text-muted">Preço do plano sem IVA ({yearly && !cancel?'anual':'mensal'})</p><p className="mt-1 text-xl font-black">{money(totals.subtotalCents/100)}<span className="ml-1 text-xs font-medium text-text-muted">/{yearly&&!cancel?'ano':'mês'}</span></p><p className="mt-2 text-xs text-text-muted">Sem cobrança nesta fase.</p></div>
        <div className="mt-5 space-y-3"><div className="flex items-center gap-2 text-sm font-bold"><CheckCircle2 className="shrink-0 text-emerald-500" size={17}/>{tokenFormat(plan.tokens)} tokens ForgePilot por mês</div>{plan.features.map(feature=><div key={feature} className="flex items-start gap-2 text-sm text-text-secondary"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={16}/>{feature}</div>)}</div>
        {!cancel && <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm"><span className="text-text-muted">Método escolhido</span><span className="text-right font-bold">{PAYMENT_METHODS.find(method=>method.id===paymentMethod)?.name ?? 'Por selecionar'}</span></div>}
        <div className="my-6 space-y-3 border-t border-border pt-5">
          <div className="flex items-center justify-between gap-3 text-sm"><span className="text-text-muted">Subtotal</span><span className="font-semibold tabular-nums">{money(totals.subtotalCents/100)}</span></div>
          <div className="flex items-center justify-between gap-3 text-sm"><span className="text-text-muted">IVA ({SIMULATED_VAT_PERCENT}%)</span><span className="font-semibold tabular-nums">{money(totals.vatCents/100)}</span></div>
          <div className="flex items-end justify-between gap-3 border-t border-border pt-4"><div><p className="text-sm font-bold">{cancel?'Total':'A pagar agora (simulado)'}</p><p className="mt-1 text-xs text-text-muted">IVA incluído</p></div><p className="text-3xl font-black tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">{money(totals.totalCents/100)}</p></div>
          <p className="text-xs leading-relaxed text-text-muted">IVA de referência de Portugal continental. Nenhum valor será cobrado nesta confirmação.</p>
        </div>
        {error && <p role="alert" className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{error}</p>}
        <button disabled={processing||loading||!user||same||(!cancel&&(!paymentMethod||!cardReady))} onClick={confirm} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-4 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">{processing?<><Loader2 className="animate-spin" size={19}/> A confirmar...</>:same?'Plano já ativo':!cancel&&!paymentMethod?'Seleciona um método':!cancel&&!cardReady?'Completa os dados do cartão de teste':<>{cancel?'Confirmar cancelamento':downgrade?'Confirmar alteração':'Confirmar subscrição'}<ArrowRight size={19}/></>}</button>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-text-muted"><LockKeyhole size={14}/> Alteração associada à tua conta</p>
      </aside>
    </div>
  </main>;
}
export default function CheckoutPage(){return <Suspense fallback={<div className="grid min-h-[50vh] place-items-center"><Loader2 className="animate-spin text-emerald-500" size={32}/></div>}><CheckoutContent/></Suspense>;}
