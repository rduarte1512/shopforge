'use client';

import PlanComparison from '@/components/dashboard/PlanComparison';
import { useState } from 'react';
import ForgeTokenWallet from '@/components/dashboard/ForgeTokenWallet';
import { effectiveForgePlan, tokenFormat } from '@/lib/plans';
import { Check, Zap, Star, Crown, Rocket, Building2, ShieldCheck, ArrowRight, Sparkles, Globe, Headphones, BarChart3, BadgePercent, CreditCard, LockKeyhole } from 'lucide-react';
import { SUBSCRIPTION_PLANS, SubscriptionTier } from '@/lib/store';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';

export default function SubscriptionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const currentPlan = effectiveForgePlan(user?.subscriptionTier, user?.subscriptionStatus);
  const currentRank = SUBSCRIPTION_PLANS.findIndex(p => p.id === currentPlan.id);
  const handleSelectPlan = (tier: SubscriptionTier) => {
    if (!user || loading || tier === currentPlan.id) return;
    router.push(`/dashboard/subscription/checkout?plan=${tier}&billing=${billingCycle}`);
  };

  const getIcon = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'STARTER': return <Rocket className="w-6 h-6" />;
      case 'GROWTH': return <Zap className="w-6 h-6" />;
      case 'PRO': return <Star className="w-6 h-6" />;
      case 'BUSINESS': return <Building2 className="w-6 h-6" />;
      case 'ENTERPRISE': return <Crown className="w-6 h-6" />;
      default: return <Rocket className="w-6 h-6" />;
    }
  };

  const getColors = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'STARTER': return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/10';
      case 'GROWTH': return 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-400/20';
      case 'PRO': return 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-400/20';
      case 'BUSINESS': return 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-400/20';
      case 'ENTERPRISE': return 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-400/20';
      default: return 'bg-gray-50 text-gray-600 border-gray-100 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/10';
    }
  };

  return (
    <div className="relative max-w-7xl mx-auto px-4 py-10 space-y-14 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-emerald-200/30 dark:bg-emerald-500/12 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-40 right-0 w-72 h-72 bg-blue-200/30 dark:bg-blue-500/12 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative bg-slate-950 rounded-[44px] p-8 md:p-14 text-white overflow-hidden shadow-2xl shadow-slate-200/70 dark:shadow-black/60 border border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.28),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.18),transparent_30%)]" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-emerald-300 border border-white/10 backdrop-blur-md"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-black uppercase tracking-widest">Planos flexíveis ShopForge</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-[950] tracking-tight leading-[1.02]"
            >
              Desbloqueia as ferramentas certas para vender mais.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-slate-300 font-medium max-w-2xl leading-relaxed"
            >
              Escolhe o plano certo para o teu negócio. Confirma a alteração no ShopForge e começa a usar as novas funcionalidades de imediato.
            </motion.p>

            <div className="flex flex-wrap gap-3 pt-2">
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-sm font-bold text-slate-200">
                <CreditCard className="w-4 h-4 text-emerald-300" />
                Sem cobrança nesta fase
              </div>
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-sm font-bold text-slate-200">
                <LockKeyhole className="w-4 h-4 text-emerald-300" />
                Ativação imediata
              </div>
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-sm font-bold text-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                Cancela quando quiseres
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-4 bg-white/10 border border-white/10 backdrop-blur-xl rounded-[32px] p-6 space-y-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center">
                <BadgePercent className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-300 font-bold">Preços de referência</p>
                <p className="text-xl font-black">Poupa 20% no anual</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-950/60 rounded-2xl p-2 border border-white/10">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`py-3 rounded-xl font-black text-sm transition-all border-none cursor-pointer ${billingCycle === 'monthly' ? 'bg-white text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Mensal
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`py-3 rounded-xl font-black text-sm transition-all border-none cursor-pointer ${billingCycle === 'yearly' ? 'bg-emerald-400 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Anual -20%
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Compara os preços mensais e anuais. Nesta fase, a ativação é gratuita e não exige dados de pagamento.
            </p>
          </motion.div>
        </div>
      </div>

      <ForgeTokenWallet history/>
      <PlanComparison/>
      {user && currentPlan.id !== 'STARTER' && <section className="relative flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card-bg p-5"><div><p className="text-xs font-bold uppercase tracking-wider text-text-muted">A tua subscrição</p><p className="mt-1 text-lg font-black text-text-primary">{currentPlan.name}</p><p className="text-sm text-text-secondary">Podes alterar ou cancelar o plano sem eliminar os teus dados.</p></div><button disabled={loading} onClick={() => handleSelectPlan('STARTER')} className="rounded-xl border border-border px-4 py-3 text-sm font-bold text-text-primary hover:bg-gray-100 dark:hover:bg-white/10 disabled:opacity-50">Cancelar subscrição</button></section>}
      <div className="relative grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6">
        {SUBSCRIPTION_PLANS.map((plan, index) => {
          const isCurrent = Boolean(user) && currentPlan.id === plan.id;
          const isPro = plan.id === 'PRO';
          const displayedPrice = billingCycle === 'yearly' ? Math.round(plan.price * 0.8) : plan.price;
          const yearlyTotal = Math.round(plan.price * 12 * 0.8);
          const isFree = plan.id === 'STARTER';

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className={`relative flex flex-col bg-card-bg/92 dark:bg-slate-900/82 backdrop-blur-xl rounded-[34px] p-7 border transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl dark:hover:shadow-black/50 ${
                isPro ? 'border-emerald-400 shadow-xl shadow-emerald-100/60 dark:shadow-emerald-950/30 ring-8 ring-emerald-50 dark:ring-emerald-500/10 z-10' : 'border-border'
              }`}
            >
              {isPro && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-slate-950 dark:bg-emerald-400 text-white dark:text-slate-950 px-5 py-2 rounded-full text-[10px] font-black tracking-widest uppercase shadow-xl whitespace-nowrap">
                  Mais recomendado
                </div>
              )}

              {isCurrent && (
                <div className="absolute top-5 right-5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest border border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-400/20">
                  Atual
                </div>
              )}

              <div className="space-y-6 flex-1">
                <div className="space-y-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${getColors(plan.id)}`}>
                    {getIcon(plan.id)}
                  </div>
                  <div>
                    <h3 className="text-xl font-[900] text-text-primary">{plan.name}</h3>
                    <p className="text-xs text-text-muted font-semibold mt-1 leading-relaxed">{plan.description}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-text-primary">€{displayedPrice}</span>
                    <span className="text-text-muted text-sm font-black">/mês</span>
                  </div>
                  {billingCycle === 'yearly' && !isFree && (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-300 font-black">Preço de referência: €{yearlyTotal}/ano</p>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">ForgePilot IA</p><p className="mt-1 text-lg font-black">{tokenFormat(plan.tokens)} tokens</p><p className="text-xs text-text-muted">por mês, todas as lojas</p></div>
                <div className="space-y-4 pt-4 border-t border-border">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="mt-0.5 bg-emerald-500 rounded-full p-0.5 flex-shrink-0 shadow-sm shadow-emerald-500/20">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-xs font-bold text-text-secondary leading-tight">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleSelectPlan(plan.id)}
                disabled={isCurrent || loading || !user}
                className={`w-full mt-8 py-4 rounded-2xl font-black text-[14px] transition-all flex items-center justify-center gap-2 border-none cursor-pointer group ${
                  isCurrent
                    ? 'bg-gray-100 text-text-muted cursor-not-allowed dark:bg-white/[0.06]'
                    : isFree
                    ? 'bg-gray-100 text-text-primary hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20'
                    : isPro
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 dark:shadow-emerald-900/40 hover:scale-[1.02] active:scale-95'
                    : 'bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200'
                }`}
              >
                {isCurrent ? 'Plano atual' : isFree ? 'Mudar para Starter' : (
                  <>
                    {index > currentRank ? 'Upgrade para' : 'Downgrade para'} {plan.name}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="relative bg-slate-950 rounded-[44px] p-8 md:p-12 text-white overflow-hidden border border-white/10 shadow-2xl shadow-black/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full -ml-48 -mb-48" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10">
              <Globe className="w-6 h-6 text-emerald-400" />
            </div>
            <h4 className="font-bold text-lg">Presença Global</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Infraestrutura otimizada para carregamento ultra-rápido.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
            </div>
            <h4 className="font-bold text-lg">Segurança Máxima</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Sessão autenticada e alteração de plano validada no servidor.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10">
              <BarChart3 className="w-6 h-6 text-purple-400" />
            </div>
            <h4 className="font-bold text-lg">Data-Driven</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Analytics e dados para escalar decisões comerciais.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10">
              <Headphones className="w-6 h-6 text-amber-400" />
            </div>
            <h4 className="font-bold text-lg">Suporte de Elite</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Ajuda para configurar, vender e otimizar a loja.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
