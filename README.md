# GoKids English 🚀

Web ôn tập & làm bài tập cho học viên. Hiện có **Unit 1 – Feelings** (5 lesson). Mỗi lesson có Từ vựng, Ngữ pháp, Phonics (bấm 🔊 để nghe) và Bài tập (trắc nghiệm, điền từ, sắp xếp câu, quay video).

**Stack:** React · TypeScript · Vite · Supabase (Auth, PostgreSQL, Edge Functions, Storage, RLS, RPC) · GitHub Pages.

```
src/                    giao diện React
  data/units.ts         nội dung từ vựng/ngữ pháp/phonics (sửa ở đây để thêm Unit)
supabase/migrations/    001_schema.sql (bảng + RLS + RPC), 002_seed_unit1.sql (bài tập + đáp án), 003_student_class.sql (lưu lớp), 004_authenticated_select_grants.sql (quyền đọc qua API)
supabase/functions/upload-video/   Edge Function đẩy video lên Google Drive
.github/workflows/deploy.yml       tự build + deploy GitHub Pages
```

## Cách hoạt động

- Học sinh xem bài **không cần đăng nhập**; muốn làm bài tập chỉ cần nhập tên và lớp. Ứng dụng dùng tài khoản ẩn danh để gắn kết quả với học sinh; phiên đăng nhập được giữ trên trình duyệt/thiết bị, nên không đăng xuất hoặc xóa dữ liệu trình duyệt nếu muốn tiếp tục xem tiến độ cũ.
- **Đáp án nằm trong DB, học sinh không đọc được** (bảng `exercise_keys` bật RLS, không có policy). Chấm điểm qua RPC `grade_exercise`, kết quả lưu ở bảng `attempts`.
- **Video:** trình duyệt quay (tối đa 2 phút, ~1Mbps ≈ 7MB/phút) → Edge Function `upload-video` kiểm tra đăng nhập → upload vào **thư mục Drive của cô** với tên dạng `Tên-Lớp-Unit1-Lesson2-ngày-giờ.webm` → lưu link vào bảng `video_submissions`. Học sinh không có quyền xem Drive của cô; chỉ cô xem ở trang **Giáo viên** trong web.
- **Audio:** dùng giọng đọc của trình duyệt (miễn phí, không cần file). Muốn giọng thật, upload mp3 vào Storage bucket `media` (đã tạo sẵn) rồi sửa `src/lib/speech.ts`.

---

## Bước 1. Tạo project Supabase

1. Vào https://supabase.com → **New project** (nhớ mật khẩu database).
2. **SQL Editor** → dán lần lượt `001_schema.sql`, `002_seed_unit1.sql`, `003_student_class.sql`, rồi `004_authenticated_select_grants.sql` → Run.
3. Vào **Authentication → Sign In / Providers → Anonymous Sign-Ins** (tên mục có thể hơi khác theo giao diện Supabase) và bật **Allow anonymous sign-ins**. Nếu chưa bật, học sinh sẽ thấy lỗi "Tính năng vào học bằng tên và lớp chưa được bật". Thay đổi này có hiệu lực ngay, không cần deploy lại website.
4. **Authentication → Providers → Email** vẫn dùng cho tài khoản giáo viên. Nếu đã chạy schema trước khi có cột lớp, nhớ chạy `003_student_class.sql` trong SQL Editor để thêm cột `class_name`.
5. Nếu website báo lỗi quyền đọc bài tập hoặc khi nộp video báo không tìm thấy bài tập, mở file `004_authenticated_select_grants.sql`, chạy nội dung trong **SQL Editor** của đúng project Supabase, rồi deploy lại Edge Function. Các quyền được cấp tối thiểu cho vai trò authenticated và service_role; RLS hiện có vẫn giới hạn dữ liệu và bảng đáp án không được cấp quyền đọc.
6. Lấy khoá: **Project Settings → API** → copy `Project URL` và `anon public key`.

## Bước 2. Chạy thử trên máy

```bash
cp .env.example .env      # điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY
npm install
npm run dev               # mở http://localhost:5173
```

### Tạo và đăng nhập tài khoản giáo viên

1. Mở trang web, chọn **Đăng nhập** → **Đăng nhập dành cho giáo viên** → **Chưa có tài khoản giáo viên? Đăng ký**. Nhập tên, email và mật khẩu.
2. Nếu Supabase yêu cầu xác nhận email, mở email để xác nhận, rồi quay lại trang đăng nhập giáo viên và đăng nhập bằng email/mật khẩu vừa tạo.
3. Để cấp quyền giáo viên, vào **Supabase → SQL Editor** và chạy lệnh sau, thay email mẫu bằng email tài khoản giáo viên:

```sql
update public.profiles set role = 'teacher'
where id = (select id from auth.users where email = 'EMAIL_CUA_CO@gmail.com');
```

4. Đăng xuất rồi đăng nhập lại. Nút **👩‍🏫 Giáo viên** sẽ xuất hiện trên website.

## Bước 3. Kết nối Google Drive để nhận video

Edge Function dùng **OAuth của chính tài khoản Google của cô** (để file thuộc Drive của cô, dùng dung lượng của cô).

