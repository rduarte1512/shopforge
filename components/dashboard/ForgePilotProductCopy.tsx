'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Loader2, Search, Sparkles } from 'lucide-react';
import { applyForgePilotProductAction, previewForgePilotProductAction, searchForgePilotProductsAction } from '@/lib/forgepilot-product-actions';
import { FORGE_TOKEN_COSTS } from '@/lib/plans';

type Product = { id: string; name: string };
type Preview = Extract<Awaited<ReturnType<typeof previewForgePilotProductAction>>, { ok: true }>['value'];
type Applied = Extract<Awaited<ReturnType<typeof applyForgePilotProductAction>>, { ok: true }>['value'];

function CopyBlock({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-bg-main p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-text-muted">{label}</p>
      <h3 className="mt-2 break-words text-base font-black">{title || 'Sem título'}</h3>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm text-text-secondary">{description || 'Sem descrição.'}</p>
    </div>
  );
}

export default function ForgePilotProductCopy({ storeId, initialProducts }: { storeId: string; initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState(initialProducts[0]?.id || '');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState<'search' | 'generate' | 'apply' | null>(null);
  const [error, setError] = useState('');
  const pending = useRef(false);

  async function run(kind: NonNullable<typeof busy>, work: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(kind);
    setError('');
    try {
      await work();
    } catch (reason) {
      setError(reason instanceof Error && !/An error occurred in the Server Components render/i.test(reason.message)
        ? reason.message : 'Não foi possível concluir. Tenta novamente.');
    } finally {
      pending.current = false;
      setBusy(null);
    }
  }

  function clearDraft() {
    setPreview(null);
    setApplied(null);
    setConfirmed(false);
    setError('');
  }

  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run('search', async () => {
      const response = await searchForgePilotProductsAction(storeId, search);
      if (!response.ok) throw Error(response.message);
      const results = response.value;
      clearDraft();
      setProducts(results);
      setProductId(results[0]?.id || '');
    });
  }

  function generate() {
    if (!productId) return;
    void run('generate', async () => {
      clearDraft();
      const response = await previewForgePilotProductAction(storeId, productId);
      if (!response.ok) throw Error(response.message);
      setPreview(response.value);
    });
  }

  function apply() {
    if (!preview || !confirmed) return;
    void run('apply', async () => {
      const response = await applyForgePilotProductAction(storeId, preview.confirmation);
      if (!response.ok) throw Error(response.message);
      const updated = response.value;
      setApplied(updated);
      setProducts(list => list.map(product => product.id === updated.id ? { ...product, name: updated.title } : product));
      setPreview(null);
      setConfirmed(false);
    });
  }

  return (
    <section className="space-y-5 rounded-[1.5rem] border border-border bg-card-bg p-5 sm:p-6">
      <div>
        <p className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300"><Sparkles className="h-4 w-4" aria-hidden="true" /> ForgePilot · Catálogo</p>
        <h2 className="mt-2 text-xl font-black">Melhorar uma página de produto</h2>
        <p className="mt-2 text-sm text-text-secondary">Recebe um novo título, uma descrição e uma recomendação prática. Nada é alterado até confirmares.</p>
      </div>
      <form className="flex flex-wrap items-end gap-2" onSubmit={find}>
        <label className="min-w-[12rem] flex-1 text-sm font-bold">
          Encontrar produto
          <input type="search" value={search} maxLength={120} disabled={Boolean(busy)} onChange={event => setSearch(event.target.value)} placeholder="Pesquisar pelo nome" className="mt-1 block w-full rounded-xl border border-border bg-bg-main p-3 font-normal" />
        </label>
        <button type="submit" disabled={Boolean(busy)} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-bold disabled:opacity-50"><Search className="h-4 w-4" aria-hidden="true" /> Pesquisar</button>
      </form>
      {products.length ? (
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-[12rem] flex-1 text-sm font-bold">
            Produto
            <select value={productId} disabled={Boolean(busy)} onChange={event => { setProductId(event.target.value); clearDraft(); }} className="mt-1 block w-full rounded-xl border border-border bg-bg-main p-3 font-normal">
              {products.map(product => <option value={product.id} key={product.id}>{product.name}</option>)}
            </select>
          </label>
          <button type="button" disabled={Boolean(busy) || !productId} onClick={generate} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
            {busy === 'generate' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            {busy === 'generate' ? 'A gerar…' : 'Gerar proposta · ' + FORGE_TOKEN_COSTS.chat + ' tokens'}
          </button>
        </div>
      ) : <p className="text-sm text-text-secondary" role="status">Não há produtos nesta lista. Pesquisa outro nome ou cria um produto no catálogo.</p>}

      {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-text-primary">{error}</p>}
      {preview && (
        <div className="space-y-4 rounded-2xl border border-border p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <CopyBlock label="Antes · atual" title={preview.before.title} description={preview.before.description} />
            <CopyBlock label="Depois · proposta" title={preview.after.title} description={preview.after.description} />
          </div>
          <div className="rounded-xl bg-emerald-500/10 p-3 text-sm">
            <p className="font-bold">Melhoria para fazeres à parte</p>
            <p className="mt-1 break-words text-text-secondary">{preview.after.recommendation}</p>
          </div>
          <label className="flex items-start gap-2 text-sm text-text-secondary">
            <input type="checkbox" className="mt-1 accent-emerald-700" checked={confirmed} disabled={Boolean(busy)} onChange={event => setConfirmed(event.target.checked)} />
            Revisei o texto e confirmo que está correto. Só serão aplicados o título e a descrição.
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!confirmed || Boolean(busy)} onClick={apply} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
              {busy === 'apply' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {busy === 'apply' ? 'A aplicar…' : 'Confirmar e aplicar'}
            </button>
            <button type="button" disabled={Boolean(busy)} onClick={clearDraft} className="rounded-xl border border-border px-4 py-3 text-sm font-bold disabled:opacity-50">Descartar</button>
          </div>
        </div>
      )}
      {applied && (
        <p role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Título e descrição atualizados.
          {applied.path && <a className="inline-flex items-center gap-1 font-bold underline" href={applied.path} target="_blank" rel="noreferrer">Abrir página <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>}
        </p>
      )}
    </section>
  );
}
