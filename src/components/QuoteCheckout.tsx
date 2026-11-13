import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QuoteItem, QuoteRequest, AdminSettings } from '../types';
import { ACCESSORIES } from '../data';
import { 
  FileText, Mail, FileCheck, Printer, Trash2, ArrowLeft, Send, 
  Sparkles, CheckCircle2, ShieldAlert, ShoppingBag, X 
} from 'lucide-react';

interface QuoteCheckoutProps {
  items: QuoteItem[];
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onBack: () => void;
  adminSettings: AdminSettings;
  onSubmitQuote: (request: QuoteRequest) => void;
}

export default function QuoteCheckout({
  items,
  onRemoveItem,
  onClearCart,
  onBack,
  adminSettings,
  onSubmitQuote
}: QuoteCheckoutProps) {
  // Customer info form
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  // States for submission results
  const [submittedQuote, setSubmittedQuote] = useState<QuoteRequest | null>(null);
  const [activeTab, setActiveTab] = useState<'proposal' | 'email-view'>('proposal');

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const base = item.config.product.basePrice;
      const accs = Object.entries(item.config.accessories).reduce((accSum, [accId, qty]) => {
        const acc = ACCESSORIES.find((a) => a.id === accId);
        return accSum + (acc ? acc.price * Number(qty) : 0);
      }, 0);
      return sum + (base + accs) * item.quantity;
    }, 0);
  };

  const calculatePackagingFee = () => {
    return items.reduce((sum, item) => {
      // Find matching rule from admin settings or default
      const rule = adminSettings.packagingRules.find(
        (r) => r.modelFamily === item.config.product.name
      );
      const singleFee = rule ? rule.singleItemFee : 150;
      const addFee = rule ? rule.additionalItemFee : 75;

      return sum + singleFee + (item.quantity > 1 ? addFee * (item.quantity - 1) : 0);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const packagingFee = calculatePackagingFee();
  const total = subtotal + packagingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !email || !companyName) return;

    const quoteId = `PP-Q-${Math.floor(100000 + Math.random() * 900000)}`;

    const newQuote: QuoteRequest = {
      id: quoteId,
      clientName,
      companyName,
      email,
      phone,
      notes,
      items: [...items],
      subtotal,
      packagingFee,
      total,
      status: 'pending',
      createdAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };

    onSubmitQuote(newQuote);
    setSubmittedQuote(newQuote);
  };

  // Helper to compile final dynamic email markup preview
  const compileEmailBody = (quote: QuoteRequest) => {
    const itemsList = quote.items
      .map((item) => {
        const accsStr = Object.entries(item.config.accessories)
          .map(([accId, qty]) => {
            const acc = ACCESSORIES.find((a) => a.id === accId);
            return acc ? `     + ${acc.name} (${qty}x)` : '';
          })
          .filter(Boolean)
          .join('\n');

        return `• ${item.quantity}x ${item.config.product.name} (Material Finish: ${item.config.material.toUpperCase()})\n${accsStr}`;
      })
      .join('\n\n');

    return adminSettings.emailBodyTemplate
      .replace(/\[QUOTE_ID\]/g, quote.id)
      .replace(/\[CLIENT_NAME\]/g, quote.clientName)
      .replace(/\[COMPANY_NAME\]/g, quote.companyName)
      .replace(/\[DATE\]/g, quote.createdAt)
      .replace(/\[ITEMS_LIST\]/g, itemsList)
      .replace(/\[SUBTOTAL\]/g, quote.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 }))
      .replace(/\[PACKAGING_FEE\]/g, quote.packagingFee.toLocaleString(undefined, { minimumFractionDigits: 2 }))
      .replace(/\[TOTAL\]/g, quote.total.toLocaleString(undefined, { minimumFractionDigits: 2 }));
  };

  // Printable layout trigger
  const handlePrint = () => {
    window.print();
  };

  if (items.length === 0 && !submittedQuote) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="w-16 h-16 bg-white border border-brand-stone text-brand-slate/80 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={24} />
        </div>
        <h2 className="text-3xl md:text-5xl font-display font-black uppercase text-brand-navy mb-4 tracking-tight">
          Your Quote Cart is Empty
        </h2>
        <p className="text-brand-slate text-sm mb-10 font-sans leading-relaxed">
          Navigate to our direct product customizer or take our guided walkthrough to select a stage-ready lectern.
        </p>
        <button
          onClick={onBack}
          className="px-8 py-4 bg-brand-navy hover:bg-black text-white text-sm font-medium rounded-full transition-colors cursor-pointer"
        >
          Explore Products Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto py-12 px-6 md:px-12 lg:px-16" id="quote-checkout-container">
      
      {!submittedQuote ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SECTION: LIST OF SELECTED ITEMS & CONFIGURATIONS */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between mb-4 border-b border-brand-stone pb-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand-slate flex items-center gap-2">
                <span>Selected Configurations</span>
                <span className="text-[10px] bg-brand-stone/30 text-brand-orange border border-brand-orange/25 font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest font-mono">
                  {items.length} SPECS
                </span>
              </h2>
              <button
                onClick={onClearCart}
                className="text-[10px] text-red-600 hover:text-red-700 hover:underline flex items-center gap-1 cursor-pointer uppercase tracking-wider font-bold"
              >
                <Trash2 size={12} className="stroke-[2.5]" />
                <span>Remove All</span>
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item) => {
                const base = item.config.product.basePrice;
                const accsSum = Object.entries(item.config.accessories).reduce((sum, [accId, qty]) => {
                  const acc = ACCESSORIES.find((a) => a.id === accId);
                  return sum + (acc ? acc.price * qty : 0);
                }, 0);
                const singleConfigCost = base + accsSum;

                return (
                  <div 
                    key={item.id} 
                    className="bg-white rounded-2xl border border-brand-stone p-6 relative transition-all"
                  >
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="absolute top-6 right-6 text-brand-slate/80 hover:text-red-600 cursor-pointer transition-colors"
                      title="Delete configuration"
                    >
                      <X size={20} />
                    </button>

                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div className="pr-12">
                        <h3 className="text-xl md:text-2xl font-display font-black uppercase tracking-tight text-brand-navy mb-1">
                          {item.config.product.name}
                        </h3>
                        <p className="text-sm text-brand-slate font-sans">
                          Finish: <strong className="text-brand-navy capitalize">{item.config.material.replace('-', ' ')}</strong>
                        </p>

                        {/* Logo details */}
                        {item.config.logo.type !== 'none' && (
                          <div className="text-xs text-brand-slate mt-1.5 flex items-center gap-1.5 font-sans">
                            <Sparkles size={12} className="text-brand-orange" />
                            <span>
                              Branding: <strong className="text-slate-800 capitalize">{item.config.logo.type.replace('-', ' ')}</strong>
                            </span>
                          </div>
                        )}

                        {/* Accessories list */}
                        {Object.keys(item.config.accessories).length > 0 && (
                          <div className="mt-4 pt-3 border-t border-slate-100">
                            <h4 className="text-[10px] font-bold text-brand-slate/80 uppercase tracking-widest font-mono">
                              AV Accessories Added:
                            </h4>
                            <ul className="space-y-1 mt-1.5 text-xs text-brand-slate">
                              {Object.entries(item.config.accessories).map(([accId, qty]) => {
                                const acc = ACCESSORIES.find((a) => a.id === accId);
                                return acc ? (
                                  <li key={accId} className="flex justify-between max-w-sm">
                                    <span className="text-brand-slate">• {acc.name}</span>
                                    <span className="font-mono text-slate-800 font-bold">+${acc.price}</span>
                                  </li>
                                ) : null;
                              })}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="sm:text-right shrink-0">
                        <span className="text-[10px] text-brand-slate/80 font-mono block uppercase tracking-wider font-bold">Unit Spec Cost</span>
                        <span className="text-base font-bold text-brand-navy font-mono block">
                          ${singleConfigCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-xs text-brand-slate block mt-1.5 font-sans">
                          Quantity: <strong className="font-mono text-slate-800 font-bold">{item.quantity}x</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* RIGHT SECTION: REQUEST QUOTE SEPARATED FROM PAYMENT (NO CC) */}
          <div className="lg:col-span-5 bg-[#f6f6f6] rounded-3xl p-8 md:p-10">
            <h3 className="text-2xl font-display font-black uppercase tracking-tight text-brand-navy mb-4 leading-none">
              Summary
            </h3>
            
            <div className="space-y-3 text-sm text-brand-navy font-sans mb-8">
              <div className="flex justify-between">
                <span className="text-brand-slate">Subtotal</span>
                <span className="font-medium">${subtotal.toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-brand-slate">Handling & Crating</span>
                <span className="font-medium">${packagingFee.toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
              </div>
              <div className="h-px bg-brand-stone/60 my-4" />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>${total.toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
              </div>
            </div>

            <p className="text-xs text-brand-slate mb-6 leading-relaxed font-sans">
              Enter your details below to request a formalized quote. No payment will be collected today.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-4 py-3.5 border border-brand-stone rounded-xl text-sm font-sans focus:outline-none focus:border-brand-navy bg-white"
                  placeholder="Full Name"
                />
              </div>

              <div>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-3.5 border border-brand-stone rounded-xl text-sm font-sans focus:outline-none focus:border-brand-navy bg-white"
                  placeholder="Company / Organization Name"
                />
              </div>

              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 border border-brand-stone rounded-xl text-sm font-sans focus:outline-none focus:border-brand-navy bg-white"
                  placeholder="Email Address"
                />
              </div>

              <div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3.5 border border-brand-stone rounded-xl text-sm font-sans focus:outline-none focus:border-brand-navy bg-white"
                  placeholder="Phone Number (Optional)"
                />
              </div>

              <div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3.5 border border-brand-stone rounded-xl text-sm font-sans focus:outline-none focus:border-brand-navy bg-white resize-none"
                  placeholder="Additional Notes (Optional)"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-brand-navy text-white font-medium text-base hover:bg-black transition-all flex items-center justify-center gap-3 rounded-full cursor-pointer mt-8"
                id="quote-btn-submit"
              >
                <span>Submit Request</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* =========================================================================
            POST-SUBMISSION HIGHLIGHTS & CONFUSING-FREE PROPOSAL GENERATION
            ========================================================================= */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg border border-brand-stone p-6 md:p-10 shadow-sm"
          id="submitted-proposal-stage"
        >
          {/* Header check alert */}
          <div className="bg-brand-stone/30/10 border border-brand-orange/25 rounded-lg p-5 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-stone/30 text-brand-orange border border-brand-orange/50 rounded-full flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} className="stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold uppercase tracking-tight text-brand-navy">
                  Custom Quote Brief Successfully Generated
                </h3>
                <p className="text-xs text-brand-slate font-sans mt-0.5">
                  Referenced as: <strong className="text-slate-800 font-mono">{submittedQuote.id}</strong> on {submittedQuote.createdAt}.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setSubmittedQuote(null);
                onClearCart();
                onBack();
              }}
              className="px-5 py-2.5 border border-slate-950 text-slate-950 hover:bg-slate-950 hover:text-white text-xs font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-colors"
            >
              Start New Spec
            </button>
          </div>

          {/* Subheader tab toggles */}
          <div className="flex border-b border-brand-stone mb-6">
            <button
              onClick={() => setActiveTab('proposal')}
              className={`py-2.5 px-4 text-xs font-bold uppercase tracking-widest border-b-2 -mb-px transition-all cursor-pointer ${
                activeTab === 'proposal'
                  ? 'border-brand-orange text-brand-orange font-extrabold'
                  : 'border-transparent text-brand-slate/80 hover:text-brand-navy hover:bg-brand-warm'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText size={14} />
                <span>On-Screen Quote Proposal</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('email-view')}
              className={`py-2.5 px-4 text-xs font-bold uppercase tracking-widest border-b-2 -mb-px transition-all cursor-pointer ${
                activeTab === 'email-view'
                  ? 'border-brand-orange text-brand-orange font-extrabold'
                  : 'border-transparent text-brand-slate/80 hover:text-brand-navy hover:bg-brand-warm'
              }`}
            >
              <div className="flex items-center gap-2">
                <Mail size={14} />
                <span>Administrative Email Preview</span>
              </div>
            </button>
          </div>

          {/* Tab content 1: Interactive clean layout */}
          {activeTab === 'proposal' && (
            <div className="space-y-6">
              
              {/* Alert explaining how this eliminates the payment confusion */}
              <div className="bg-brand-stone/30/10 border border-brand-orange/25 rounded-lg p-4 flex gap-3 text-brand-orange">
                <ShieldAlert size={18} className="shrink-0 mt-0.5 text-brand-orange stroke-[2.5]" />
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest">
                    CONFUSION-FREE PROPOSAL GUARANTEE
                  </h4>
                  <p className="text-xs mt-1 leading-relaxed font-sans text-brand-slate">
                    This document explicitly excludes immediate banking credentials or pre-payment collection lines.
                    Our Canadian workshop values transparent logistics; you will receive freight and sales support first.
                  </p>
                </div>
              </div>

              {/* The high-fidelity quote proposal layout */}
              <div 
                className="border border-brand-stone rounded-lg bg-white p-6 md:p-8 relative print:bg-white print:border-none print:p-0 border-l-4 border-l-slate-900"
                id="printable-proposal-card"
              >
                {/* Stamp */}
                <div className="absolute right-6 top-6 border-2 border-brand-orange rounded-xs text-brand-orange text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rotate-6 select-none pointer-events-none">
                  Proposal Draft Only
                </div>

                <div className="flex justify-between items-start border-b border-brand-stone pb-6 mb-6">
                  <div>
                    <h1 className="text-xl font-display font-black tracking-tighter uppercase text-slate-950">
                      PODIUM<span className="text-brand-orange font-extrabold">PROS</span>
                    </h1>
                    <p className="text-[11px] text-brand-slate mt-1 font-sans leading-relaxed">
                      Canadian Handcrafted Audio & Stage Systems<br />
                      Barrie, Ontario, Canada
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-brand-slate/80 font-mono uppercase tracking-widest font-bold">Proposal Spec Sheet</span>
                    <h2 className="text-base font-mono font-bold text-brand-navy mt-0.5">{submittedQuote.id}</h2>
                    <span className="text-xs text-brand-slate block font-sans">Date: {submittedQuote.createdAt}</span>
                  </div>
                </div>

                {/* Addresses */}
                <div className="grid grid-cols-2 gap-6 text-xs mb-8">
                  <div>
                    <h4 className="font-mono text-[10px] font-bold text-brand-slate/80 uppercase tracking-widest mb-2 pb-0.5 border-b border-slate-150">Manufacturer Specs</h4>
                    <p className="text-slate-800 font-bold">Podium Pros Inc.</p>
                    <p className="text-brand-slate font-sans leading-relaxed mt-1">
                      85 Barrie Industrial Parkway<br />
                      Barrie, ON L4N 9H5<br />
                      Canada
                    </p>
                  </div>
                  <div>
                    <h4 className="font-mono text-[10px] font-bold text-brand-slate/80 uppercase tracking-widest mb-2 pb-0.5 border-b border-slate-150">Prepared Specially For</h4>
                    <p className="text-brand-navy font-bold">{submittedQuote.clientName}</p>
                    <p className="text-slate-700 font-medium font-sans">{submittedQuote.companyName}</p>
                    <p className="text-brand-slate font-sans leading-relaxed mt-1">
                      Email: {submittedQuote.email}<br />
                      Phone: {submittedQuote.phone || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Table of items */}
                <table className="w-full text-xs text-left border-collapse mb-8">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-450 uppercase tracking-widest font-bold font-mono text-[10px]">
                      <th className="py-2.5">Item Description / Custom Spec Details</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right">Unit Price</th>
                      <th className="py-2.5 text-right">Extended Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submittedQuote.items.map((item, index) => {
                      const base = item.config.product.basePrice;
                      const accsSum = Object.entries(item.config.accessories).reduce((sum, [accId, qty]) => {
                        const acc = ACCESSORIES.find((a) => a.id === accId);
                        return sum + (acc ? acc.price * Number(qty) : 0);
                      }, 0);
                      const unitTotal = base + accsSum;

                      return (
                        <tr key={index} className="border-b border-brand-stone">
                          <td className="py-4 pr-4">
                            <span className="font-bold text-brand-navy block">{item.config.product.name}</span>
                            <span className="text-brand-slate block text-[11px] mt-1 font-sans">
                              Panel Material: {item.config.material.toUpperCase()} | Logo mockup: {item.config.logo.type.toUpperCase()}
                            </span>
                            {Object.entries(item.config.accessories).map(([id, qty]) => {
                              const acc = ACCESSORIES.find((a) => a.id === id);
                              return acc ? (
                                <span key={id} className="text-brand-slate/80 text-[10px] block pl-2 mt-1">
                                  + {acc.name} ({qty}x)
                                </span>
                              ) : null;
                            })}
                          </td>
                          <td className="py-4 text-center font-mono">{item.quantity}</td>
                          <td className="py-4 text-right font-mono">${unitTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="py-4 text-right font-mono">${(unitTotal * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Totals card */}
                <div className="w-full max-w-sm ml-auto space-y-2 border-t border-slate-350 pt-4 text-xs text-brand-slate font-mono">
                  <div className="flex justify-between">
                    <span>Manufacturing Subtotal:</span>
                    <span className="font-bold text-slate-800">${submittedQuote.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Crating & Protective Box:</span>
                    <span className="font-bold text-slate-800">${submittedQuote.packagingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="h-px bg-slate-200" />
                  <div className="flex justify-between text-sm font-bold text-slate-950">
                    <span className="uppercase tracking-wider">Estimated Project Quote:</span>
                    <span>${submittedQuote.total.toLocaleString(undefined, { minimumFractionDigits: 2 })} CAD</span>
                  </div>
                </div>

                {/* Explicit statement solving WooCommerce / banking confusion */}
                <div className="mt-10 border-t border-dashed border-brand-stone pt-6">
                  <h4 className="text-[10px] font-mono font-bold text-slate-800 uppercase tracking-widest mb-2.5">
                    IMPORTANT OPERATIONAL DISCLOSURE:
                  </h4>
                  <ul className="list-disc pl-4 text-[10px] text-brand-slate space-y-1.5 font-sans leading-relaxed">
                    <li>This draft represents our manufactured configuration cost. It is NOT an invoice.</li>
                    <li>No payment credentials have been requested, and no bank-wire is required at this time.</li>
                    <li>A sales expert will contact you in 1-2 business days with custom LTL freight shipping carrier quotes and calculate any regional/state taxes.</li>
                  </ul>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-4 justify-end mt-4">
                <button
                  onClick={handlePrint}
                  className="px-6 py-3 bg-brand-navy text-white hover:bg-brand-orange text-xs font-extrabold uppercase tracking-widest rounded-xs flex items-center gap-2 cursor-pointer transition-all shadow-sm"
                >
                  <Printer size={14} />
                  <span>Print / Save as PDF</span>
                </button>
              </div>

            </div>
          )}

          {/* Tab content 2: The actual email markup compiled based on Settings template */}
          {activeTab === 'email-view' && (
            <div className="space-y-4">
              <p className="text-xs text-brand-slate font-sans leading-relaxed">
                This is a realistic render of the automated email that will be generated and dispatched to the customer. 
                Notice the clear, professional language that eliminates pre-payment confusion and banking instructions.
              </p>

              <div className="border border-slate-250 rounded-lg bg-brand-navy p-4 font-mono text-xs text-slate-350">
                <div className="border-b border-slate-800 pb-3 mb-3 text-brand-slate/80">
                  <span className="font-bold text-slate-200">From:</span> sales@podiumpros.com<br />
                  <span className="font-bold text-slate-200">To:</span> {submittedQuote.email}<br />
                  <span className="font-bold text-slate-200">Subject:</span> {adminSettings.emailSubjectTemplate.replace('[QUOTE_ID]', submittedQuote.id)}
                </div>
                <pre className="whitespace-pre-wrap font-mono leading-relaxed text-slate-200 bg-slate-950 p-4 rounded border border-slate-800 max-h-[350px] overflow-y-auto">
                  {compileEmailBody(submittedQuote)}
                </pre>
              </div>
            </div>
          )}

        </motion.div>
      )}

    </div>
  );
}