1. Vào https://console.cloud.google.com → tạo project → **APIs & Services → Library** → bật **Google Drive API**.
2. **OAuth consent screen**: chọn *External*, điền tên app, email. Thêm email của cô vào **Test users**.
   **Quan trọng:** sau khi xong hãy bấm **Publish app** (chuyển sang *In production*). Nếu để *Testing*, refresh token **hết hạn sau 7 ngày** và upload sẽ hỏng. Dùng cá nhân không cần xác minh, chỉ hiện cảnh báo "unverified" khi cô cấp quyền.
3. **Credentials → Create credentials → OAuth client ID** → loại *Web application* → thêm **Authorized redirect URI**: `https://developers.google.com/oauthplayground` → lưu lại `Client ID` và `Client secret`.
4. Vào https://developers.google.com/oauthplayground → bánh răng ⚙️ → tick **Use your own OAuth credentials** → dán Client ID/Secret → ở ô scope nhập `https://www.googleapis.com/auth/drive` → **Authorize APIs** → đăng nhập bằng Google của cô → **Exchange authorization code for tokens** → copy **Refresh token**.
5. Trong Google Drive tạo thư mục (vd. `GoKids Videos`). Mở thư mục, copy phần ID cuối URL: `drive.google.com/drive/folders/`**`ID_O_DAY`**.
6. Cài Supabase CLI và deploy function:

```bash
npx supabase login
npx supabase init                      # tạo supabase/config.toml, không ghi đè file có sẵn
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set 'GOOGLE_CLIENT_ID=...' 'GOOGLE_CLIENT_SECRET=...' 'GOOGLE_REFRESH_TOKEN=...' 'DRIVE_FOLDER_ID=...'
npx supabase functions deploy upload-video
```

Thay từng `...` bằng giá trị thật, không gõ dấu `...`. Lệnh một dòng này dùng được trong PowerShell và Bash.

Thử: nhập tên và lớp học sinh → Unit 1 → Lesson 1 → Bài tập → quay và nộp video. File sẽ xuất hiện trong thư mục Drive, link ở trang Giáo viên.

Lưu ý: GitHub Actions chỉ deploy website; Edge Function phải deploy riêng bằng lệnh `npx supabase functions deploy upload-video` ở trên, sau khi đã `npx supabase link` đúng project. Nếu trình duyệt báo `Failed to fetch`, kiểm tra trong **Supabase → Edge Functions** xem `upload-video` đã deploy vào đúng project với URL trong secret `VITE_SUPABASE_URL` chưa.

## Bước 4. Đưa lên GitHub Pages (không đụng site cũ)

Site mẫu của cô `halleydth554.github.io/mirona_enlish` là *project site* của repo `mirona_enlish`. Mỗi repo có một trang riêng, nên chỉ cần **tạo repo mới, tên khác**:

1. Tạo repo mới trên GitHub tên **`mirona-gokids-english`** (đừng dùng lại `mirona_enlish`, cũng đừng đổi repo `halleydth554.github.io` nếu có).
2. Đẩy code lên (trong thư mục project):

```bash
git init -b main
git add .
git commit -m "GoKids English"
git remote add origin https://github.com/halleydth554/mirona-gokids-english.git
git push -u origin main
```

3. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Repo → **Settings → Secrets and variables → Actions → New repository secret**, tạo 2 secret: `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`.
5. Tab **Actions** → chạy lại workflow nếu lần đầu chưa có secret. Xong, web ở: **https://halleydth554.github.io/mirona-gokids-english/**
6. Supabase → **Authentication → URL Configuration**: đặt *Site URL* = `https://halleydth554.github.io/mirona-gokids-english/` và thêm vào *Redirect URLs* cả `http://localhost:5173`.

Ghi chú: project dùng `HashRouter` và `base: './'` nên tên repo nào cũng chạy được và F5 không bị lỗi 404. Anon key là khoá công khai, được bảo vệ bởi RLS, nên để trong secret/bundle là bình thường. **Tuyệt đối không** đưa `service_role` key hay Google secret vào repo.

## Thêm Unit / bài tập mới

- **Nội dung bài giảng:** thêm lesson vào `src/data/units.ts` (từ vựng, ngữ pháp, phonics) và đăng ký trong `UNITS_WITH_CONTENT`.
- **Bài tập:** thêm dòng vào bảng `exercises` + `exercise_keys` (xem mẫu trong `002_seed_unit1.sql`). Đáp án của `mcq` là chỉ số đáp án đúng (bắt đầu từ 0); `fill`/`reorder` là chuỗi đúng. Loại `video` không cần key.
- **Hình minh họa:** ảnh emoji dạng SVG tải từ Twemoji CDN; ứng dụng tự hiển thị emoji thay thế nếu ảnh không tải được. Twemoji: https://github.com/jdecked/twemoji (CC BY 4.0).

## Giới hạn cần biết

- Safari/iPhone quay ra file `.mp4`, Chrome/Android ra `.webm`; cả hai đều mở được trên Drive.
- Edge Function nhận file tối đa 60MB; video 2 phút ở cấu hình hiện tại khoảng 15MB.
- Giọng đọc phụ thuộc thiết bị; nếu máy học sinh không có giọng tiếng Anh thì sẽ không nghe được.
