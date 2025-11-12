import React, {useState} from 'react';
import { api, setToken, setUser } from '../utils/auth';
import { Link, useNavigate } from 'react-router-dom';

export default function Register(){
  const [form, setForm] = useState({name:'', username:'', email:'', password:'', age:'', role:'user'});
  const [msg, setMsg] = useState(null);
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', form);
      setMsg({type:'success', text: res.data.message});
      setTimeout(()=> nav('/login'), 1000);
    } catch (err) {
      setMsg({type:'error', text: err.response?.data?.message || 'Registration failed'});
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-white rounded shadow">
        <h2 className="text-xl font-bold mb-4">Register (choose role user or admin)</h2>
        {msg && <div className={'p-2 mb-4 ' + (msg.type==='error' ? 'bg-red-100' : 'bg-green-100')}>{msg.text}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full p-2 border" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          <input className="w-full p-2 border" placeholder="Username" value={form.username} onChange={e=>setForm({...form, username:e.target.value})}/>
          <input className="w-full p-2 border" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          <input className="w-full p-2 border" placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          <input className="w-full p-2 border" placeholder="Age" value={form.age} onChange={e=>setForm({...form, age:e.target.value})}/>
          <select className="w-full p-2 border" value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button className="w-full p-2 bg-blue-600 text-white">Register</button>
        </form>
        <div className="mt-3 text-sm">
          Already have account? <Link to="/login" className="text-blue-600">Login</Link>
        </div>
      </div>
    </div>
  );
}
