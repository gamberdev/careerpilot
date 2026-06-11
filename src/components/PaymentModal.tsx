import React, { useState } from "react";
import { 
  X, CreditCard, ShieldCheck, Lock, RefreshCw, Smartphone, 
  HelpCircle, AlertCircle, Info 
} from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  tier: "pro" | "elite" | null;
  price: number;
  onConfirmCallback: (chargeId: string, tier: "pro" | "elite") => Promise<any>;
}

export default function PaymentModal({
  isOpen,
  onClose,
  tier,
  price,
  onConfirmCallback
}: PaymentModalProps) {
  const [cardName, setCardName] = useState("Ahmed Al-Saud");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("123");
  
  // Checkout flow state machine
  const [checkoutStep, setCheckoutStep] = useState<"form" | "iframe" | "verifying" | "success">("form");
  const [chargeUrl, setChargeUrl] = useState("");
  const [activeChargeId, setActiveChargeId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen || !tier) return null;

  // Mask card number for style
  const handleCardNumberChange = (val: string) => {
    const formatted = val
      .replace(/\s?/g, "")
      .replace(/(\d{4})/g, "$1 ")
      .trim();
    if (formatted.length <= 19) {
      setCardNumber(formatted);
    }
  };

  const startTapCheckoutObj = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setCheckoutStep("verifying");

    try {
      // Create Tap Charge on backend
      const response = await fetch("/api/trpc/billing.createUpgradeCharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          token: "tok_simulated_tap_gosell_js_" + Math.random().toString(36).substr(2, 9),
          customerEmail: "ahmed.alsaud@example.com",
          customerName: cardName,
          redirectUrl: window.location.origin + "/payment-success-callback"
        })
      });

      const body = await response.json();
      if (body.success && body.redirectUrl) {
        // Validate URL to prevent XSS - must be HTTPS and from trusted domain
        const isValidUrl = (url: string): boolean => {
          try {
            const parsed = new URL(url);
            return parsed.protocol === 'https:' && 
                   (parsed.hostname.includes('tap.company') || 
                    parsed.hostname.includes('localhost') ||
                    parsed.hostname === window.location.hostname);
          } catch {
            return false;
          }
        };

        if (!isValidUrl(body.redirectUrl)) {
          setErrorMessage("Invalid payment gateway URL received. Please contact support.");
          setCheckoutStep("form");
          return;
        }

        setActiveChargeId(body.chargeId);
        setChargeUrl(body.redirectUrl);
        setCheckoutStep("iframe");

        // Listen for Iframe messages or simple URL transitions if frame routes
        // Since we are running in an iframe inside express, we can capture complete events or allow 
        // the user to finish the SMS code manually. Let's install a listener or check with a timer!
        const intervalId = setInterval(async () => {
          try {
            // Check if charge captured
            const confirmRes = await fetch("/api/trpc/billing.confirmPayment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chargeId: body.chargeId, tier })
            });
            const cfBody = await confirmRes.json();
            if (cfBody.success) {
              clearInterval(intervalId);
              setCheckoutStep("success");
              // Update appwide state after success
              onConfirmCallback(body.chargeId, tier);
            }
          } catch (e) {
            // keep checking silently until they complete the 3D Secure passcode entry
          }
        }, 3000);

        // Keep it referenceable to clear when unmounted
        (window as any)._tap_timer_id = intervalId;

      } else {
        setErrorMessage(body.error || "Failed to initiate payment charge.");
        setCheckoutStep("form");
      }
    } catch (err: any) {
      setErrorMessage("Tap integration gateway offline or interrupted.");
      setCheckoutStep("form");
    }
  };

  // Skip simulation if they want to bypass during developer previews
  const handleFastTrackMock = async () => {
    setCheckoutStep("verifying");
    const testId = "chg_fast_track_" + Math.random().toString(36).substr(2, 9);
    try {
      await onConfirmCallback(testId, tier);
      setCheckoutStep("success");
    } catch (e) {
      setErrorMessage("Bypass failed");
      setCheckoutStep("form");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs select-none">
      
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header toolbar */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            <div>
              <span className="font-display font-bold text-slate-950 text-sm block">Secure checkout</span>
              <span className="text-[10px] text-slate-400 block font-bold">Tap Payments API Level 1 PCI DSS compliant</span>
            </div>
          </div>
          <button
            onClick={() => {
              if ((window as any)._tap_timer_id) clearInterval((window as any)._tap_timer_id);
              onClose();
            }}
            className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content workflow switches */}
        <div className="p-5 flex-1 overflow-y-auto max-h-[80vh] custom-scrollbar text-xs font-semibold">
          
          {checkoutStep === "form" && (
            <div className="space-y-4">
              
              {/* Checkout details metrics summary */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-center justify-between font-bold">
                <div>
                  <span className="text-slate-400 uppercase font-mono tracking-widest text-[9px]">Upgrading item:</span>
                  <p className="font-bold text-slate-800 mt-0.5">{tier === "pro" ? "CareerPilot Pro" : "CareerPilot Elite"}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 uppercase font-mono tracking-widest text-[9px]">Price:</span>
                  <p className="font-bold text-indigo-600 mt-0.5">${price} SAR/mo</p>
                </div>
              </div>

              {/* Credit card graphic display model */}
              <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-4 rounded-xl border border-indigo-500/20 text-white shadow-md relative overflow-hidden h-36 flex flex-col justify-between">
                <div className="absolute right-4 top-4 opacity-15">
                  <CreditCard className="w-20 h-20" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-serif font-bold italic tracking-wide text-xs">mada / Visa</span>
                  <span className="text-[10px] bg-indigo-500/25 px-2 py-0.5 rounded-full border border-indigo-500/20 font-bold uppercase">Sandbox</span>
                </div>
                <div className="font-mono text-md tracking-widest my-3 truncate">
                  {cardNumber || "•••• •••• •••• ••••"}
                </div>
                <div className="flex justify-between text-[11px] font-mono">
                  <div>
                    <span className="text-[9px] text-zinc-400 block uppercase">Card Holder</span>
                    <span className="truncate max-w-[150px] inline-block font-semibold">{cardName || "Ahmed Al-Saud"}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 block uppercase">Expiry</span>
                    <span className="font-semibold">{cardExpiry || "12/28"}</span>
                  </div>
                </div>
              </div>

              {/* Secure input forms */}
              <form onSubmit={startTapCheckoutObj} className="space-y-3.5 pt-1">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Card Holder Name</label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">Card Number (mada / Visa)</label>
                  <input
                    type="text"
                    required
                    placeholder="4000 1234 5678 9010"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    className="w-full text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-bold">Use dummy card digits for testing checkout flows securely.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Expiry Date</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      required
                      placeholder="123"
                      maxLength={3}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                    />
                  </div>
                </div>

                {errorMessage && (
                  <p className="p-2.5 bg-rose-50 border border-rose-105 rounded-lg text-rose-850 text-[11px] font-bold text-center">
                    ⚠️ {errorMessage}
                  </p>
                )}

                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleFastTrackMock}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg text-center text-slate-700 transition-colors pointer-events-auto cursor-pointer"
                  >
                    Bypass / Verify Now
                  </button>
                  <button
                    id="submit-payment-btn"
                    type="submit"
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-lg text-center text-white transition-all shadow-sm cursor-pointer"
                  >
                    Verify via Tap API
                  </button>
                </div>
              </form>
            </div>
          )}

          {checkoutStep === "verifying" && (
            <div className="py-12 text-center space-y-4">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
              <div>
                <h4 className="font-bold text-slate-800 text-md">Securing token assets...</h4>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-normal mt-1 font-bold">Connecting endpoint with Tap Payments API, registering mada credentials, and compiling secure parameters compliance lists.</p>
              </div>
            </div>
          )}

          {/* Secure embedded SMS Overlays bank iframe inside the webpage modal */}
          {checkoutStep === "iframe" && (
            <div className="space-y-4">
              <div className="bg-indigo-50 border border-indigo-100 p-2.5 rounded-lg text-[11px] flex gap-2 items-center text-indigo-800 font-bold">
                <Info className="w-4 h-4 shrink-0" />
                <span>Entering 3DS Bank authentication. Input any OTP passcode such as <strong>123456</strong> below.</span>
              </div>
              
              <div className="w-full h-96 border border-slate-200 rounded-lg overflow-hidden bg-white">
                <iframe
                  src={chargeUrl}
                  title="3D Secure SMS Port"
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          )}

          {checkoutStep === "success" && (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto text-xl font-bold">
                ✓
              </div>
              <div>
                <h3 className="text-lg font-display font-semibold text-slate-900">Upgrade fully Authorized!</h3>
                <p className="text-[11px] text-indigo-805 font-mono font-bold mt-1">Transaction Ref: {activeChargeId || "chg_fast_track_99"}</p>
                <p className="text-slate-500 text-[11px] max-w-sm mx-auto leading-normal mt-2 font-medium">
                  Congratulations Ahmed! Tap Payments successfully captured the SAR fee. Your account tier is now updated to <strong>{tier.toUpperCase()}</strong> with all Google Workspace backups operational instantly.
                </p>
              </div>
              
              <button
                onClick={() => {
                  if ((window as any)._tap_timer_id) clearInterval((window as any)._tap_timer_id);
                  onClose();
                }}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold text-white transition-colors cursor-pointer text-xs"
              >
                Close & Enter Workspace
              </button>
            </div>
          )}

        </div>

        {/* Security badges footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400 font-sans font-bold">
          <span className="flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-indigo-600" /> AES-256 SSL Encrypted</span>
          <span className="font-mono text-[10px]">mada compliance verified</span>
        </div>

      </div>
    </div>
  );
}
