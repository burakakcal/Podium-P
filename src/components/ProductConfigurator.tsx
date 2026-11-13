import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Product, SelectedConfig, PanelMaterial, Accessory } from "../types";
import { ACCESSORIES } from "../data";
import Lectern3D from "./Lectern3D";
import {
  Check,
  Info,
  Upload,
  Sliders,
  Sparkles,
  HelpCircle,
  ArrowLeftRight,
  Eye,
  Sparkle,
  ShoppingBag,
  Plus,
  Minus,
  Download,
  Box,
  Maximize,
} from "lucide-react";

interface ProductConfiguratorProps {
  product: Product;
  onAddToQuote: (config: SelectedConfig, quantity: number) => void;
  onBack: () => void;
  onViewQuoteCart: () => void;
  cartItemCount: number;
}

type CameraView = "front" | "back" | "top";

const getProductImageUrl = (
  productId: string,
  view: "front" | "back",
  material: PanelMaterial,
  defaultUrl: string,
): string => {
  if (productId === "h2-deluxe") {
    if (view === "front") {
      if (material === "matte-black") {
        return "https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Matte-Front-2.jpg";
      } else if (material === "brushed-aluminum") {
        return "https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Brush-Front-1.jpg";
      } else if (material === "frosted-acrylic") {
        return "https://www.podiumpros.com/wp-content/uploads/2021/07/Black-Frost-Front-3.jpg";
      }
    } else if (view === "back") {
      if (material === "matte-black") {
        return "https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Matte-Back-2.jpg";
      } else if (material === "brushed-aluminum") {
        return "https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Brush-Back-1.jpg";
      } else if (material === "frosted-acrylic") {
        return "https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Frost-Back-3.jpg";
      }
    }
  }
  return defaultUrl;
};

