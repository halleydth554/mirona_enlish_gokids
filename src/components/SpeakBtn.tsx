import { speak } from '../lib/speech';

export default function SpeakBtn({ text, label = 'Nghe', rate }: { text: string; label?: string; rate?: number }) {
  return (
    <button type="button" className="speak" aria-label={`${label}: ${text}`} onClick={(e) => { e.stopPropagation(); speak(text, rate); }}>
      🔊
    </button>
  );
}
