import React, {useState, useEffect} from 'react';
import { api, getFileUrl, logout } from '../utils/auth';
import { Link } from 'react-router-dom';

/**
 * Dashboard with:
 * - image always visible
 * - click comment icon -> shows comments panel for that post
 * - click image -> toggles an overlay card for that post and hides comments
 */

export default function Dashboard(){
  const [posts, setPosts] = useState([]);
  // UI state per post: { [postId]: { showComments: bool, showCard: bool } }
  const [uiState, setUiState] = useState({});
  const [form, setForm] = useState({title:'', body:'', imageFile: null});
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const load = async ()=> {
    try {
      const res = await api.get('/posts');
      setPosts(res.data || []);
      // initialize uiState for new posts (preserve existing)
      setUiState(prev => {
        const next = {...prev};
        (res.data || []).forEach(p => {
          if (!next[p._id]) next[p._id] = { showComments: false, showCard: false };
        });
        return next;
      });
    } catch (err) {
      console.error('Failed loading posts', err);
      setPosts([]);
    }
  };
  useEffect(()=>{ load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('body', form.body);
      if (form.imageFile) fd.append('image', form.imageFile);
      const res = await api.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setPosts(prev=>[res.data, ...prev]);
      setForm({title:'', body:'', imageFile: null});
      alert('Post created');
      // set ui state for new post
      setUiState(prev => ({...prev, [res.data._id]: { showComments:false, showCard:false }}));
    } catch (err) {
      console.error('create post error', err);
      alert(err.response?.data?.message || 'Create failed');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.delete('/posts/' + id);
      setPosts(prev=>prev.filter(p=>p._id !== id));
    } catch (err) { console.error(err); alert(err.response?.data?.message || 'Delete failed'); }
  };

  const toggleLike = async (id) => {
    try {
      await api.post('/posts/' + id + '/like');
      await load(); // reload to update like state
    } catch (err) { console.error(err); }
  };

  const addComment = async (id, text, cb) => {
    if (!text) return;
    try {
      await api.post('/posts/' + id + '/comments', { text });
      await load();
      if (cb) cb();
    } catch (err) { console.error(err); alert(err.response?.data?.message || 'Add comment failed'); }
  };

  const deleteComment = async (postId, commentId) => {
    if (!confirm('Delete comment?')) return;
    try {
      await api.delete(`/posts/${postId}/comments/${commentId}`);
      await load();
    } catch (err) { console.error(err); alert(err.response?.data?.message || 'Delete failed'); }
  };

  // UI toggles
  const onClickCommentIcon = (postId) => {
    setUiState(prev => {
      const next = {...prev};
      // toggle comments for this post and hide card
      next[postId] = { ...(next[postId] || {}), showComments: !(next[postId]?.showComments), showCard: false };
      return next;
    });
  };
  const onClickImage = (postId) => {
    setUiState(prev => {
      const next = {...prev};
      // toggle card for this post and hide comments
      next[postId] = { ...(next[postId] || {}), showCard: !(next[postId]?.showCard), showComments: false };
      return next;
    });
  };

  return (
    <div className="min-h-screen p-4">
      <nav className="flex items-center justify-between mb-4">
        <div className="text-lg font-bold">Content & Media CMS</div>
        <div className="flex gap-3">
          {user?.role==='admin' && <Link to="/admin" className="p-2 bg-gray-200 rounded">Admin Panel</Link>}
          <button onClick={()=>logout()} className="p-2 bg-red-500 text-white rounded">Logout</button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto">
        {/* Profile card */}
        <section className="mb-6 p-4 bg-white rounded shadow">
          <h3 className="font-semibold">Profile</h3>
          <div>Name: {user?.name}</div>
          <div>Username: {user?.username}</div>
          <div>Email: {user?.email}</div>
          <div>Age: {user?.age}</div>
          <div>Role: {user?.role}</div>
        </section>

        {/* Create post */}
        <section className="mb-6 p-4 bg-white rounded shadow">
          <h3 className="font-semibold">Create Post (image optional)</h3>
          <form onSubmit={create} className="space-y-3">
            <input className="w-full p-2 border" placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/>
            <textarea className="w-full p-2 border" placeholder="Body" value={form.body} onChange={e=>setForm({...form, body:e.target.value})}/>
            <input type="file" accept="image/*" onChange={e=>setForm({...form, imageFile: e.target.files[0]})} />
            <button className="w-full p-2 bg-blue-600 text-white">Create</button>
          </form>
        </section>

        {/* Posts feed */}
        <section className="space-y-6">
          {posts.map(p => {
            const state = uiState[p._id] || { showComments: false, showCard: false };
            return (
              <div key={p._id} className="relative p-0 bg-white rounded shadow overflow-hidden">
                {/* Image container - ALWAYS visible */}
                <div className="relative">
                  {p.image && p.image.url ? (
                    <img
                      src={getFileUrl(p.image.url)}
                      alt={p.title}
                      className="w-full h-[420px] object-cover rounded-md shadow-sm z-0 cursor-pointer"
                      onClick={() => onClickImage(p._id)}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/placeholder-image.png';
                      }}
                    />
                  ) : (
                    <div className="w-full h-[220px] bg-gray-100 flex items-center justify-center text-gray-500 rounded-md">No image</div>
                  )}

                  {/* Top overlay (author + three dots) */}
                  <div className="absolute top-3 left-4 right-4 flex items-center justify-between z-20">
                    <div className="bg-black bg-opacity-40 text-white px-3 py-1 rounded-md">
                      <div className="text-sm font-semibold">{p.author?.name}</div>
                      <div className="text-xs">{p.author?.username}</div>
                    </div>
                    <div className="bg-black bg-opacity-20 text-white px-2 py-1 rounded-md">•••</div>
                  </div>

                  {/* Bottom icons (likes, comment icon, download) */}
                  <div className="absolute bottom-4 left-4 flex items-center gap-3 z-20">
                    <button onClick={() => toggleLike(p._id)} className="bg-white bg-opacity-90 p-2 rounded-md shadow-sm">👍 {p.likes?.length || 0}</button>
                    <button onClick={() => onClickCommentIcon(p._id)} className="bg-white bg-opacity-90 p-2 rounded-md shadow-sm">💬 {p.comments?.length || 0}</button>
                    {p.image && p.image.url && (
                      <a
                        href={`${api.defaults.baseURL.replace('/api/v1','')}${p.image.url}`}
                        download={p.image.originalname}
                        className="bg-white bg-opacity-90 p-2 rounded-md shadow-sm"
                      >
                        ⬇️
                      </a>
                    )}
                  </div>

                  {/* Overlay card shown when showCard true - small card (not full-cover) */}
                  {state.showCard && (
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30">
                      <div
                        className="w-[92%] max-w-3xl bg-zinc-200/95 backdrop-blur-sm rounded-lg shadow-2xl ring-1 ring-gray-300 p-5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900">{p.title}</h3>
                            <div className="text-sm text-gray-600 mt-1">By {p.author?.name}</div>
                            <p className="mt-3 text-gray-800">{p.body}</p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            {(user?.role==='admin' || (user && p.author && user.id === p.author._id)) && (
                              <>
                                <Link to={`/posts/${p._id}/edit`} className="px-3 py-1 bg-yellow-400 text-black rounded-md shadow">Edit</Link>
                                <button onClick={()=>remove(p._id)} className="px-3 py-1 bg-red-500 text-white rounded-md shadow">Delete</button>
                              </>
                            )}
                            <button onClick={() => onClickImage(p._id)} className="px-3 py-1 bg-white rounded-md shadow">Close</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Comments panel - visible only when showComments true; placed below image */}
                {state.showComments && (
                  <div className="p-4 border-t bg-white">
                    <CommentSection post={p} onAdd={addComment} onDelete={deleteComment} currentUser={user} />
                  </div>
                )}

              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}

/* CommentSection component */
function CommentSection({ post, onAdd, onDelete, currentUser }) {
  const [text, setText] = useState('');
  return (
    <div className="w-full">
      <div className="text-sm font-semibold">Comments ({post.comments?.length || 0})</div>
      <div className="space-y-2 mt-2 max-h-64 overflow-auto">
        {post.comments?.map(c=>(
          <div key={c._id} className="border p-2 rounded">
            <div className="flex justify-between items-center">
              <div className="text-sm"><strong>{c.user?.name}</strong> • <span className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</span></div>
              {(currentUser?.id === c.user?._id || currentUser?.role === 'admin') && (
                <button onClick={()=>onDelete(post._id, c._id)} className="text-red-500 text-sm">Delete</button>
              )}
            </div>
            <div className="mt-1">{c.text}</div>
          </div>
        ))}
      </div>

      <form onSubmit={(e)=>{ e.preventDefault(); onAdd(post._id, text, ()=>setText('')); }} className="mt-2 flex gap-2">
        <input value={text} onChange={e=>setText(e.target.value)} className="flex-1 p-2 border" placeholder="Write a comment..." />
        <button type="submit" className="p-2 bg-green-500 text-white rounded">Comment</button>
      </form>
    </div>
  );
}
