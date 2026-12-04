// Audio miễn phí bằng giọng đọc của trình duyệt (Web Speech API).
// Muốn dùng file mp3 thật: upload lên Storage bucket "media" rồi thay hàm này bằng new Audio(url).play()
export function speak(text: string, rate = 0.8) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/___+/g, ' blank ').replace(/[→😀-🿿]/gu, ' '));
  u.lang = 'en-US';
  u.rate = rate;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang === 'en-US') ?? null;
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}
