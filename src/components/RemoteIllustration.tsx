import { useState } from 'react';

export default function RemoteIllustration({ emoji, alt = '' }: { emoji: string; alt?: string }) {
  const [failed, setFailed] = useState(false);
  const codePoint = [...emoji]
    .map((character) => character.codePointAt(0)?.toString(16))
    .filter((value) => value && value !== 'fe0f')
    .join('-');

  if (!codePoint || failed) return <span aria-hidden={!alt}>{emoji}</span>;

  return (
    <img
      src={`https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codePoint}.svg`}
      alt={alt}
      onError={() => setFailed(true)}
    />
  );
}
