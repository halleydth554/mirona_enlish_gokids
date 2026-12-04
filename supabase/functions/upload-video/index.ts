// Nhận video từ học sinh -> đẩy lên Google Drive của giáo viên -> lưu link vào bảng video_submissions.
// Secrets cần có: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, DRIVE_FOLDER_ID
// (SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY được Supabase cấp sẵn)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const safeFilenamePart = (value: string | null | undefined, fallback: string) =>
  (value ?? '').normalize('NFKC').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || fallback;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function driveAccessToken(): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: Deno.env.get('GOOGLE_CLIENT_ID')!,
      client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET')!,
      refresh_token: Deno.env.get('GOOGLE_REFRESH_TOKEN')!,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error('Google token error: ' + JSON.stringify(data));
  return data.access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const url = Deno.env.get('SUPABASE_URL')!;

    // 1) Xác thực học sinh bằng JWT gửi kèm
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'Chưa đăng nhập' }, 401);

    // 2) Đọc form
    const form = await req.formData();
    const file = form.get('file');
    const exerciseId = String(form.get('exercise_id') ?? '');
    if (!(file instanceof File) || !exerciseId) return json({ error: 'Thiếu file hoặc exercise_id' }, 400);
    if (file.size > 60 * 1024 * 1024) return json({ error: 'Video quá lớn (tối đa 60MB)' }, 413);

    // 3) Kiểm tra bài tập hợp lệ (service role bỏ qua RLS)
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: ex, error: exerciseError } = await admin
      .from('exercises').select('id,type,unit,lesson').eq('id', exerciseId).maybeSingle();
    if (exerciseError) return json({ error: 'Không thể kiểm tra bài tập', detail: exerciseError.message }, 500);
    if (!ex) return json({ error: `Không tìm thấy bài tập "${exerciseId}" trong Supabase` }, 404);
    if (ex.type !== 'video') return json({ error: `Bài tập "${exerciseId}" không phải bài video` }, 400);
    const { data: prof, error: profileError } = await admin.from('profiles')
      .select('full_name,class_name').eq('id', user.id).maybeSingle();
    if (profileError) return json({ error: 'Không thể đọc tên và lớp học sinh', detail: profileError.message }, 500);

    // 4) Upload lên Drive (multipart)
    const ext = file.type.includes('mp4') ? 'mp4' : 'webm';
    const studentName = safeFilenamePart(prof?.full_name ?? user.email, 'Hoc-sinh');
    const className = safeFilenamePart(prof?.class_name, 'Chua-ro-lop');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const name = `${studentName}-${className}-Unit${ex.unit}-Lesson${ex.lesson}-${timestamp}.${ext}`;
    const token = await driveAccessToken();
    const boundary = 'gk' + crypto.randomUUID();
    const enc = new TextEncoder();
    const meta = JSON.stringify({ name, parents: [Deno.env.get('DRIVE_FOLDER_ID')] });
    const body = new Blob([
      enc.encode(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: ${file.type || 'video/webm'}\r\n\r\n`),
      file,
      enc.encode(`\r\n--${boundary}--`),
    ]);
    const up = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink&supportsAllDrives=true',
      { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': `multipart/related; boundary=${boundary}` }, body },
    );
    const f = await up.json();
    if (!up.ok) return json({ error: 'Upload lên Drive thất bại', detail: f }, 502);

    // 5) Lưu link vào DB
    const { error } = await admin.from('video_submissions').insert({
      user_id: user.id, exercise_id: exerciseId, drive_file_id: f.id, drive_url: f.webViewLink,
    });
    if (error) return json({ error: error.message }, 500);

    return json({ ok: true, url: f.webViewLink });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
