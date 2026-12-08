let audioContext = null;

function isSoundOn() {
  try {
    const raw = localStorage.getItem("gameworld:v1");
    if (!raw) return true;
    return JSON.parse(raw)?.settings?.sound !== false;
  } catch {
    return true;
  }
}

function tone(frequency, { duration = 0.15, type = "sine", gain = 0.07, delay = 0 } = {}) {
  if (!isSoundOn()) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const amplifier = audioContext.createGain();
    const startTime = audioContext.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    amplifier.gain.setValueAtTime(gain, startTime);
    amplifier.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(amplifier);
    amplifier.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  } catch {
    /* audio not available: stay silent */
  }
}

function sequence(notes, options = {}) {
  notes.forEach(([frequency, noteOptions]) => tone(frequency, { ...options, ...noteOptions }));
}

/** Speak a word/phrase with the system voice (respects the sound setting). */
export function speak(text, lang = "fr-FR") {
  if (!isSoundOn()) return;
  if (
    typeof window.speechSynthesis === "undefined" ||
    typeof window.SpeechSynthesisUtterance === "undefined"
  )
    return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* voice not available: stay silent */
  }
}

export const sfx = {
  flip() {
    tone(440, { duration: 0.06, type: "triangle" });
  },
  correct() {
    sequence(
      [
        [523, { delay: 0 }],
        [784, { delay: 0.1 }],
      ],
      { duration: 0.12, type: "triangle" }
    );
  },
  wrong() {
    tone(196, { duration: 0.25, type: "sawtooth", gain: 0.05 });
  },
  tick() {
    tone(880, { duration: 0.04, gain: 0.04 });
  },
  win() {
    sequence(
      [
        [523, {}],
        [659, { delay: 0.12 }],
        [784, { delay: 0.24 }],
        [1047, { delay: 0.36 }],
      ],
      {
        duration: 0.18,
        type: "triangle",
      }
    );
  },
  lose() {
    sequence(
      [
        [392, {}],
        [330, { delay: 0.15 }],
        [262, { delay: 0.3 }],
      ],
      { duration: 0.2, type: "sine" }
    );
  },
  badge() {
    sequence(
      [
        [660, {}],
        [990, { delay: 0.12 }],
        [1320, { delay: 0.24 }],
      ],
      {
        duration: 0.15,
        type: "sine",
        gain: 0.06,
      }
    );
  },
};
