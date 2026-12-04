import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Exercise, GradeResult } from '../lib/types';
import SpeakBtn from './SpeakBtn';
import VideoRecorder from './VideoRecorder';
import RemoteIllustration from './RemoteIllustration';

export default function ExerciseRunner({ ex }: { ex: Exercise }) {
  return (
    <section className="card ex">
      <h3>{ex.title}</h3>
      <p className="note">{ex.instruction}</p>
      {ex.type === 'video' ? <VideoRecorder ex={ex} /> : <Graded ex={ex} />}
    </section>
  );
}

const norm = (s: unknown) => String(s ?? '').trim().toLowerCase();

function Graded({ ex }: { ex: Exercise }) {
  const total: number = ex.type === 'mcq' ? ex.content.questions.length : ex.type === 'fill' ? ex.content.items.length : ex.content.items.length;
  const [answers, setAnswers] = useState<string[]>(() => Array(total).fill(''));
  const [result, setResult] = useState<GradeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [round, setRound] = useState(0);

  const setA = (i: number, v: string) => setAnswers((a) => a.map((x, k) => (k === i ? v : x)));
  const right = (i: number) => !!result && norm(result.key[i]) === norm(answers[i]);

  async function submit() {
    setBusy(true); setErr('');
    const { data, error } = await supabase.rpc('grade_exercise', { p_exercise_id: ex.id, p_answers: answers });
    setBusy(false);
    if (error) setErr(error.message); else setResult(data as GradeResult);
  }
  function retry() { setAnswers(Array(total).fill('')); setResult(null); setRound((r) => r + 1); }

  const stars = result ? (result.score === result.total ? '⭐⭐⭐' : result.score / result.total >= 0.6 ? '⭐⭐' : '⭐') : '';

  return (
    <div key={round}>
      {ex.type === 'mcq' && ex.content.passage && (
        <div className="passage card tint">
          {(ex.content.passage as string[]).map((l, i) => <p key={i}>{l}</p>)}
          <SpeakBtn text={(ex.content.passage as string[]).join(' ')} label="Đọc cả đoạn" rate={0.7} />
        </div>
      )}

      {ex.type === 'fill' && (
        <p className="bank">{(ex.content.wordBank as string[]).map((w) => <span key={w} className="tag">{w}</span>)}</p>
      )}

      {ex.type === 'mcq' && (ex.content.questions as { pic?: string; q: string; options: string[] }[]).map((q, i) => (
        <div key={i} className={`q ${result ? (right(i) ? 'good' : 'bad') : ''}`}>
          {q.pic && <div className="pic"><RemoteIllustration emoji={q.pic} /></div>}
          <p><b>{i + 1}.</b> {q.q} <SpeakBtn text={q.q} /></p>
          <div className="opts">
            {q.options.map((o, j) => (
              <button key={j} type="button" disabled={!!result}
                className={`opt ${answers[i] === String(j) ? 'sel' : ''} ${result && norm(result.key[i]) === String(j) ? 'key' : ''}`}
                onClick={() => setA(i, String(j))}>{o}</button>
            ))}
          </div>
        </div>
      ))}

      {ex.type === 'fill' && (ex.content.items as { before: string; after: string }[]).map((it, i) => (
        <div key={i} className={`q line ${result ? (right(i) ? 'good' : 'bad') : ''}`}>
          <b>{i + 1}.</b> {it.before}
          <select value={answers[i]} disabled={!!result} onChange={(e) => setA(i, e.target.value)}>
            <option value="">…</option>
            {(ex.content.wordBank as string[]).map((w) => <option key={w}>{w}</option>)}
          </select>
          {it.after}
          {result && !right(i) && <span className="fix"> → {String(result.key[i])}</span>}
        </div>
      ))}

      {ex.type === 'reorder' && (ex.content.items as { words: string[] }[]).map((it, i) => (
        <div key={i} className={`q ${result ? (right(i) ? 'good' : 'bad') : ''}`}>
          <Reorder words={it.words} disabled={!!result} onChange={(s) => setA(i, s)} />
          {result && !right(i) && <p className="fix">→ {String(result.key[i])}</p>}
        </div>
      ))}

      {err && <p className="err">{err}</p>}
      {!result
        ? <button className="btn big" onClick={submit} disabled={busy || answers.every((a) => !a)}>{busy ? 'Đang chấm…' : '✅ Nộp bài'}</button>
        : (
          <div className="banner">
            <div className="stars">{stars}</div>
            <b>{result.score}/{result.total} câu đúng</b>
            <button className="btn ghost" onClick={retry}>🔁 Làm lại</button>
          </div>
        )}
    </div>
  );
}

function Reorder({ words, disabled, onChange }: { words: string[]; disabled: boolean; onChange: (s: string) => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const update = (next: number[]) => { setPicked(next); onChange(next.map((k) => words[k]).join(' ')); };
  return (
    <div className="reorder">
      <div className="built">{picked.length === 0 && <i>Bấm vào các từ bên dưới…</i>}
        {picked.map((k) => <button key={k} disabled={disabled} className="word on" onClick={() => update(picked.filter((x) => x !== k))}>{words[k]}</button>)}
      </div>
      <div className="pool">
        {words.map((w, k) => !picked.includes(k) && <button key={k} disabled={disabled} className="word" onClick={() => update([...picked, k])}>{w}</button>)}
      </div>
    </div>
  );
}
