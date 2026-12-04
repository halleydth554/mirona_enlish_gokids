import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UNITS_WITH_CONTENT } from '../data/units';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Exercise } from '../lib/types';
import SpeakBtn from '../components/SpeakBtn';
import RemoteIllustration from '../components/RemoteIllustration';
import { speak } from '../lib/speech';
import ExerciseRunner from '../components/ExerciseRunner';

type Tab = 'vocab' | 'grammar' | 'phonics' | 'practice';
const TABS: [Tab, string][] = [['vocab', '📚 Từ vựng'], ['grammar', '💬 Ngữ pháp'], ['phonics', '🔤 Phonics'], ['practice', '✏️ Bài tập']];

export default function LessonPage() {
  const { id, n } = useParams();
  const unit = UNITS_WITH_CONTENT[Number(id)];
  const lesson = unit?.lessons.find((l) => l.n === Number(n));
  const [tab, setTab] = useState<Tab>('vocab');

  if (!unit || !lesson) return <p className="card">Không tìm thấy bài học. <Link to="/">Về trang chủ</Link></p>;
  const next = unit.lessons.find((l) => l.n === lesson.n + 1);

  return (
    <>
      <p><Link to={`/unit/${unit.id}`} className="back">← Unit {unit.id}: {unit.title}</Link></p>
      <h1 className="unit-h" style={{ background: lesson.color }}><span><RemoteIllustration emoji={lesson.emoji} /></span> Lesson {lesson.n}: {lesson.title}</h1>
      <div className="tabs" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {tab === 'vocab' && (
        <div className="vocab-grid">
          {lesson.vocab.map((v) => (
            <article key={v.word + v.emoji} className="vcard" onClick={() => speak(v.word)}>
              <div className="emoji-big"><RemoteIllustration emoji={v.emoji} alt={v.word} /></div>
              <h3>{v.word} <SpeakBtn text={v.word} rate={0.7} /></h3>
              <div className="ipa">{v.ipa}</div>
              <div className="vi">{v.vi}</div>
              <p className="ex">“{v.example}” <SpeakBtn text={v.example} /><br /><small>{v.exampleVi}</small></p>
            </article>
          ))}
        </div>
      )}

      {tab === 'grammar' && lesson.grammar.map((g, i) => (
        <section key={i} className="card">
          <h3>{g.title}</h3>
          {g.pattern && <p className="pattern">{g.pattern}</p>}
          {g.lines.map((l, k) => (
            <p key={k} className={`gline ${l.who ? 'bubble' : ''}`}>
              {l.who && <b className="who">{l.who}:</b>} {l.en} <SpeakBtn text={l.en} />
              {l.vi && <small>{l.vi}</small>}
            </p>
          ))}
        </section>
      ))}

      {tab === 'phonics' && (
        <div className="phonics">
          {lesson.phonics.map((p) => (
            <section key={p.letter} className="card letter-card">
              <div className="letter">{p.letter} <SpeakBtn text={p.letter[0]} rate={0.6} /></div>
              <div className="pw">
                {p.words.map((w) => (
                  <div key={w.word} className="pword">
                    <div className="emoji-big"><RemoteIllustration emoji={w.emoji} alt={w.word} /></div>
                    <b>{w.word}</b> <SpeakBtn text={w.word} rate={0.6} />
                    {w.vi && <small>{w.vi}</small>}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {tab === 'practice' && <Practice unitId={unit.id} lessonN={lesson.n} />}

      <div className="pager">{next && <Link className="btn" to={`/unit/${unit.id}/lesson/${next.n}`}>Bài tiếp theo →</Link>}</div>
    </>
  );
}

function Practice({ unitId, lessonN }: { unitId: number; lessonN: number }) {
  const { session, loading } = useAuth();
  const [list, setList] = useState<Exercise[] | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!session) return;
    supabase.from('exercises').select('*').eq('unit', unitId).eq('lesson', lessonN).order('position')
      .then(({ data, error }) => { if (error) setErr(error.message); else setList(data as Exercise[]); });
  }, [session, unitId, lessonN]);

  if (loading) return <p className="card">Đang tải…</p>;
  if (!session) return <div className="card center"><div className="emoji-big">🌈</div><p>Điền tên và lớp để bắt đầu làm bài tập nhé!</p><Link to="/login" className="btn big">Vào học</Link></div>;
  if (err) return <p className="err">{err}</p>;
  if (!list) return <p className="card">Đang tải bài tập…</p>;
  if (!list.length) return <p className="card">Bài này chưa có bài tập.</p>;
  return <>{list.map((ex) => <ExerciseRunner key={ex.id} ex={ex} />)}</>;
}
