import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  CreditCard, Check, Sparkles, ShieldCheck, Download,
  ArrowRight, CheckCircle2, Lock, X, Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function SubscriptionPage() {
  const { user, upgradePlan } = useAuth();
  const { addToast } = useNotification();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('rahul@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [paying, setPaying] = useState(false);

  const plans = [
    {
      id: 'free',
      name: 'Freemium',
      title: 'Free Forever',
      price: '₹0',
      period: 'forever',
      features: [
        'Vitals Tracking (Weight, BP, Steps)',
        'Basic Medicine Reminders',
        '5 AI Health Assistant queries / day',
        'Standard Health Vault (10 records)'
      ]
    },
    {
      id: 'premium_individual',
      name: 'Premium Individual',
      title: 'Pro Care Shield',
      price: '₹299',
      period: 'per month',
      popular: true,
      features: [
        'Unlimited AI Health Assistant & Voice Input',
        'Live Smartwatch & Band Sync (Apple/Fitbit)',
        'Early Risk Anomaly Alert Engine',
        'Unlimited Vault Records + PDF Health Passport',
        '20% Partner Pharmacy Discounts'
      ]
    },
    {
      id: 'premium_family',
      name: 'Premium Family',
      title: 'Family Multi-Shield',
      price: '₹599',
      period: 'per month',
      features: [
        'Up to 6 Family Member Profiles',
        'Elderly Caregiver SOS Missed Dose Alerts',
        'Free Annual Diagnostic Checkup Voucher',
        'Up to 20% Health Insurance Premium Rebate',
        'Priority 24/7 Telehealth Physician Access'
      ]
    }
  ];

  const handleOpenCheckout = (plan) => {
    setSelectedPlan(plan);
    setCheckoutModalOpen(true);
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    setPaying(true);

    setTimeout(async () => {
      setPaying(false);
      const ok = await upgradePlan(selectedPlan.id);
      if (ok) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
        setCheckoutModalOpen(false);
      }
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
          <CreditCard className="w-6 h-6 text-primary-600" />
          <span>Subscription Plans & Invoices</span>
        </h1>
        <p className="text-xs text-slate-500">
          Manage your active membership tier, compare features, and access downloadable payment receipts.
        </p>
      </div>

      {/* ACTIVE PLAN BADGE */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <div className="text-xs text-primary-400 font-bold uppercase tracking-wider">Current Membership</div>
          <h2 className="text-2xl font-black font-display capitalize">
            {user?.plan?.replace('_', ' ') || 'Free'} Tier
          </h2>
          <p className="text-xs text-slate-300">
            Next billing renewal: <strong>November 15, 2026</strong> · Unlimited cloud storage active
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
            ● Active Status
          </span>
        </div>
      </div>

      {/* PLANS COMPARISON GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => {
          const isCurrent = (user?.plan || 'free') === p.id;
          return (
            <div
              key={p.id}
              className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between space-y-5 transition-all relative ${
                p.popular
                  ? 'border-2 border-primary-500 shadow-xl'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              {p.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary-600 text-white text-[10px] font-black uppercase tracking-wider">
                  Recommended
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{p.name}</span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{p.title}</h3>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {p.price} <span className="text-xs font-normal text-slate-400">/ {p.period}</span>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {p.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  disabled={isCurrent}
                  onClick={() => handleOpenCheckout(p)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
                    isCurrent
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default'
                      : 'bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-600/20'
                  }`}
                >
                  {isCurrent ? 'Current Plan' : `Upgrade to ${p.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* BILLING INVOICES TABLE */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Past Billing Invoices</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                <th className="pb-3 font-semibold">Invoice ID</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Plan Description</th>
                <th className="pb-3 font-semibold">Amount</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                { id: 'INV-2026-0921', date: '2026-09-15', desc: 'Premium Individual Plan (Annual)', amount: '₹2,999', status: 'Paid' },
                { id: 'INV-2026-0814', date: '2026-08-15', desc: 'Comprehensive Health Vault Add-on', amount: '₹199', status: 'Paid' }
              ].map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 font-mono font-bold text-slate-700 dark:text-slate-300">{inv.id}</td>
                  <td className="py-3 text-slate-500">{inv.date}</td>
                  <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">{inv.desc}</td>
                  <td className="py-3 font-bold text-slate-900 dark:text-white">{inv.amount}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700">
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => addToast({ title: 'Invoice Downloaded 📥', message: `${inv.id}.pdf downloaded.`, type: 'success' })}
                      className="p-1.5 text-primary-600 hover:text-primary-700 rounded-lg hover:bg-slate-100"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOCK PAYMENT GATEWAY MODAL (Razorpay / Stripe styling) */}
      {checkoutModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in zoom-in-95">
            {/* Gateway Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-500" />
                <span className="font-bold text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Wellora Secure Checkout
                </span>
              </div>
              <button onClick={() => setCheckoutModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
              <div className="text-xs text-slate-500">Upgrading to:</div>
              <div className="font-bold text-base text-slate-900 dark:text-white">{selectedPlan.title}</div>
              <div className="text-sm font-black text-primary-600">{selectedPlan.price} {selectedPlan.period}</div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Select Payment Method:</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${
                    paymentMethod === 'upi' ? 'bg-primary-50 dark:bg-primary-950 border-primary-500 text-primary-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  UPI ID
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${
                    paymentMethod === 'card' ? 'bg-primary-50 dark:bg-primary-950 border-primary-500 text-primary-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Credit Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${
                    paymentMethod === 'netbanking' ? 'bg-primary-50 dark:bg-primary-950 border-primary-500 text-primary-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  NetBanking
                </button>
              </div>
            </div>

            <form onSubmit={handleProcessPayment} className="space-y-4 text-xs">
              {paymentMethod === 'upi' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Enter UPI VPA ID</label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                  />
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="space-y-2">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="MM/YY" defaultValue="08/29" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
                    <input type="password" placeholder="CVV" defaultValue="821" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={paying}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-xs shadow-lg shadow-primary-600/30 flex items-center justify-center gap-2"
              >
                <span>{paying ? 'Processing 256-bit Payment...' : `Pay ${selectedPlan.price} & Activate Plan`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
