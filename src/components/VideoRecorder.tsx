import { useEffect, useRef, useState } from 'react';
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabase } from '../lib/supabase';
import type { Exercise } from '../lib/types';
import SpeakBtn from './SpeakBtn';

const MAX_SECONDS = 120;

function pickMime() {
  const list = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  return list.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ?? '';
}

export default function VideoRecorder({ ex }: { ex: Exercise }) {
  const liveRef = useRef<HTMLVideoElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [state, setState] = useState<'idle' | 'recording' | 'recorded' | 'uploading' | 'done'>('idle');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [secs, setSecs] = useState(0);
  const [msg, setMsg] = useState('');
  const [submitted, setSubmitted] = useState(0);
  const script: string[] = ex.content.script ?? [];

  useEffect(() => {
    supabase.from('video_submissions').select('id', { count: 'exact', head: true }).eq('exercise_id', ex.id)
      .then(({ count }) => setSubmitted(count ?? 0));
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, [ex.id]);

  useEffect(() => {
    if (state !== 'recording') return;
    const t = setInterval(() => setSecs((s) => { if (s + 1 >= MAX_SECONDS) stop(); return s + 1; }), 1000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function start() {
    setMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: true });
      streamRef.current = stream;
      if (liveRef.current) { liveRef.current.srcObject = stream; liveRef.current.muted = true; await liveRef.current.play(); }
      const mime = pickMime();
      const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 1_000_000, audioBitsPerSecond: 64_000 });
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        const b = new Blob(chunks.current, { type: rec.mimeType || 'video/webm' });
        setBlob(b); setPreviewUrl(URL.createObjectURL(b)); setState('recorded');
        stream.getTracks().forEach((t) => t.stop());
      };
      recRef.current = rec; rec.start(); setSecs(0); setState('recording');
    } catch {
      setMsg('Không mở được camera/micro. Hãy cho phép trình duyệt dùng camera và micro nhé.');
    }
  }
  function stop() { recRef.current?.state === 'recording' && recRef.current.stop(); }
  function again() { setBlob(null); setPreviewUrl(''); setState('idle'); }

  async function upload() {
    if (!blob) return;
    setState('uploading'); setMsg('');
    try {
      if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        throw new Error('Thiếu cấu hình Supabase của website.');
      }
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      if (!data.session) throw new Error('Phiên học đã hết hạn. Hãy đăng nhập lại rồi nộp video.');

      const fd = new FormData();
      fd.append('file', new File([blob], 'video', { type: blob.type }));
      fd.append('exercise_id', ex.id);
      const res = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/upload-video`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${data.session.access_token}`, apikey: SUPABASE_ANON_KEY },
        body: fd,
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error ?? 'Lỗi không xác định');
      setSubmitted((n) => n + 1); setState('done');
    } catch (e) {
      const detail = e instanceof TypeError && e.message === 'Failed to fetch'
        ? 'Không kết nối được chức năng upload-video. Kiểm tra Edge Function đã deploy lên đúng Supabase project và cấu hình CORS.'
        : e instanceof Error ? e.message : 'Lỗi không xác định';
      setMsg('Nộp bài chưa được: ' + detail); setState('recorded');
    }
  }

  return (
    <div className="video">
      <div className="script card tint">
        <b>Con hãy nói:</b>
        <ul>{script.map((l, i) => <li key={i}>{l} <SpeakBtn text={l} /></li>)}</ul>
        {ex.content.note && <p className="note">💡 {ex.content.note}</p>}
      </div>
      <div className="stage">
        {state === 'recorded' || state === 'uploading' || state === 'done'
          ? <video src={previewUrl} controls playsInline />
          : <video ref={liveRef} playsInline muted />}
        {state === 'recording' && <span className="rec">● {secs}s / {MAX_SECONDS}s</span>}
      </div>
      <div className="row">
        {state === 'idle' && <button className="btn big" onClick={start}>🎥 Bắt đầu quay</button>}
        {state === 'recording' && <button className="btn big stop" onClick={stop}>⏹ Dừng</button>}
        {(state === 'recorded' || state === 'uploading') && <>
          <button className="btn ghost" onClick={again} disabled={state === 'uploading'}>🔁 Quay lại</button>
          <button className="btn big" onClick={upload} disabled={state === 'uploading'}>{state === 'uploading' ? 'Đang nộp…' : '📤 Nộp bài'}</button>
        </>}
        {state === 'done' && <><p className="ok-msg">🎉 Đã nộp video cho cô giáo!</p><button className="btn ghost" onClick={again}>Quay thêm</button></>}
      </div>
      {submitted > 0 && <p className="note">✅ Con đã nộp {submitted} lần cho bài này.</p>}
      {msg && <p className="err">{msg}</p>}
    </div>
  );
}
