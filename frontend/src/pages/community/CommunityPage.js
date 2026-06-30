import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { Heart, MessageCircle, Plus, X, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['General', 'Announcements', 'Recognition', 'Questions', 'Social'];

const CATEGORY_COLORS = {
  General: { bg: '#EDF2F7', color: '#4A5568' },
  Announcements: { bg: '#EBF8FF', color: '#2B6CB0' },
  Recognition: { bg: '#F0FFF4', color: '#276749' },
  Questions: { bg: '#FFFBEB', color: '#92400E' },
  Social: { bg: '#FAF5FF', color: '#553C9A' },
};

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
  return new Date(dateStr).toLocaleDateString('en-ZA');
}

function Avatar({ initials, size = 36, bg }) {
  const colors = ['#3182CE', '#E53E3E', '#38A169', '#D69E2E', '#805AD5', '#DD6B20'];
  const color = bg || colors[initials.charCodeAt(0) % colors.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: color,
      color: '#fff', fontWeight: 700, fontSize: size * 0.36,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

function CategoryBadge({ category }) {
  const style = CATEGORY_COLORS[category] || { bg: '#EDF2F7', color: '#4A5568' };
  return (
    <span style={{
      background: style.bg, color: style.color,
      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 12,
      letterSpacing: '0.02em',
    }}>
      {category}
    </span>
  );
}

function CommentSection({ postId, initialComments }) {
  const [comments, setComments] = useState(initialComments || []);
  const [text, setText] = useState('');

  const submit = () => {
    if (!text.trim()) return;
    const newComment = {
      id: `c-${Date.now()}`,
      author_name: 'You',
      author_initials: 'YO',
      body: text.trim(),
      created_at: new Date().toISOString(),
    };
    setComments((prev) => [...prev, newComment]);
    setText('');
  };

  return (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4 }}>
      {comments.map((c) => (
        <div key={c.id} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
          <Avatar initials={c.author_initials} size={28} />
          <div style={{ background: 'var(--surface)', borderRadius: 8, padding: '6px 12px', flex: 1 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{c.author_name}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 8 }}>{timeAgo(c.created_at)}</span>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--text)' }}>{c.body}</p>
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
        <Avatar initials="YO" size={28} />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Write a comment…"
          style={{ flex: 1, borderRadius: 20, padding: '6px 14px', fontSize: 13 }}
        />
        <button
          onClick={submit}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', padding: 4 }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

function PostCard({ post }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes_count || 0);
  const [showComments, setShowComments] = useState(false);

  const toggleLike = () => {
    setLiked((l) => !l);
    setLikeCount((n) => n + (liked ? -1 : 1));
  };

  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 20, marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
        <Avatar initials={post.author_initials} size={40} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{post.author_name}</span>
            <CategoryBadge category={post.category} />
            <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 'auto' }}>{timeAgo(post.created_at)}</span>
          </div>
          <h3 style={{ margin: '6px 0 4px', fontSize: 15, fontWeight: 700 }}>{post.title}</h3>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text)', lineHeight: 1.55 }}>{post.body}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
        <button
          onClick={toggleLike}
          style={{
            display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none',
            cursor: 'pointer', color: liked ? '#E53E3E' : 'var(--text-muted)', fontSize: 13, padding: 0,
          }}
        >
          <Heart size={15} fill={liked ? '#E53E3E' : 'none'} />
          {likeCount}
        </button>
        <button
          onClick={() => setShowComments((s) => !s)}
          style={{
            display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none',
            cursor: 'pointer', color: 'var(--text-muted)', fontSize: 13, padding: 0,
          }}
        >
          <MessageCircle size={15} />
          {post.comments?.length || 0} {post.comments?.length === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      {showComments && (
        <CommentSection postId={post.id} initialComments={post.comments || []} />
      )}
    </div>
  );
}

export default function CommunityPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', category: 'General' });

  useEffect(() => {
    api.get('/community/posts')
      .then((res) => setPosts(res.data.data || res.data || []))
      .catch(() => toast.error('Failed to load posts'))
      .finally(() => setLoading(false));
  }, []);

  const submitPost = () => {
    if (!form.title.trim() || !form.body.trim()) {
      toast.error('Please fill in title and body');
      return;
    }
    const newPost = {
      id: `cp-${Date.now()}`,
      author_name: 'You',
      author_initials: 'YO',
      category: form.category,
      title: form.title.trim(),
      body: form.body.trim(),
      likes_count: 0,
      created_at: new Date().toISOString(),
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    setForm({ title: '', body: '', category: 'General' });
    setShowForm(false);
    toast.success('Post created');
  };

  return (
    <div style={{ padding: 24, maxWidth: 760, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Community</h1>
          <p style={{ color: 'var(--text-muted)' }}>Internal social feed — share, celebrate, and connect</p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)}>
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Cancel' : 'Create Post'}
        </Button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 20, marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15 }}>New Post</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Post title"
              style={{ fontSize: 14 }}
            />
            <textarea
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="What's on your mind?"
              rows={4}
              style={{ fontSize: 14, resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                style={{ width: 180 }}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <Button onClick={submitPost} style={{ marginLeft: 'auto' }}>Post</Button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading feed…</p>
      ) : posts.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No posts yet. Be the first to post!</p>
      ) : (
        posts.map((p) => <PostCard key={p.id} post={p} />)
      )}
    </div>
  );
}
