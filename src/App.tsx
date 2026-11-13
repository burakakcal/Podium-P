import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, INITIAL_ADMIN_SETTINGS } from './data';
import { Product, SelectedConfig, QuoteItem, QuoteRequest } from './types';

// Components
import ProductConfigurator from './components/ProductConfigurator';
import QuoteCheckout from './components/QuoteCheckout';

import { ShoppingBag } from 'lucide-react';

export default function App() {
  // Navigation & View state
  const [currentView, setCurrentView] = useState<'configurator' | 'checkout'>('configurator');
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]); // Default to H2 Deluxe

  // Operational state
  const [quoteCart, setQuoteCart] = useState<QuoteItem[]>([]);
  const [quotesLog, setQuotesLog] = useState<QuoteRequest[]>([]);

  // Page title / SEO alignment
  useEffect(() => {
    document.title = `${selectedProduct.name} Customizer | Podium Pros Canada`;
  }, [selectedProduct]);

  // Handle adding configuration to the quote list
  const handleAddToQuote = (config: SelectedConfig, qty: number) => {
    const newItem: QuoteItem = {
      id: `cart-item-${Date.now()}`,
      config,
      quantity: qty
    };
    setQuoteCart((prev) => [...prev, newItem]);
    setCurrentView('checkout');
  };

  const handleRemoveCartItem = (itemId: string) => {
    setQuoteCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleClearCart = () => {
    setQuoteCart([]);
  };

  const handleSubmitQuote = (request: QuoteRequest) => {
    setQuotesLog((prev) => [request, ...prev]);
    // The QuoteCheckout component handles showing success
  };

  return (
    <div className="min-h-screen bg-white text-brand-navy font-sans flex flex-col justify-between selection:bg-brand-navy selection:text-white">
      {/* MINIMAL HEADER FOR PROTOTYPE */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl px-6 md:px-12 py-5 flex items-center justify-between border-b border-brand-stone/30">
        <div 
          onClick={() => setCurrentView('configurator')}
          className="flex items-center gap-4 cursor-pointer select-none group"
        >
          <img 
            src="https://www.podiumpros.com/wp-content/uploads/2023/12/Asset-1@3xs-100-1-1.png" 
            alt="Podium Pros" 
            className="h-16 object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="flex ml-4 px-3 py-1 bg-amber-500/10 text-amber-600 text-xs font-bold uppercase tracking-widest rounded-md shadow-sm border border-amber-500/20">
            Prototype
          </div>
          <div className="hidden lg:flex ml-8 flex-col justify-center border-l border-brand-stone/30 pl-8">
             <span className="text-[9px] uppercase tracking-widest font-semibold text-brand-stone/60 leading-tight mb-0.5">Developed by</span>
             <a href="https://netgain.agency/" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
               <img src="https://netgain.agency/wp-content/uploads/2024/07/netgain-logo-orange.svg" alt="Netgain" className="h-5" referrerPolicy="no-referrer" />
             </a>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          {/* Quick catalog switcher */}
          {currentView === 'configurator' && (
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase text-brand-slate font-medium tracking-wide">Model:</span>
              <select
                value={selectedProduct.id}
                onChange={(e) => {
                  const match = PRODUCTS.find((p) => p.id === e.target.value);
                  if (match) setSelectedProduct(match);
                }}
                className="bg-transparent border-none text-sm font-bold focus:outline-none cursor-pointer uppercase transition-all hover:text-brand-slate"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          )}
        </nav>

        {/* Header Right Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setCurrentView('checkout')}
            className={`flex items-center gap-2 p-2 rounded-full transition-all relative cursor-pointer hover:bg-slate-100 ${
              currentView === 'checkout'
                ? 'text-brand-navy'
                : 'text-brand-slate hover:text-brand-navy'
            }`}
          >
            <ShoppingBag size={20} />
            {quoteCart.length > 0 && (
              <span className="absolute top-0 right-0 bg-brand-navy text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {quoteCart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* CORE VIEWPORT ANIMATION STAGE */}
      <main className="flex-grow flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView + (currentView === 'configurator' ? selectedProduct.id : '')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {currentView === 'configurator' && (
              <ProductConfigurator
                product={selectedProduct}
                onAddToQuote={handleAddToQuote}
                onBack={() => setCurrentView('configurator')}
                onViewQuoteCart={() => setCurrentView('checkout')}
                cartItemCount={quoteCart.length}
              />
            )}

            {currentView === 'checkout' && (
              <QuoteCheckout
                items={quoteCart}
                onRemoveItem={handleRemoveCartItem}
                onClearCart={handleClearCart}
                onBack={() => setCurrentView('configurator')}
                adminSettings={INITIAL_ADMIN_SETTINGS}
                onSubmitQuote={handleSubmitQuote}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="mt-auto py-8 bg-brand-navy border-t border-brand-navy/20 flex flex-col items-center justify-center">
        <p className="text-brand-stone/60 text-xs tracking-wide">
          &copy; {new Date().getFullYear()} Podium Pros Canada. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
