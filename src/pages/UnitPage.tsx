import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UNITS_WITH_CONTENT } from '../data/units';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import RemoteIllustration from '../components/RemoteIllustration';

export default function UnitPage() {
  const { id } = useParams();
  const unit = UNITS_WITH_CONTENT[Number(id)];
  const { session } = useAuth();
  const [counts, setCounts] = useState<Record<number, { done: number; total: number }>>({});

  useEffect(() => {
    if (!unit || !session) return;
    (async () => {
      const [ex, pr] = await Promise.all([
        supabase.from('exercises').select('id,lesson,type').eq('unit', unit.id).neq('type', 'video'),
        supabase.rpc('my_progress'),
      ]);
      const done = new Set((pr.data as { exercise_id: string }[] | null)?.map((p) => p.exercise_id));
      const c: Record<number, { done: number; total: number }> = {};
      (ex.data as { id: string; lesson: number }[] | null)?.forEach((e) => {
        c[e.lesson] ??= { done: 0, total: 0 };
        c[e.lesson].total++;
        if (done.has(e.id)) c[e.lesson].done++;
      });
      setCounts(c);
    })();
  }, [unit, session]);

  if (!unit) return <p className="card">Unit này chưa có nội dung. <Link to="/">Về trang chủ</Link></p>;
  return (
    <>
      <p><Link to="/" className="back">← Tất cả Unit</Link></p>
      <h1 className="unit-h" style={{ background: unit.color }}><span><RemoteIllustration emoji={unit.emoji} /></span> Unit {unit.id}: {unit.title}</h1>
      <div className="lessons">
        {unit.lessons.map((l) => {
          const c = counts[l.n];
          return (
            <Link key={l.n} to={`/unit/${unit.id}/lesson/${l.n}`} className="lesson-card" style={{ borderColor: l.color }}>
              <div className="l-emoji" style={{ background: l.color }}><RemoteIllustration emoji={l.emoji} /></div>
              <div>
                <div className="l-n">Lesson {l.n}</div>
                <div className="l-t">{l.title}</div>
                {c && <div className="note">✅ {c.done}/{c.total} bài trắc nghiệm đã làm</div>}
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
