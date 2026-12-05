'use client';

import { getStorefrontDataAction } from '@/lib/actions';
import { useParams, useSelectedLayoutSegment } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ShoppingCart } from 'lucide-react';
import { useState, ReactNode, useEffect } from 'react';
import { CartProvider, useCart } from '@/components/CartProvider';
import { StoreAccountWidget } from '@/components/storefront/StoreAccountWidget';
import StoreTrafficTracker, { openStoreTrafficPreferences } from '@/components/storefront/StoreTrafficTracker';

function StoreLayoutInner({ children, store }: { children: ReactNode, store: any }) {
  const { cartCount } = useCart();
  // The storefront homepage owns its themed header and footer (both engines).
  const isHome = useSelectedLayoutSegment() === null;
  const isDark = store.theme === 'dark';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      sessionStorage.setItem('affiliate_ref', ref);
      const url = new URL(window.location.href);
      url.searchParams.delete('ref');
      window.history.replaceState({}, '', url.toString());
    }
  }, [store.id]);

  return (
    <div 
      className={`min-h-screen flex flex-col ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}
      style={isDark ? { '--primary': store.primary_color, color: 'white' } as any : { '--primary': store.primary_color } as any}
    >
      <StoreTrafficTracker storeId={store.id} domain={store.domain} />
      {!isHome && <header className="relative z-40 border-b" style={{ borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-20 py-3 flex items-center justify-between gap-3">
          <Link href={`/s/${store.domain}`} className="min-w-0 truncate text-lg sm:text-2xl font-bold tracking-tight">
            {store.name}
          </Link>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <StoreAccountWidget store={store} accentColor={store.primary_color} />
            <Link href={`/s/${store.domain}/cart`} aria-label="Carrinho" className="relative p-2">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span 
                  className="absolute top-0 right-0 w-5 h-5 flex items-center justify-center rounded-full text-white text-xs font-bold"
                  style={{ backgroundColor: store.primary_color }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>}

      {isHome ? <div className="flex-1">{children}</div> : <main className="flex-1">{children}</main>}

      {!isHome && <footer className="py-12 text-center" style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}` }}>
        <p className="opacity-60 text-sm">© {new Date().getFullYear()} {store.name}. Powered by ShopForge.</p>
        <button type="button" onClick={openStoreTrafficPreferences} className="mt-3 text-xs underline underline-offset-4 opacity-60 hover:opacity-100">Preferências de privacidade</button>
      </footer>}
    </div>
  );
}

export default function StoreLayout({ children }: { children: ReactNode }) {
  const params = useParams() as { domain: string };
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchStore() {
      if (!params.domain) {
        setLoading(false);
        return;
      }
      
      try {
        const data = await getStorefrontDataAction(params.domain);
        if (data && data.store) {
          setStore(data.store);
        } else {
          setStore(null);
        }
      } catch (err: any) {
        console.error('Error fetching store:', err?.message || err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchStore();
  }, [params.domain]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!store && !loading) {
    return <>{children}</>;
  }

  return (
    <CartProvider storeId={store.id} storeDomain={store.domain}>
      <StoreLayoutInner store={store}>
         {children}
      </StoreLayoutInner>
    </CartProvider>
  );
}
