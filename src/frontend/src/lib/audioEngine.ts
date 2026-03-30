export interface Track {
  id: number;
  name: string;
  description: string;
}

export const TRACKS: Track[] = [
  { id: 1, name: "Lofi Study Grooves", description: "Warm lofi hip hop vibes" },
  { id: 2, name: "Rainy Cafe", description: "Rain & distant cafe ambiance" },
  { id: 3, name: "Deep Focus", description: "Gamma waves + 432Hz base" },
  { id: 4, name: "Nature Walk", description: "Wind & birdsong" },
  { id: 5, name: "Ocean Waves", description: "Slow rhythmic ocean swells" },
  { id: 6, name: "Forest Morning", description: "Lush forest soundscape" },
  { id: 7, name: "Ambient Piano", description: "Gentle C major arpeggios" },
  { id: 8, name: "Cosmic Drift", description: "Slow LFO modulated tones" },
  { id: 9, name: "Brown Noise Study", description: "Deep low-frequency noise" },
  { id: 10, name: "White Noise", description: "Pure white noise" },
  { id: 11, name: "Pink Noise", description: "Balanced pink noise" },
  { id: 12, name: "Tibetan Bowls", description: "174, 285, 396Hz cycling" },
  { id: 13, name: "Jazz Cafe", description: "Subtle filtered jazz hum" },
  { id: 14, name: "Library Quiet", description: "Near-silent room hiss" },
  { id: 15, name: "Midnight Focus", description: "528Hz + gentle sub bass" },
  { id: 16, name: "Alpha Waves", description: "10Hz binaural on 200Hz" },
  { id: 17, name: "Theta Waves", description: "6Hz binaural on 200Hz" },
  { id: 18, name: "Crystal Cave", description: "Shimmer tones + slow LFO" },
  { id: 19, name: "Wind Chimes", description: "Random high-freq pulses" },
  { id: 20, name: "Mountain Stream", description: "Burbling filtered water" },
  { id: 21, name: "Campfire Crackle", description: "Warm crackling fire" },
  { id: 22, name: "City Rain", description: "Rain + distant traffic" },
  { id: 23, name: "Underwater", description: "Deep low-pass filtered" },
  { id: 24, name: "Space Station", description: "50Hz hum + white noise" },
  { id: 25, name: "Meditation Bells", description: "432Hz & 528Hz bells" },
  { id: 26, name: "Thunderstorm", description: "Heavy noise + rumble" },
  { id: 27, name: "Autumn Leaves", description: "Mid noise + rustle" },
  { id: 28, name: "Green Tea Lofi", description: "Gentle lofi pulse" },
  { id: 29, name: "Stargazing", description: "Sparse high tones" },
  { id: 30, name: "Delta Sleep", description: "2Hz binaural deep focus" },
];

function createWhiteNoiseBuffer(ctx: AudioContext, duration = 2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function createBrownNoiseBuffer(ctx: AudioContext, duration = 2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (last + 0.02 * white) / 1.02;
    last = data[i];
    data[i] *= 3.5;
  }
  return buffer;
}

function noiseSource(
  ctx: AudioContext,
  buffer: AudioBuffer,
  gain: GainNode,
): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.connect(gain);
  return src;
}

function osc(
  ctx: AudioContext,
  freq: number,
  type: OscillatorType,
  gainVal: number,
  destination: AudioNode,
): OscillatorNode {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = gainVal;
  o.connect(g);
  g.connect(destination);
  return o;
}

export interface AudioSession {
  stop: () => void;
  nodes: (OscillatorNode | AudioBufferSourceNode)[];
}

