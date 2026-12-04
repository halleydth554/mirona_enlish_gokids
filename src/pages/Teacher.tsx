import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface Vid { id: string; exercise_id: string; drive_url: string; created_at: string; profiles: { full_name: string | null; class_name: string | null } | null }
interface Att { id: string; exercise_id: string; score: number; total: number; created_at: string; profiles: { full_name: string | null; class_name: string | null } | null }
const fmt = (s: string) => new Date(s).toLocaleString('vi-VN');

export default function Teacher() {
  const { profile, loading } = useAuth();
  const [vids, setVids] = useState<Vid[]>([]);
  const [atts, setAtts] = useState<Att[]>([]);

  useEffect(() => {
    if (profile?.role !== 'teacher') return;
    supabase.from('video_submissions').select('id,exercise_id,drive_url,created_at,profiles(full_name,class_name)').order('created_at', { ascending: false }).limit(100)
      .then(({ data }) => setVids((data as unknown as Vid[]) ?? []));
    supabase.from('attempts').select('id,exercise_id,score,total,created_at,profiles(full_name,class_name)').order('created_at', { ascending: false }).limit(100)
      .then(({ data }) => setAtts((data as unknown as Att[]) ?? []));
  }, [profile]);

  if (loading) return <p className="card">Đang tải…</p>;
  if (profile?.role !== 'teacher') return <p className="card">Trang này dành cho giáo viên. <Link to="/">Về trang chủ</Link></p>;

  return (
    <>
      <h1 className="unit-h" style={{ background: '#6bcb77' }}><span>👩‍🏫</span> Bảng giáo viên</h1>
      <section className="card">
        <h3>🎥 Video học sinh đã nộp (Google Drive)</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Học sinh</th><th>Lớp</th><th>Bài</th><th>Thời gian</th><th>Link</th></tr></thead>
          <tbody>{vids.map((v) => (
            <tr key={v.id}><td>{v.profiles?.full_name}</td><td>{v.profiles?.class_name}</td><td>{v.exercise_id}</td><td>{fmt(v.created_at)}</td>
              <td><a href={v.drive_url} target="_blank" rel="noreferrer">Mở video</a></td></tr>
          ))}</tbody>
        </table></div>
        {!vids.length && <p className="note">Chưa có video nào.</p>}
      </section>
      <section className="card">
        <h3>📝 Điểm bài trắc nghiệm gần đây</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Học sinh</th><th>Lớp</th><th>Bài</th><th>Điểm</th><th>Thời gian</th></tr></thead>
          <tbody>{atts.map((a) => (
            <tr key={a.id}><td>{a.profiles?.full_name}</td><td>{a.profiles?.class_name}</td><td>{a.exercise_id}</td><td>{a.score}/{a.total}</td><td>{fmt(a.created_at)}</td></tr>
          ))}</tbody>
        </table></div>
        {!atts.length && <p className="note">Chưa có lượt làm bài nào.</p>}
      </section>
    </>
  );
}