export default function ProductConfigurator({
  product,
  onAddToQuote,
  onBack,
  onViewQuoteCart,
  cartItemCount,
}: ProductConfiguratorProps) {
  // Config state
  const [selectedMaterial, setSelectedMaterial] =
    useState<PanelMaterial>("matte-black");
  const [selectedAccessories, setSelectedAccessories] = useState<{
    [id: string]: number;
  }>({});
  const [logoType, setLogoType] = useState<"dimensional" | "vinyl-acrylic" | "vinyl-magnetic" | "laser" | "vinyl-panel" | "full-panel" | "none">("none");
  const [logoText, setLogoText] = useState("YOUR LOGO");
  const [logoColor, setLogoColor] = useState("#D4AF37"); // Gold by default
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState(1.0);
  const [logoPositionY, setLogoPositionY] = useState(35); // percentage from top of panel
  const [quantity, setQuantity] = useState(1);
  const [cameraView, setCameraView] = useState<CameraView>("front");
  const [renderMode, setRenderMode] = useState<"photo" | "vector" | "gallery">("vector");
  const [galleryImage, setGalleryImage] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentMaterialObj =
    product.materials.find((m) => m.id === selectedMaterial) ||
    product.materials[0];

  // Helper to toggle accessories
  const toggleAccessory = (accId: string, maxQty: number = 1) => {
    setSelectedAccessories((prev) => {
      const updated = { ...prev };
      if (updated[accId]) {
        delete updated[accId];
      } else {
        updated[accId] = 1;
        // Business logic constraint: If you choose XLR shock mounts, it connects with the mics
        // Also: single vs double shock mount are mutually exclusive
        if (accId === "xlr-shock-1" && updated["xlr-shock-2"])
          delete updated["xlr-shock-2"];
        if (accId === "xlr-shock-2" && updated["xlr-shock-1"])
          delete updated["xlr-shock-1"];
      }
      return updated;
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLogoImage(event.target.result as string);
          if (logoType === "none") {
            setLogoType("vinyl-acrylic");
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerLogoUpload = () => {
    fileInputRef.current?.click();
  };

  // Math calculations
  const calculatePricing = () => {
    const base = product.basePrice;
    let accTotal = 0;
    Object.entries(selectedAccessories).forEach(([accId, qty]) => {
      const acc = ACCESSORIES.find((a) => a.id === accId);
      if (acc) {
        accTotal += acc.price * Number(qty);
      }
    });
    const itemTotal = base + accTotal;
    const totalWithQty = itemTotal * quantity;

    // Packaging Rule Calculation
    let singleFee = 150;
    let addFee = 75;
    if (product.id === "digital-podium-v1") {
      singleFee = 250;
      addFee = 125;
    } else if (product.id === "accessible-lectern-ad1") {
      singleFee = 200;
      addFee = 100;
    }

    const packagingFee =
      singleFee + (quantity > 1 ? addFee * (quantity - 1) : 0);

    return {
      itemBase: base,
      accessoriesTotal: accTotal,
      itemTotal: itemTotal,
      packagingFee: packagingFee,
      totalOrderEstimate: totalWithQty + packagingFee,
      rawItemTotalQty: totalWithQty,
    };
  };

  const pricing = calculatePricing();

  const handleAddCart = () => {
    const config: SelectedConfig = {
      product,
      material: selectedMaterial,
      accessories: selectedAccessories,
      logo: {
        type: logoType,
        text: logoType !== "none" ? logoText : undefined,
        imageUrl: logoType !== "none" && logoImage ? logoImage : undefined,
        textColor: logoColor,
        scale: logoScale,
        positionY: logoPositionY,
      },
    };
    onAddToQuote(config, quantity);
  };

  return (
    <>
      <div
        className="w-full max-w-[1600px] mx-auto py-12 px-6 md:px-12 lg:px-16"
        id="configurator-container"
      >
        {/* Quick headers */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            {/* The catalog switcher in the header handles model changes now */}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] bg-white border border-brand-stone text-brand-slate px-3 py-1.5 rounded-sm font-mono uppercase tracking-widest font-bold">
              SKU: {product.sku}
            </span>
            <button
              onClick={onViewQuoteCart}
              className="px-4 py-2 bg-brand-navy hover:bg-brand-orange text-white rounded-xs text-[11px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all relative cursor-pointer shadow-sm"
              id="config-btn-view-cart"
            >
              <ShoppingBag size={14} />
              <span>Quote List</span>
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] w-5 h-5 rounded-full flex items-center justify-center font-bold animate-bounce">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative pb-32">
          {/* =========================================================================
            LEFT COLUMN: INTERACTIVE VISUAL RENDERING PLATFORM (STICKY DESKTOP)
            ========================================================================= */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-row items-start gap-4">
            {/* Core visual stage configured with Geometric Balance styling */}
            <div className="relative w-full aspect-[4/5] md:aspect-[3/4] lg:h-[75vh] lg:min-h-[700px] bg-[#f6f6f6] rounded-2xl flex flex-col justify-between p-4 md:p-6 overflow-hidden transition-all shadow-sm">
              <AnimatePresence mode="wait">
              {renderMode === "photo" || renderMode === "gallery" ? (
                <motion.div
                  key="photo"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="absolute inset-0 z-10 flex items-center justify-center p-6 group"
                >
                  <button 
                    className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-lg border border-brand-stone shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer text-brand-navy hover:bg-slate-100"
                    onClick={() => window.open(renderMode === "gallery" ? galleryImage! : getProductImageUrl(product.id, cameraView === "top" ? "front" : cameraView, selectedMaterial, product.imageUrl), "_blank")}
                    title="View Full Size"
                  >
                    <Maximize size={16} />
                  </button>
                  {/* Turntable Shadow Disk */}
                  {renderMode === "photo" && (
                    <div
                      className="absolute bottom-10 w-[220px] h-8 bg-black/5 rounded-full blur-xl pointer-events-none"
                      style={{ transform: "rotateX(80deg)" }}
                    />
                  )}
                  <img
                    src={renderMode === "gallery" ? galleryImage! : getProductImageUrl(product.id, cameraView === "top" ? "front" : cameraView, selectedMaterial, product.imageUrl)}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain select-none mix-blend-multiply transition-all duration-300"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="vector"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="absolute inset-0 z-10 rounded-2xl overflow-hidden"
                >
                  <Lectern3D
                    material={selectedMaterial}
                    accessories={selectedAccessories}
                    logoType={logoType}
                    logoText={logoText}
                    logoColor={logoColor}
                    logoImage={logoImage}
                    logoScale={logoScale}
                    logoPositionY={logoPositionY}
                    cameraView={cameraView}
                    showHotspots={currentStep === 4}
                   />
                </motion.div>
              )}
              </AnimatePresence>

              
              {/* HORIZONTAL THUMBNAIL SELECTOR */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20 bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl shadow-sm border border-brand-stone/30">
                {(["front", "back", "top"] as const).map((view) => (
                  <button
                    key={view}
                    onClick={() => setCameraView(view)}
                    className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                      cameraView === view
                        ? "border-brand-navy shadow-md scale-110"
                        : "border-transparent opacity-60 hover:opacity-100 hover:scale-105"
                    }`}
                  >
                    <img
                      src={getProductImageUrl(product.id, view === "top" ? "front" : view, selectedMaterial, product.imageUrl)}
                      alt={`${view} view`}
                      className="w-full h-full object-cover mix-blend-multiply bg-[#f6f6f6]"
                    />
                  </button>
                ))}
              </div>

              {/* View Tracker Tag */}
              <div className="absolute bottom-4 left-4 text-brand-slate text-[10px] font-medium tracking-wide uppercase z-20">
                {renderMode === "gallery" ? "GALLERY" : renderMode === "photo" ? "PHOTO" : "3D RENDER"} / {renderMode === "gallery" ? "VIEW" : cameraView}
              </div>
            </div>

          </div>

          {/* =========================================================================
            RIGHT COLUMN: CONFIGURATION & PRICING
            ========================================================================= */}
          <div className="lg:col-span-6 pt-8">
            


            <div className="space-y-8 pb-12">
            
            {/* TABS */}
            <div className="flex items-center gap-6 border-b border-brand-stone/60 mb-8 overflow-x-auto scrollbar-hide">
              {["Overview", "Finish", "Branding", "Accessories", "Review"].map((step, idx) => {
                const num = idx + 1;
                const isActive = currentStep === num;
                return (
                  <button 
                    key={step}
                    onClick={() => setCurrentStep(num)}
                    className={`flex items-center gap-2 pb-3 whitespace-nowrap relative cursor-pointer transition-colors ${isActive ? 'text-brand-navy' : 'text-brand-slate hover:text-brand-navy'}`}
                  >
                    <span className="text-xs font-bold">{num}:</span>
                    <span className="text-sm font-medium">{step}</span>
                    {isActive && (
                      <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-navy" />
                    )}
                  </button>
                )
              })}
            </div>
            
            {/* STEP 1: OVERVIEW */}
            {currentStep === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white">
              <div className="flex flex-col justify-between items-start gap-4">
                <div>
                  <h2 className="text-4xl md:text-5xl font-display font-black tracking-tight uppercase text-brand-navy">
                    {product.name}
                  </h2>
                  <div className="mt-2 text-xl font-medium text-brand-navy">
                    ${product.basePrice.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                    })}
                  </div>
                  <p className="text-sm text-brand-slate mt-4 max-w-lg leading-relaxed font-sans">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Highlights bullet grid */}
              <div className="mt-6 pt-6 border-t border-brand-stone grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-brand-slate font-sans">
                {product.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Check size={16} className="text-brand-navy shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setCurrentStep(2)}
                className="mt-10 px-8 py-4 bg-brand-navy text-white rounded-full font-medium text-sm hover:bg-black transition-colors w-full md:w-auto cursor-pointer"
              >
                Next: Select Finish
              </button>
            </motion.div>
            )}

            {/* STEP 2: FINISH SELECTOR */}
            {currentStep === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} id="finish-selector-section" className="pt-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-brand-navy">
                  Select Finish
                </h3>
                <span className="text-xs font-medium text-brand-slate">
                  {currentMaterialObj.name}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {product.materials.map((m) => {
                  const isSelected = selectedMaterial === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMaterial(m.id)}
                      className={`p-3 border flex flex-col items-center gap-2 transition-all cursor-pointer text-center bg-white rounded-xl ${
                        isSelected
                          ? "border-brand-navy ring-1 ring-brand-navy bg-brand-navy/5"
                          : "border-brand-stone hover:border-brand-slate"
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full border border-brand-stone shadow-sm"
                        style={{
                          background:
                            m.id === "matte-black"
                              ? "radial-gradient(circle, #2a2a2a 0%, #111 100%)"
                              : m.id === "brushed-aluminum"
                                ? "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)"
                                : "linear-gradient(135deg, rgba(224,242,254,0.7) 0%, rgba(186,230,253,0.3) 100%)",
                        }}
                      />
                      <span className="text-[10px] font-medium text-brand-navy block leading-tight">
                        {m.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-4 bg-slate-100 text-brand-navy rounded-full font-medium text-sm hover:bg-slate-200 transition-colors w-full md:w-auto cursor-pointer"
                >
                  Back
                </button>
                <button 
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-4 bg-brand-navy text-white rounded-full font-medium text-sm hover:bg-black transition-colors flex-1 cursor-pointer"
                >
                  Next: Branding
                </button>
              </div>
            </motion.div>
            )}

            {/* STEP 3: LOGO CUSTOMIZATION ENGINE */}
            {currentStep === 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} id="branding-selector-section" className="pt-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-brand-navy">
                  Branding & Logo
                </h3>
                <span className="text-xs font-medium text-brand-slate">
                  {logoType === "none" ? "None" : "Configured"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                {[
                  { id: "dimensional", label: "Dimensional" },
                  { id: "vinyl-acrylic", label: "Vinyl Acrylic" },
                  { id: "vinyl-magnetic", label: "Vinyl Magnetic" },
                  { id: "laser", label: "Laser Engraved" },
                  { id: "vinyl-panel", label: "Vinyl Panel" },
                  { id: "full-panel", label: "Full Panel" },
                  { id: "none", label: "No Signage" },
                ].map((option) => (
                  <div
                    key={option.id}
                    onClick={() => setLogoType(option.id as any)}
                    className={`flex flex-col items-center justify-center p-3 text-center rounded-xl border cursor-pointer transition-all ${
                      logoType === option.id
                        ? "border-brand-navy ring-1 ring-brand-navy bg-brand-navy/5"
                        : "border-brand-stone hover:border-brand-slate bg-white"
                    }`}
                  >
                    <div className="font-bold text-xs text-brand-navy leading-tight">
                      {option.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Inputs based on type */}
              <AnimatePresence mode="wait">
                {logoType !== "none" && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-4 pt-1"
                  >
                    <div
                      onClick={triggerLogoUpload}
                      className="border-2 border-dashed border-slate-300 hover:border-brand-orange bg-brand-warm/50 p-4 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors text-center"
                    >
                      <Upload size={18} className="text-brand-slate/80 mb-2" />
                      <span className="text-xs text-slate-700 font-bold uppercase tracking-wider">
                        Upload Logo File
                      </span>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleLogoUpload}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>

                    {logoImage && (
                      <div className="flex flex-col gap-3 bg-[#f6f6f6] p-3 border border-brand-stone rounded-xl">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={logoImage}
                              alt="Thumbnail preview"
                              className="w-8 h-8 object-contain border border-brand-stone/50 rounded-lg p-1 bg-white"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-[10px] font-medium text-brand-slate">
                              File Loaded
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div className="flex-1">
                            <span className="text-[9px] text-brand-slate font-medium uppercase tracking-wide block mb-1">
                              Scale
                            </span>
                            <input
                              type="range"
                              min="0.6"
                              max="1.4"
                              step="0.1"
                              value={logoScale}
                              onChange={(e) =>
                                setLogoScale(parseFloat(e.target.value))
                              }
                              className="w-full accent-brand-navy h-1 bg-slate-200"
                            />
                          </div>
                          <div className="flex-1">
                            <span className="text-[9px] text-brand-slate font-medium uppercase tracking-wide block mb-1">
                              Height Position
                            </span>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="1"
                              value={logoPositionY}
                              onChange={(e) =>
                                setLogoPositionY(parseInt(e.target.value))
                              }
                              className="w-full accent-brand-navy h-1 bg-slate-200"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-4 bg-slate-100 text-brand-navy rounded-full font-medium text-sm hover:bg-slate-200 transition-colors w-full md:w-auto cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={() => setCurrentStep(4)}
                  className="px-8 py-4 bg-brand-navy text-white rounded-full font-medium text-sm hover:bg-black transition-colors flex-1 cursor-pointer"
                >
                  Next: Accessories
                </button>
              </div>
            </motion.div>
            )}

            {/* STEP 4: ACCESSORIES */}
            {currentStep === 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} id="accessories-selector-section" className="pt-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-brand-navy">
                  Accessories
                </h3>
                <span className="text-xs font-medium text-brand-slate">
                  Optional
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ACCESSORIES.map((acc) => {
                  const isChecked = !!selectedAccessories[acc.id];
                  return (
                    <div
                      key={acc.id}
                      onClick={() => toggleAccessory(acc.id, acc.maxQty)}
                      className={`p-3 flex items-start gap-3 cursor-pointer transition-all rounded-xl border ${
                         isChecked ? "border-brand-navy ring-1 ring-brand-navy bg-brand-navy/5" : "border-brand-stone hover:border-brand-slate bg-white"
                      }`}
                    >
                      <div
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all shrink-0 ${
                          isChecked
                            ? "border-brand-navy bg-brand-navy text-white"
                            : "border-brand-slate bg-white"
                        }`}
                      >
                        {isChecked && (
                          <Check size={12} className="stroke-[3]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <span className="text-xs font-bold text-brand-navy block leading-tight">
                          {acc.name}
                        </span>
                        <span className="text-[10px] text-brand-slate block leading-relaxed mt-0.5 font-sans">
                          {acc.description}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-brand-navy shrink-0">
                        +${acc.price.toFixed(0)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-6 py-4 bg-slate-100 text-brand-navy rounded-full font-medium text-sm hover:bg-slate-200 transition-colors w-full md:w-auto cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={() => setCurrentStep(5)}
                  className="px-8 py-4 bg-brand-navy text-white rounded-full font-medium text-sm hover:bg-black transition-colors flex-1 cursor-pointer"
                >
                  Next: Review
                </button>
              </div>
            </motion.div>
            )}

            {/* STEP 5: REVIEW */}
            {currentStep === 5 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} id="review-selector-section" className="pt-2">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black font-display uppercase tracking-tight text-brand-navy">
                  Review Configuration
                </h3>
              </div>

              <div className="space-y-6">
                {/* Product & Finish */}
                <div className="bg-[#f6f6f6] rounded-xl p-4 border border-brand-stone/60">
                  <h4 className="text-xs font-bold text-brand-slate uppercase tracking-widest mb-3 border-b border-brand-stone pb-2">Base & Finish</h4>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-brand-navy">{product.name}</span>
                    <span className="text-sm font-medium text-brand-navy">${pricing.itemBase.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-brand-slate">Finish: {currentMaterialObj.name}</span>
                    <span className="text-sm font-medium text-brand-slate">Included</span>
                  </div>
                </div>

                {/* Branding */}
                <div className="bg-[#f6f6f6] rounded-xl p-4 border border-brand-stone/60">
                  <h4 className="text-xs font-bold text-brand-slate uppercase tracking-widest mb-3 border-b border-brand-stone pb-2">Branding</h4>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-brand-slate">Logo Type: <span className="capitalize">{logoType === "none" ? "None" : logoType.replace("-", " ")}</span></span>
                    <span className="text-sm font-medium text-brand-slate">{logoType === "none" ? "$0" : "Included"}</span>
                  </div>
                </div>

                {/* Accessories */}
                <div className="bg-[#f6f6f6] rounded-xl p-4 border border-brand-stone/60">
                  <h4 className="text-xs font-bold text-brand-slate uppercase tracking-widest mb-3 border-b border-brand-stone pb-2">Accessories</h4>
                  {Object.keys(selectedAccessories).length === 0 ? (
                    <div className="text-sm text-brand-slate italic">No accessories selected</div>
                  ) : (
                    <div className="space-y-2">
                      {Object.entries(selectedAccessories).map(([accId, qty]) => {
                        const acc = ACCESSORIES.find(a => a.id === accId);
                        if (!acc) return null;
                        return (
                          <div key={accId} className="flex justify-between items-start">
                            <div>
                              <span className="text-sm text-brand-navy block">{acc.name}</span>
                              {qty > 1 && <span className="text-xs text-brand-slate block">Qty: {qty}</span>}
                            </div>
                            <span className="text-sm font-medium text-brand-navy">+${(acc.price * qty).toLocaleString()}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Quantity & Shipping */}
                <div className="bg-[#f6f6f6] rounded-xl p-4 border border-brand-stone/60">
                  <h4 className="text-xs font-bold text-brand-slate uppercase tracking-widest mb-3 border-b border-brand-stone pb-2">Quantity & Shipping</h4>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-brand-slate">Quantity</span>
                    <div className="inline-flex items-center gap-3 bg-white p-1 rounded-full border border-brand-stone">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-brand-navy hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-4 text-center font-bold text-sm text-brand-navy">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-brand-navy hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-brand-stone/50">
                    <div className="flex items-center gap-2">
                      <Box size={14} className="text-brand-navy" />
                      <span className="text-sm text-brand-navy">Custom Wood Crating Fee</span>
                    </div>
                    <span className="text-sm font-medium text-brand-navy">+${pricing.packagingFee.toLocaleString()}</span>
                  </div>
                </div>
                
                {/* Total */}
                <div className="bg-brand-navy rounded-xl p-4 text-white flex justify-between items-center shadow-md">
                  <span className="text-sm font-bold uppercase tracking-wider">Total Estimate</span>
                  <span className="text-xl font-black">${pricing.totalOrderEstimate.toLocaleString()}</span>
                </div>
                
              </div>
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-4 bg-slate-100 text-brand-navy rounded-full font-medium text-sm hover:bg-slate-200 transition-colors cursor-pointer w-full md:w-auto"
                >
                  Back
                </button>
              </div>
            </motion.div>
            )}

            {/* Spacer to push content above fixed footer */}
            <div className="h-10"></div>
            </div>
          </div>
        </div>

        {/* PRODUCT PHOTO GALLERY */}
        <div className="mt-12 mb-32 border-t border-brand-stone/50 pt-12">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-display font-black uppercase text-brand-navy tracking-tight">Product Gallery</h3>
            <p className="text-sm text-brand-slate mt-2">Authentic photography of the {product.name}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {product.images && product.images.length > 0 ? (
              product.images.map((imgUrl, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl shadow-md border border-brand-stone/60">
                  <img 
                    src={imgUrl} 
                    alt={`${product.name} Gallery View ${idx + 1}`}
                    className="w-full h-auto object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))
            ) : (
              <>
                <div className="bg-white p-4 rounded-xl shadow-md border border-brand-stone/60">
                  <img 
                    src={getProductImageUrl(product.id, "front", selectedMaterial, product.imageUrl)} 
                    alt={`${product.name} Front View`}
                    className="w-full h-auto object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-center mt-3 font-mono text-xs font-bold text-brand-slate uppercase tracking-widest">
                    Front Perspective
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-md border border-brand-stone/60">
                  <img 
                    src={getProductImageUrl(product.id, "back", selectedMaterial, product.imageUrl)} 
                    alt={`${product.name} Rear View`}
                    className="w-full h-auto object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-center mt-3 font-mono text-xs font-bold text-brand-slate uppercase tracking-widest">
                    Rear Perspective
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* FIXED BOTTOM ACTION BAR - UPLIFT STYLE */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-brand-stone z-50 flex items-center justify-between px-6 md:px-12 py-5">
        <div className="flex-1 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 w-full md:w-auto">
            <div className="hidden md:block">
              <span className="text-base font-bold text-brand-navy block">
                {product.name}
              </span>
              <span className="text-sm text-brand-slate">
                {quantity}x • {currentMaterialObj.name} •{" "}
                {Object.keys(selectedAccessories).length} Addons
              </span>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="text-2xl text-brand-navy block font-medium leading-none">
                  ${pricing.totalOrderEstimate.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                  })}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleAddCart}
            className="w-full md:w-auto px-12 py-4 bg-brand-navy text-white font-medium text-base hover:bg-black transition-all flex items-center justify-center gap-3 rounded-full cursor-pointer hover:scale-[1.02]"
            id="config-btn-add-quote"
          >
            <span>Add to Quote</span>
          </button>
        </div>
      </div>
    </>
  );
}