export function playTrack(
  ctx: AudioContext,
  trackId: number,
  masterGain: GainNode,
): AudioSession {
  const nodes: (OscillatorNode | AudioBufferSourceNode)[] = [];

  const startOsc = (o: OscillatorNode) => {
    o.start();
    nodes.push(o);
  };

  const startSrc = (s: AudioBufferSourceNode) => {
    s.start();
    nodes.push(s);
  };

  const whiteBuffer = createWhiteNoiseBuffer(ctx, 3);
  const brownBuffer = createBrownNoiseBuffer(ctx, 3);

  switch (trackId) {
    case 1: {
      // Lofi Study Grooves
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 800;
      lp.Q.value = 1;
      lp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.08;
      ng.connect(lp);
      const src = noiseSource(ctx, brownBuffer, ng);
      startSrc(src);
      const o1 = osc(ctx, 60, "sine", 0.15, masterGain);
      const o2 = osc(ctx, 120, "sine", 0.08, masterGain);
      startOsc(o1);
      startOsc(o2);
      break;
    }
    case 2: {
      // Rainy Cafe
      const lp = ctx.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.value = 1200;
      lp.Q.value = 0.5;
      lp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.15;
      ng.connect(lp);
      startSrc(noiseSource(ctx, whiteBuffer, ng));
      const hum = osc(ctx, 80, "sine", 0.06, masterGain);
      startOsc(hum);
      break;
    }
    case 3: {
      // Deep Focus
      const o1 = osc(ctx, 432, "sine", 0.12, masterGain);
      const o2 = osc(ctx, 40, "sine", 0.08, masterGain);
      startOsc(o1);
      startOsc(o2);
      break;
    }
    case 4: {
      // Nature Walk
      const lp = ctx.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.value = 2000;
      lp.Q.value = 0.8;
      lp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.1;
      ng.connect(lp);
      startSrc(noiseSource(ctx, whiteBuffer, ng));
      // Bird-like high tones
      const bird = osc(ctx, 2400, "sine", 0.04, masterGain);
      bird.frequency.setValueCurveAtTime(
        new Float32Array([2400, 2800, 2400]),
        ctx.currentTime,
        3,
      );
      startOsc(bird);
      break;
    }
    case 5: {
      // Ocean Waves
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 400;
      lp.connect(masterGain);
      lp.frequency.setValueCurveAtTime(
        new Float32Array([200, 400, 600, 400, 200]),
        ctx.currentTime,
        6,
      );
      const ng = ctx.createGain();
      ng.gain.value = 0.18;
      ng.connect(lp);
      startSrc(noiseSource(ctx, brownBuffer, ng));
      break;
    }
    case 6: {
      // Forest Morning
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1500;
      bp.Q.value = 0.4;
      bp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.12;
      ng.connect(bp);
      startSrc(noiseSource(ctx, whiteBuffer, ng));
      break;
    }
    case 7: {
      // Ambient Piano - C major arpeggio
      const freqs = [261.63, 329.63, 392, 493.88];
      freqs.forEach((f, i) => {
        const o = osc(ctx, f, "sine", 0.06, masterGain);
        o.frequency.setValueAtTime(f, ctx.currentTime + i * 0.8);
        startOsc(o);
      });
      break;
    }
    case 8: {
      // Cosmic Drift
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.1;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 50;
      lfo.connect(lfoGain);
      const carrier = ctx.createOscillator();
      carrier.type = "sine";
      carrier.frequency.value = 200;
      const cGain = ctx.createGain();
      cGain.gain.value = 0.12;
      lfoGain.connect(carrier.frequency);
      carrier.connect(cGain);
      cGain.connect(masterGain);
      lfo.start();
      nodes.push(lfo);
      carrier.start();
      nodes.push(carrier);
      break;
    }
    case 9: {
      // Brown Noise
      const ng = ctx.createGain();
      ng.gain.value = 0.2;
      ng.connect(masterGain);
      startSrc(noiseSource(ctx, brownBuffer, ng));
      break;
    }
    case 10: {
      // White Noise
      const ng = ctx.createGain();
      ng.gain.value = 0.15;
      ng.connect(masterGain);
      startSrc(noiseSource(ctx, whiteBuffer, ng));
      break;
    }
    case 11: {
      // Pink Noise (bandpass on white)
      const bp = ctx.createBiquadFilter();
      bp.type = "peaking";
      bp.frequency.value = 1000;
      bp.Q.value = 0.3;
      bp.gain.value = -6;
      bp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.14;
      ng.connect(bp);
      startSrc(noiseSource(ctx, whiteBuffer, ng));
      break;
    }
    case 12: {
      // Tibetan Bowls
      [174, 285, 396].forEach((f, i) => {
        const o = osc(ctx, f, "sine", 0.08, masterGain);
        o.frequency.setValueAtTime(f, ctx.currentTime + i * 2);
        startOsc(o);
      });
      break;
    }
    case 13: {
      // Jazz Cafe
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 600;
      bp.Q.value = 1.2;
      bp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.1;
      ng.connect(bp);
      startSrc(noiseSource(ctx, brownBuffer, ng));
      const pulse = osc(ctx, 80, "sine", 0.06, masterGain);
      startOsc(pulse);
      break;
    }
    case 14: {
      // Library Quiet
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 3000;
      hp.connect(masterGain);
      const ng = ctx.createGain();
      ng.gain.value = 0.04;
      ng.connect(hp);
      startSrc(noiseSource(ctx, whiteBuffer, ng));
      break;
    }
    case 15: {
      // Midnight Focus
      const o1 = osc(ctx, 528, "sine", 0.1, masterGain);
      const o2 = osc(ctx, 40, "sine", 0.07, masterGain);
      startOsc(o1);
      startOsc(o2);
      break;
    }
    case 16: {
      // Alpha Waves (10Hz binaural)
      const o1 = osc(ctx, 200, "sine", 0.1, masterGain);
      const o2 = osc(ctx, 210, "sine", 0.1, masterGain);
      startOsc(o1);
      startOsc(o2);
      break;
    }
    case 17: {
      // Theta Waves (6Hz binaural)
      const o1 = osc(ctx, 200, "sine", 0.1, masterGain);
      const o2 = osc(ctx, 206, "sine", 0.1, masterGain);
      startOsc(o1);
      startOsc(o2);
      break;
    }
    case 18: {
      // Crystal Cave
      for (const f of [1000, 1200, 1500]) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.3;
        const lfoG = ctx.createGain();
        lfoG.gain.value = 0.04;
        lfo.connect(lfoG);
        const o = osc(ctx, f, "sine", 0.05, masterGain);
        lfoG.connect((o as any).gain ?? masterGain);
        lfo.start();
        nodes.push(lfo);
        startOsc(o);
      }
      break;
    }
    case 19: {
      // Wind Chimes – sparse high bursts handled via gain envelope
      const freqs2 = [2093, 2349, 2637, 2794];
      for (const f of freqs2) {
        const o = osc(ctx, f, "sine", 0.04, masterGain);
        startOsc(o);
      }
      break;
    }
    case 20: {
      // Mountain Stream
      const lp2 = ctx.createBiquadFilter();
      lp2.type = "bandpass";
      lp2.frequency.value = 800;
      lp2.Q.value = 0.6;
      lp2.frequency.setValueCurveAtTime(
        new Float32Array([600, 1000, 700, 900, 600]),
        ctx.currentTime,
        4,
      );
      lp2.connect(masterGain);
      const ng2 = ctx.createGain();
      ng2.gain.value = 0.14;
      ng2.connect(lp2);
      startSrc(noiseSource(ctx, whiteBuffer, ng2));
      break;
    }
    case 21: {
      // Campfire Crackle
      const hp2 = ctx.createBiquadFilter();
      hp2.type = "bandpass";
      hp2.frequency.value = 500;
      hp2.Q.value = 0.5;
      hp2.connect(masterGain);
      const ng3 = ctx.createGain();
      ng3.gain.value = 0.13;
      ng3.connect(hp2);
      startSrc(noiseSource(ctx, brownBuffer, ng3));
      break;
    }
    case 22: {
      // City Rain
      const lp3 = ctx.createBiquadFilter();
      lp3.type = "bandpass";
      lp3.frequency.value = 1500;
      lp3.Q.value = 0.6;
      lp3.connect(masterGain);
      const ng4 = ctx.createGain();
      ng4.gain.value = 0.14;
      ng4.connect(lp3);
      startSrc(noiseSource(ctx, whiteBuffer, ng4));
      const traffic = osc(ctx, 60, "sine", 0.05, masterGain);
      startOsc(traffic);
      break;
    }
    case 23: {
      // Underwater
      const lp4 = ctx.createBiquadFilter();
      lp4.type = "lowpass";
      lp4.frequency.value = 150;
      lp4.Q.value = 2;
      lp4.frequency.setValueCurveAtTime(
        new Float32Array([100, 200, 100]),
        ctx.currentTime,
        5,
      );
      lp4.connect(masterGain);
      const ng5 = ctx.createGain();
      ng5.gain.value = 0.25;
      ng5.connect(lp4);
      startSrc(noiseSource(ctx, whiteBuffer, ng5));
      break;
    }
    case 24: {
      // Space Station
      const hum2 = osc(ctx, 50, "sine", 0.1, masterGain);
      startOsc(hum2);
      const ng6 = ctx.createGain();
      ng6.gain.value = 0.05;
      ng6.connect(masterGain);
      startSrc(noiseSource(ctx, whiteBuffer, ng6));
      break;
    }
    case 25: {
      // Meditation Bells
      const o432 = osc(ctx, 432, "sine", 0.08, masterGain);
      const o528 = osc(ctx, 528, "sine", 0.07, masterGain);
      startOsc(o432);
      startOsc(o528);
      break;
    }
    case 26: {
      // Thunderstorm
      const ng7 = ctx.createGain();
      ng7.gain.value = 0.2;
      ng7.connect(masterGain);
      startSrc(noiseSource(ctx, brownBuffer, ng7));
      const rumble = osc(ctx, 40, "sine", 0.12, masterGain);
      startOsc(rumble);
      break;
    }
    case 27: {
      // Autumn Leaves
      const bp3 = ctx.createBiquadFilter();
      bp3.type = "bandpass";
      bp3.frequency.value = 2000;
      bp3.Q.value = 0.8;
      bp3.connect(masterGain);
      const ng8 = ctx.createGain();
      ng8.gain.value = 0.1;
      ng8.connect(bp3);
      startSrc(noiseSource(ctx, whiteBuffer, ng8));
      break;
    }
    case 28: {
      // Green Tea Lofi
      const o1 = osc(ctx, 130, "sine", 0.1, masterGain);
      const o2 = osc(ctx, 260, "sine", 0.06, masterGain);
      startOsc(o1);
      startOsc(o2);
      const lp5 = ctx.createBiquadFilter();
      lp5.type = "lowpass";
      lp5.frequency.value = 600;
      lp5.connect(masterGain);
      const ng9 = ctx.createGain();
      ng9.gain.value = 0.05;
      ng9.connect(lp5);
      startSrc(noiseSource(ctx, brownBuffer, ng9));
      break;
    }
    case 29: {
      // Stargazing
      for (const f of [1760, 2093, 2637]) {
        const o = osc(ctx, f, "sine", 0.03, masterGain);
        startOsc(o);
      }
      break;
    }
    case 30: {
      // Delta Sleep
      const o1 = osc(ctx, 100, "sine", 0.1, masterGain);
      const o2 = osc(ctx, 102, "sine", 0.1, masterGain);
      startOsc(o1);
      startOsc(o2);
      break;
    }
  }

  return {
    nodes,
    stop: () => {
      for (const n of nodes) {
        try {
          n.stop();
        } catch (_) {
          // Already stopped
        }
      }
    },
  };
}
