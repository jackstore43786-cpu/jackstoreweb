/** Small synthesized effects, so no audio files are needed. Off until the visitor turns them on. */
const KEY = 'jgs_sound';
let context: AudioContext | null = null;
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
})();

export const soundEnabled = () => enabled;

export function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Storage can be blocked; the choice still holds for this visit.
  }
  if (on) playSound('add');
}

function tone(from: number, to: number, length: number, delay = 0, type: OscillatorType = 'triangle') {
  if (!context) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.12, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(context.destination);
  osc.start(start);
  osc.stop(start + length);
}

export function playSound(name: 'add' | 'land' | 'open') {
  if (!enabled) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    if (name === 'add') {
      tone(520, 780, 0.09);
      tone(780, 1170, 0.12, 0.08);
    } else if (name === 'land') {
      tone(140, 40, 0.35, 0, 'sine');
      tone(90, 30, 0.45, 0.02, 'square');
    } else {
      [392, 523, 659, 1046].forEach((note, i) => tone(note, note * 1.01, 0.22, i * 0.07));
    }
  } catch {
    // Audio is decoration; never let it break the page.
  }
}
