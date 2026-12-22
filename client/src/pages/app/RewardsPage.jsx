import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Trophy, Gift, Flame, Award, Star, CheckCircle2,
  Sparkles, ArrowRight, Copy, Tag, Zap, ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function RewardsPage() {
  const { authFetch, user, refreshUser } = useAuth();
  const { addToast } = useNotification();

  const [rewards, setRewards] = useState([]);
  const [myRewards, setMyRewards] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'my_rewards' | 'leaderboard'

  useEffect(() => {
    fetchRewardsData();
  }, []);

  const fetchRewardsData = async () => {
    try {
      setLoading(true);
      const [rRes, myRes, lRes] = await Promise.all([
        authFetch('/api/rewards'),
        authFetch('/api/rewards/my-rewards'),
        authFetch('/api/rewards/leaderboard')
      ]);
      const rData = await rRes.json();
      const myData = await myRes.json();
      const lData = await lRes.json();

      if (rData.success) setRewards(rData.rewards || []);
      if (myData.success) setMyRewards(myData.userRewards || []);
      if (lData.success) setLeaderboard(lData.leaderboard || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (reward) => {
    if ((user?.points || 0) < reward.points_cost) {
      addToast({
        title: 'Insufficient Points',
        message: `You need ${reward.points_cost} points, but have ${user?.points || 0}. Keep logging to earn more!`,
        type: 'warning'
      });
      return;
    }

    try {
      const res = await authFetch(`/api/rewards/${reward.id}/redeem`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        addToast({ title: 'Coupon Unlocked! 🎉', message: `Coupon: ${data.couponCode}`, type: 'success' });
        refreshUser();
        fetchRewardsData();
        setActiveTab('my_rewards');
      } else {
        addToast({ title: 'Redemption Failed', message: data.message, type: 'error' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyCoupon = (code) => {
    navigator.clipboard.writeText(code);
    addToast({ title: 'Copied to Clipboard! 📋', message: code, type: 'info' });
  };

  const currentPoints = user?.points || 480;
  const currentStreak = user?.streak_days || 7;

  // Level computation
  const userLevel = currentPoints > 1000 ? 'Wellness Champion (Lvl 4)' : currentPoints > 500 ? 'Health Pro (Lvl 3)' : currentPoints > 250 ? 'Habit Builder (Lvl 2)' : 'Health Novice (Lvl 1)';

  const badges = [
    { title: '7-Day Streak Master', icon: '🔥', desc: 'Logged vitals 7 consecutive days', unlocked: currentStreak >= 7 },
    { title: 'Medication Adherence 95%', icon: '💊', desc: '100% compliance on daily prescriptions', unlocked: true },
    { title: 'Hydration Champion', icon: '💧', desc: 'Reached 3,000ml water goal 5 times', unlocked: true },
    { title: '10k Steps Hero', icon: '👟', desc: 'Completed 10,000 steps daily challenge', unlocked: true }
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner with Points & Level */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-600 via-orange-600 to-primary-600 text-white shadow-xl shadow-amber-600/15 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-sm">
            <Trophy className="w-3.5 h-3.5" />
            <span>Wellora Gamification & Rewards</span>
          </div>
          <h1 className="text-3xl font-extrabold font-display">
            {currentPoints} Wellness Points
          </h1>
          <p className="text-xs text-amber-100 max-w-md">
            Earned by maintaining medicine adherence, drinking water, hitting 10k steps, and logging vitals.
          </p>
          <div className="pt-2 flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-white text-amber-900 font-bold text-xs shadow">
              {userLevel}
            </span>
            <span className="px-3 py-1 rounded-full bg-black/20 text-white font-bold text-xs flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-300 fill-current" />
              <span>{currentStreak}-Day Active Streak</span>
            </span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex sm:flex-col gap-2 flex-shrink-0 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'catalog' ? 'bg-white text-slate-900 shadow' : 'bg-black/20 text-white hover:bg-black/30'
            }`}
          >
            Redeem Coupons
          </button>
          <button
            onClick={() => setActiveTab('my_rewards')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'my_rewards' ? 'bg-white text-slate-900 shadow' : 'bg-black/20 text-white hover:bg-black/30'
            }`}
          >
            My Vouchers ({myRewards.length})
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'leaderboard' ? 'bg-white text-slate-900 shadow' : 'bg-black/20 text-white hover:bg-black/30'
            }`}
          >
            Leaderboard
          </button>
        </div>
      </div>

      {/* ACHIEVEMENT BADGES STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {badges.map((b, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3"
          >
            <div className="text-3xl">{b.icon}</div>
            <div>
              <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1">
                <span>{b.title}</span>
                {b.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              </div>
              <div className="text-[10px] text-slate-500">{b.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* TAB 1: REWARDS CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Partner Reward Vouchers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {rewards.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-amber-400 transition-colors"
              >
                <div className="space-y-3">
                  <img src={r.image_url} alt={r.partner_name} className="w-full h-32 rounded-2xl object-cover" />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{r.partner_category}</span>
                    <span className="text-xs font-black text-amber-600 dark:text-amber-400">{r.points_cost} Pts</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{r.title}</h3>
                  <div className="text-xs font-bold text-emerald-600">{r.discount_text}</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{r.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => handleRedeem(r)}
                    className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow transition-all hover:scale-105"
                  >
                    Redeem Voucher ({r.points_cost} Pts)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MY REDEEMED VOUCHERS */}
      {activeTab === 'my_rewards' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            My Unlocked Coupon Codes
          </h2>

          {myRewards.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              No rewards redeemed yet. Choose a partner coupon from the catalog.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myRewards.map((myR) => (
                <div
                  key={myR.id}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-dashed border-emerald-400 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{myR.partner_name}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700">
                      Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{myR.title}</p>

                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                    <code className="font-mono font-bold text-xs text-primary-600 dark:text-primary-400">{myR.coupon_code}</code>
                    <button
                      onClick={() => copyCoupon(myR.coupon_code)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                      title="Copy Coupon"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-[10px] text-slate-400">
                    Expires: {myR.expiry_date || 'Dec 2026'} · Redeemable at partner checkout
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Community Wellness Leaderboard</h2>
            <span className="text-xs text-slate-400">Top Health Achievers this Month</span>
          </div>

          <div className="space-y-2">
            {leaderboard.map((leader, idx) => (
              <div
                key={leader.id}
                className={`p-3.5 rounded-2xl flex items-center justify-between ${
                  leader.id === user?.id ? 'bg-primary-50 dark:bg-primary-950/60 border border-primary-300' : 'bg-slate-50 dark:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    idx === 0 ? 'bg-amber-400 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-950' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600'
                  }`}>
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{leader.display_name || leader.name}</div>
                    <div className="text-[10px] text-slate-400">{leader.streak_days}d streak · Health Score {leader.health_score}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-black text-sm text-primary-600 dark:text-primary-400">{leader.points}</span>
                  <span className="text-[10px] text-slate-400 block">points</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
