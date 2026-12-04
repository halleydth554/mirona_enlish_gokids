import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { enterAsStudent, signIn, signUp } = useAuth();
  const nav = useNavigate();
  const [teacherMode, setTeacherMode] = useState(false);
  const [teacherSignup, setTeacherSignup] = useState(false);
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      if (teacherMode) {
        const err = teacherSignup
          ? await signUp(name.trim(), email, pw)
          : await signIn(email, pw);
        if (err) {
          setMsg(err);
        } else if (teacherSignup) {
          setMsg('Đăng ký xong! Nếu hệ thống yêu cầu xác nhận email, hãy mở email để xác nhận rồi đăng nhập.');
        } else {
          nav('/');
        }
      } else {
        const err = await enterAsStudent(name.trim(), className.trim());
        if (err) {
          setMsg(err.includes('Anonymous sign-ins are disabled')
            ? 'Tính năng vào học bằng tên và lớp chưa được bật. Vui lòng báo giáo viên kiểm tra cài đặt Supabase.'
            : err);
        } else {
          nav('/');
        }
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : 'Không thể kết nối. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card login" onSubmit={submit}>
      <div className="emoji-big">{teacherMode ? '👩‍🏫' : '🌈'}</div>
      <h2>{teacherMode ? (teacherSignup ? 'Tạo tài khoản giáo viên' : 'Giáo viên đăng nhập') : 'Chào con, mình cùng học nhé!'}</h2>
      {!teacherMode ? (
        <>
          <p className="note">Chỉ cần điền tên và lớp, không cần email hay mật khẩu.</p>
          <label>Tên của con<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Minh Anh" /></label>
          <label>Lớp<input required value={className} onChange={(e) => setClassName(e.target.value)} placeholder="Ví dụ: G1 01" /></label>
        </>
      ) : (
        <>
          {teacherSignup && <label>Tên giáo viên<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên của cô/thầy" /></label>}
          <label>Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email của cô/thầy" /></label>
          <label>Mật khẩu<input required type="password" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        </>
      )}
      {msg && <p className="err">{msg}</p>}
      <button className="btn big" disabled={busy}>{busy ? 'Đợi chút…' : teacherMode ? (teacherSignup ? 'Đăng ký' : 'Đăng nhập') : 'Vào ôn tập'}</button>
      <button type="button" className="linkish" onClick={() => { setTeacherMode(!teacherMode); setTeacherSignup(false); setMsg(''); }}>
        {teacherMode ? '← Trở lại phần học sinh' : 'Đăng nhập dành cho giáo viên'}
      </button>
      {teacherMode && (
        <button type="button" className="linkish" onClick={() => { setTeacherSignup(!teacherSignup); setMsg(''); }}>
          {teacherSignup ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản giáo viên? Đăng ký'}
        </button>
      )}
    </form>
  );
}
