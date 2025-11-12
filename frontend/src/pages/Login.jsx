import React, {useState} from 'react';
import { api, setToken, setUser } from '../utils/auth';
import { Link, useNavigate } from 'react-router-dom';

export default function Login(){
  const [form, setForm] = useState({username:'', password:''});
  const [msg, setMsg] = useState(null);
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', form);
      setToken(res.data.token);
      setUser(res.data.user);
      nav('/');
      // simple notification popup
      alert('Login successful! Welcome, ' + res.data.user.name);
    } catch (err) {
      setMsg({type:'error', text: err.response?.data?.message || 'Login failed'});
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-white rounded shadow">
        <h2 className="text-xl font-bold mb-4">Login</h2>
        {msg && <div className={'p-2 mb-4 ' + (msg.type==='error' ? 'bg-red-100' : 'bg-green-100')}>{msg.text}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full p-2 border" placeholder="Username" value={form.username} onChange={e=>setForm({...form, username:e.target.value})}/>
          <input className="w-full p-2 border" placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          <button className="w-full p-2 bg-blue-600 text-white">Login</button>
        </form>
        <div className="mt-3 text-sm">
          No account? <Link to="/register" className="text-blue-600">Register</Link>
        </div>
      </div>
    </div>
  );
}
