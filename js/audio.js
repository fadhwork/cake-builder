'use strict';

// ==================== WEB AUDIO API ====================
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      let audioCtx = null;

      function ensureAudio() {
        try {
          if (!audioCtx && AudioCtx) audioCtx = new AudioCtx();
          if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        } catch (_) {}
      }

      function playTone(freq, dur = 0.12, type = 'sine', vol = 0.08, delay = 0) {
        if (!state.sound) return;
        ensureAudio();
        if (!audioCtx) return;
        try {
          const t = audioCtx.currentTime + delay;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(vol, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + dur);
        } catch (_) {}
      }

      function speak(text) {
        const synth = window.speechSynthesis;
        if (!state.sound || !synth || !text) return;
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = state.lang === 'id' ? 'id-ID' : 'en-GB';
        const voice = synth.getVoices().find((v) => v.lang.replace('_', '-').startsWith(state.lang));
        if (voice) u.voice = voice;
        u.rate = 0.9;
        synth.cancel();
        synth.speak(u);
      }
      function speakCount(key) {
        const prefix = key.slice(0, key.lastIndexOf('-') + 1);
        speak([...state.litItems].filter((k) => k.startsWith(prefix)).length);
      }

      function playPop() { playTone(560, 0.08, 'sine', 0.07); }
      function playChime(index) {
        const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
        playTone(scale[index % scale.length], 0.11, 'sine', 0.075);
      }
      function playConfirm() {
        playTone(523.25, 0.1, 'sine', 0.08, 0);
        playTone(659.25, 0.14, 'sine', 0.08, 0.08);
      }
      function playWrong() { playTone(230, 0.18, 'triangle', 0.07); }
      function playCelebration() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, 'sine', 0.09, i * 0.11));
      }
      function playSwoosh() {
        if (!state.sound) return;
        ensureAudio();
        if (!audioCtx) return;
        try {
          const bufferSize = Math.floor(audioCtx.sampleRate * 0.35);
          const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
          const noise = audioCtx.createBufferSource();
          noise.buffer = buffer;
          const filter = audioCtx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(900, audioCtx.currentTime);
          filter.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.35);
          const gain = audioCtx.createGain();
          gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(audioCtx.destination);
          noise.start();
        } catch (_) {}
      }
