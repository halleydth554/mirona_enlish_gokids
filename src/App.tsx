import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import UnitPage from './pages/UnitPage';
import LessonPage from './pages/LessonPage';
import Login from './pages/Login';
import Teacher from './pages/Teacher';

function Header() {
  const { session, profile, signOut } = useAuth();
  return (
    <header className="top">
      <Link to="/" className="logo"><span className="rocket">🚀</span> GoKids <b>English</b></Link>
      <nav>
        {profile?.role === 'teacher' && <Link to="/teacher" className="chip">👩‍🏫 Giáo viên</Link>}
        {session
          ? <button className="chip" onClick={signOut}>Chào {profile?.full_name ?? 'bạn'}{profile?.class_name ? ` · ${profile.class_name}` : ''} · Thoát</button>
          : <Link to="/login" className="chip hot">Đăng nhập</Link>}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unit/:id" element={<UnitPage />} />
          <Route path="/unit/:id/lesson/:n" element={<LessonPage />} />
          <Route path="/teacher" element={<Teacher />} />
          <Route path="*" element={<p className="card">Không tìm thấy trang. <Link to="/">Về trang chủ</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
