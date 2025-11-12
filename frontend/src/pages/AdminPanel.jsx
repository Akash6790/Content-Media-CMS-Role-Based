// frontend/src/pages/AdminPanel.jsx
import React, {useState, useEffect} from 'react';
import { api, getFileUrl, logout } from '../utils/auth';
import { Link } from 'react-router-dom';

export default function AdminPanel(){
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [deleting, setDeleting] = useState({}); // { [id]: boolean }

  useEffect(()=>{ load(); }, []);

  const load = async ()=> {
    try {
      setLoadingUsers(true);
      setLoadingPosts(true);
      const [uRes, pRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/posts')
      ]);
      setUsers(uRes.data || []);
      setPosts(pRes.data || []);
    } catch (err) {
      console.error('Failed to load admin data', err);
      alert(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoadingUsers(false);
      setLoadingPosts(false);
    }
  };

  // Delete user + their posts (admin)
  const delUser = async (id) => {
    if (!confirm('Delete user and all their posts?')) return;
    try {
      setDeleting(prev => ({...prev, [id]: true}));
      const res = await api.delete('/admin/users/' + id);
      console.log('delete user response', res.status, res.data);
      alert(res.data?.message || 'User deleted');
      await load();
    } catch (err) {
      console.error('delete user error', err, err?.response?.data);
      const msg = err?.response?.data?.message || err.message || 'Delete user failed';
      alert(msg);
    } finally {
      setDeleting(prev => ({...prev, [id]: false}));
    }
  };

  // Delete post
  const delPost = async (id) => {
    if (!confirm('Delete this post?')) return;
    try {
      setDeleting(prev => ({...prev, [id]: true}));
      const res = await api.delete('/admin/posts/' + id);
      console.log('delete post response', res.status, res.data);
      alert(res.data?.message || 'Post deleted');
      await load();
    } catch (err) {
      console.error('delete post error', err, err?.response?.data);
      const msg = err?.response?.data?.message || err.message || 'Delete post failed';
      alert(msg);
    } finally {
      setDeleting(prev => ({...prev, [id]: false}));
    }
  };

  return (
    <div className="min-h-screen p-4">
      <nav className="flex items-center justify-between mb-4">
        <div className="text-lg font-bold">Admin Panel</div>
        <div className="flex gap-3">
          <Link to="/" className="p-2 bg-gray-200 rounded">Dashboard</Link>
          <button onClick={()=>logout()} className="p-2 bg-red-500 text-white rounded">Logout</button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto space-y-6">
        <section className="p-4 bg-white rounded shadow">
          <h3 className="font-semibold">All Users</h3>
          {loadingUsers ? <div className="mt-3">Loading users...</div> : (
            <div className="space-y-2 mt-3">
              {users.map(u=>(
                <div key={u._id} className="flex justify-between items-center border p-2 rounded">
                  <div>
                    <div className="font-semibold">{u.name} ({u.username})</div>
                    <div className="text-sm">{u.email} • {u.role}</div>
                  </div>
                  <div>
                    <button
                      disabled={!!deleting[u._id]}
                      onClick={()=>delUser(u._id)}
                      className={`p-2 ${deleting[u._id] ? 'bg-gray-300 text-gray-700' : 'bg-red-500 text-white'} rounded`}
                    >
                      {deleting[u._id] ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
              {users.length === 0 && <div className="text-sm text-gray-500 mt-2">No users found</div>}
            </div>
          )}
        </section>

        <section className="p-4 bg-white rounded shadow">
          <h3 className="font-semibold">All Posts</h3>
          {loadingPosts ? <div className="mt-3">Loading posts...</div> : (
            <div className="space-y-2 mt-3">
              {posts.map(p=>(
                <div key={p._id} className="flex justify-between items-start border p-2 rounded">
                  <div>
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-sm">By {p.author?.name} • {p.body}</div>
                  </div>
                  <div>
                    <button
                      disabled={!!deleting[p._id]}
                      onClick={()=>delPost(p._id)}
                      className={`p-2 ${deleting[p._id] ? 'bg-gray-300 text-gray-700' : 'bg-red-500 text-white'} rounded`}
                    >
                      {deleting[p._id] ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
              {posts.length === 0 && <div className="text-sm text-gray-500 mt-2">No posts found</div>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
