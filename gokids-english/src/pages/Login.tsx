import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg('');
    const err = mode === 'in' ? await signIn(email, pw) : await signUp(name, email, pw);
    setBusy(false);
    if (err) return setMsg(err);
    if (mode === 'up') setMsg('Đăng ký xong! Nếu hệ thống yêu cầu xác nhận email, hãy mở email để xác nhận rồi đăng nhập.');
    else nav('/');
  }

  return (
    <form className="card login" onSubmit={submit}>
      <div className="emoji-big">{mode === 'in' ? '👋' : '🌟'}</div>
      <h2>{mode === 'in' ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
      {mode === 'up' && <label>Tên của con<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Minh Anh" /></label>}
      <label>Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email của ba/mẹ" /></label>
      <label>Mật khẩu<input required type="password" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      {msg && <p className="err">{msg}</p>}
      <button className="btn big" disabled={busy}>{busy ? 'Đợi chút…' : mode === 'in' ? 'Vào học' : 'Đăng ký'}</button>
      <button type="button" className="linkish" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(''); }}>
        {mode === 'in' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
      </button>
    </form>
  );
}
