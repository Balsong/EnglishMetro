export function speak(text: string, rate = 0.85): boolean {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.localService && v.lang.startsWith('en'));
  if (!voices.length) return false;
  speech.voice =
    voices.find((v) => v.lang === 'en-GB') ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null;
  speech.lang = 'en-GB';
  speech.rate = rate;
  window.speechSynthesis.speak(speech);
  return true;
}
