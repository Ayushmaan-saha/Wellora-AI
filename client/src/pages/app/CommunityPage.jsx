import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Flame, Users, Heart, MessageCircle, Send, Plus,
  ShieldCheck, CheckCircle2, User, Sparkles, X, Filter
} from 'lucide-react';

export default function CommunityPage() {
  const { authFetch, user } = useAuth();
  const { addToast } = useNotification();

  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'challenges'
  const [challenges, setChallenges] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Post Form
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'General',
    is_anonymous: false
  });

  // Comment input per post
  const [commentInputs, setCommentInputs] = useState({});

  useEffect(() => {
    fetchCommunityData();
  }, []);

  const fetchCommunityData = async () => {
    try {
      setLoading(true);
      const [cRes, pRes] = await Promise.all([
        authFetch('/api/community/challenges'),
        authFetch('/api/community/posts')
      ]);
      const cData = await cRes.json();
      const pData = await pRes.json();

      if (cData.success) setChallenges(cData.challenges || []);
      if (pData.success) setPosts(pData.posts || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinChallenge = async (id) => {
    try {
      const res = await authFetch(`/api/community/challenges/${id}/join`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Challenge Joined! 🏃', message: data.message, type: 'success' });
        fetchCommunityData();
      } else {
        addToast({ title: 'Notice', message: data.message, type: 'info' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify(newPost)
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Post Published! 🌟', message: data.message, type: 'success' });
        setPostModalOpen(false);
        setNewPost({ title: '', content: '', category: 'General', is_anonymous: false });
        fetchCommunityData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikePost = async (id) => {
    try {
      await authFetch(`/api/community/posts/${id}/like`, { method: 'POST' });
      fetchCommunityData();
    } catch (e) {}
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await authFetch(`/api/community/posts/${postId}/comment`, {
        method: 'POST',
        body: JSON.stringify({ content: text })
      });
      const data = await res.json();
      if (data.success) {
        setCommentInputs({ ...commentInputs, [postId]: '' });
        fetchCommunityData();
      }
    } catch (e) {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-orange-500" />
            <span>Wellora Community & Health Challenges</span>
          </h1>
          <p className="text-xs text-slate-500">
            Join group habit challenges, share health victories, and connect with fellow wellness seekers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab Switch */}
          <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'feed' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              Wellness Feed
            </button>
            <button
              onClick={() => setActiveTab('challenges')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'challenges' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              Active Challenges ({challenges.length})
            </button>
          </div>

          <button
            onClick={() => setPostModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Share Story (+20 Pts)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: COMMUNITY FEED */}
      {activeTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Feed Column */}
          <div className="lg:col-span-2 space-y-5">
            {posts.map((post) => (
              <div
                key={post.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4"
              >
                {/* Author Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {post.is_anonymous ? (
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 flex items-center justify-center font-bold text-xs">
                        ?
                      </div>
                    ) : (
                      <img src={post.author_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'} alt={post.author_name} className="w-10 h-10 rounded-full object-cover" />
                    )}
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white">{post.author_name}</div>
                      <div className="text-[10px] text-slate-400">{post.created_at?.substring(0, 10)} · <span className="text-primary-600 font-semibold">{post.category}</span></div>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600">
                    {post.category}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{post.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Like & Comments Action Bar */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4 text-xs">
                  <button
                    onClick={() => handleLikePost(post.id)}
                    className="flex items-center gap-1.5 text-rose-500 hover:scale-105 transition-transform font-bold"
                  >
                    <Heart className="w-4 h-4 fill-rose-500" />
                    <span>{post.likes_count} Likes</span>
                  </button>
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    <span>{post.comments?.length || post.comments_count || 0} Comments</span>
                  </span>
                </div>

                {/* Comments Thread */}
                {post.comments && post.comments.length > 0 && (
                  <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800/60">
                    {post.comments.map((comm) => (
                      <div key={comm.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{comm.author_name}: </span>
                        <span className="text-slate-600 dark:text-slate-300">{comm.content}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Comment Input */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    placeholder="Write a supportive comment..."
                    className="flex-1 px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                  <button
                    onClick={() => handleAddComment(post.id)}
                    className="px-3 py-2 bg-primary-600 text-white rounded-xl text-xs font-bold"
                  >
                    Post
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar Highlight: Featured Challenges */}
          <div className="space-y-5">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Habit Challenges</h3>
                <span className="text-xs text-orange-500 font-bold">Earn Points</span>
              </div>

              <div className="space-y-3">
                {challenges.slice(0, 3).map((c) => (
                  <div key={c.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 dark:text-white">{c.title}</span>
                      <span className="text-amber-500">+{c.reward_points} Pts</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{c.description}</p>
                    <button
                      onClick={() => handleJoinChallenge(c.id)}
                      disabled={c.isJoined}
                      className={`w-full py-1.5 rounded-lg text-xs font-bold ${
                        c.isJoined ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-600 text-white hover:bg-primary-700'
                      }`}
                    >
                      {c.isJoined ? '✓ Joined & Tracking' : 'Join Challenge'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVE CHALLENGES FULL VIEW */}
      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <img src={c.image_url} alt={c.title} className="w-full h-36 rounded-2xl object-cover" />
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-950 text-orange-600 uppercase">
                    {c.category} · {c.duration_days} Days
                  </span>
                  <span className="font-black text-xs text-amber-500">+{c.reward_points} Pts</span>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white">{c.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{c.description}</p>

                {c.isJoined && (
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-500">Your Progress:</span>
                      <span className="text-primary-600">{c.userProgress} / {c.target_value} {c.target_unit}</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary-500 h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.round((c.userProgress / c.target_value) * 100))}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleJoinChallenge(c.id)}
                  disabled={c.isJoined}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
                    c.isJoined
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                      : 'bg-primary-600 hover:bg-primary-700 text-white shadow'
                  }`}
                >
                  {c.isJoined ? '✓ Active in Challenge' : 'Join Challenge (+150 Pts)'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE POST MODAL */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Share with Community</h3>
              <button onClick={() => setPostModalOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Post Title *</label>
                <input
                  type="text"
                  required
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="e.g. Lowered my fasting sugar by 15 points with evening walks!"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Topic Category</label>
                <select
                  value={newPost.category}
                  onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                >
                  <option value="General">General Wellness</option>
                  <option value="Fitness">Fitness & Activity</option>
                  <option value="Mental Health">Mental Well-Being</option>
                  <option value="Chronic Care">Chronic Care & Diet</option>
                  <option value="Nutrition">Nutrition & Hydration</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Your Story / Tips *</label>
                <textarea
                  required
                  rows="4"
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  placeholder="Share what worked for you to inspire other members..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="anonCheck"
                  checked={newPost.is_anonymous}
                  onChange={(e) => setNewPost({ ...newPost, is_anonymous: e.target.checked })}
                  className="rounded text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="anonCheck" className="text-slate-600 dark:text-slate-400 font-medium">
                  Post anonymously (hides your name & avatar)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPostModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md"
                >
                  Publish (+20 Pts)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
