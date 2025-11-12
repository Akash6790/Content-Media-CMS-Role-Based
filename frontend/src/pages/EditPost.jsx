// frontend/src/pages/EditPost.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api, getFileUrl } from '../utils/auth';

export default function EditPost() {
  const { id } = useParams();
  const nav = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', body: '', imageFile: null });
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/posts/' + id);
        setPost(res.data);
        setForm({ title: res.data.title, body: res.data.body, imageFile: null });
      } catch (err) {
        setMsg({ type: 'error', text: err.response?.data?.message || 'Cannot load post' });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const update = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('body', form.body);
      if (form.imageFile) fd.append('image', form.imageFile);
      const res = await api.put('/posts/' + id, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setPost(res.data);
      setMsg({ type: 'success', text: 'Post updated' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    }
  };

  const remove = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete('/posts/' + id);
      alert('Post deleted');
      nav('/');
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  if (loading) return <div className="min-h-screen p-4">Loading...</div>;
  if (!post) return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto p-4 bg-white rounded shadow">Post not found</div>
    </div>
  );

  return (
    <div className="min-h-screen p-4">
      <nav className="flex items-center justify-between mb-4">
        <div className="text-lg font-bold">Edit Post</div>
        <div className="flex gap-3">
          <Link to="/" className="p-2 bg-gray-200 rounded">Dashboard</Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto space-y-4">
        {msg && <div className={'p-2 ' + (msg.type === 'error' ? 'bg-red-100' : 'bg-green-100')}>{msg.text}</div>}

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Post Details</h3>
          <div className="text-sm text-gray-600 mb-4">By {post.author?.name || 'Unknown'}</div>
          <form onSubmit={update} className="space-y-3">
            <input
              className="w-full p-2 border"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Title"
            />
            <textarea
              className="w-full p-2 border"
              value={form.body}
              onChange={e => setForm({ ...form, body: e.target.value })}
              placeholder="Body"
              rows={8}
            />
            <div>
              <div className="mb-2">Replace image (optional)</div>
              <input type="file" accept="image/*" onChange={e=>setForm({...form, imageFile: e.target.files[0]})} />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="p-2 bg-blue-600 text-white rounded">Update</button>
              <button type="button" onClick={remove} className="p-2 bg-red-500 text-white rounded">Delete</button>
              <button type="button" onClick={() => nav('/')} className="p-2 bg-gray-200 rounded">Cancel</button>
            </div>
          </form>
        </div>

        {post.image && post.image.url && (
          <div className="bg-white p-4 rounded shadow">
            <h4 className="font-semibold">Current image</h4>
            <img src={getFileUrl(post.image.url)} alt={post.title} className="max-w-full h-auto rounded mt-2" />
            <div className="mt-3">
              <a href={getFileUrl(post.image.url)} download={post.image.originalname} className="p-2 bg-gray-200 rounded">Download</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
