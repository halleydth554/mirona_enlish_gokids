import { Link } from 'react-router-dom';
import { UNITS_WITH_CONTENT, UNIT_LIST } from '../data/units';
import RemoteIllustration from '../components/RemoteIllustration';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Ôn bài tiếng Anh<br />thật vui cùng GoKids!</h1>
          <p>Xem từ vựng, bấm nghe phát âm, làm bài tập và quay video nộp cho cô giáo.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span style={{ '--d': '0s' } as React.CSSProperties}><RemoteIllustration emoji="😊" /></span>
          <span style={{ '--d': '.4s' } as React.CSSProperties}><RemoteIllustration emoji="🎈" /></span>
          <span style={{ '--d': '.8s' } as React.CSSProperties}><RemoteIllustration emoji="🐱" /></span>
          <span style={{ '--d': '1.2s' } as React.CSSProperties}><RemoteIllustration emoji="🍎" /></span>
        </div>
      </section>

      <h2 className="sec">Chọn Unit để học</h2>
      <div className="grid">
        {UNIT_LIST.map((u) => {
          const open = !!UNITS_WITH_CONTENT[u.id];
          const inner = (
            <>
              <div className="u-emoji"><RemoteIllustration emoji={u.emoji} /></div>
              <div className="u-name">Unit {u.id}</div>
              <div className="u-title">{u.title}</div>
              <span className={`badge ${open ? 'go' : ''}`}>{open ? 'Vào học' : '🔒 Sắp ra mắt'}</span>
            </>
          );
          return open
            ? <Link key={u.id} to={`/unit/${u.id}`} className="unit" style={{ background: u.color }}>{inner}</Link>
            : <div key={u.id} className="unit locked" style={{ background: u.color }}>{inner}</div>;
        })}
      </div>
    </>
  );
}
