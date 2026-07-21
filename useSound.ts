
import { useCallback, useEffect, useRef } from 'react';

// Singleton AudioContext to manage browser resources efficiently
let audioCtx: AudioContext | null = null;

export const useSound = () => {
  const isEnabled = useRef(true); // Can be toggled if we add a mute button later

  const initAudio = () => {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(e => console.warn(e));
    }
  };

  const playHover = useCallback(() => {
    if (!isEnabled.current) return;
    initAudio();
    if (!audioCtx) return;

    // Create a very soft "water drop" blip
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    // Higher pitch but very soft
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.01, audioCtx.currentTime); // Extremely quiet
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.06);
  }, []);

  const playClick = useCallback(() => {
    if (!isEnabled.current) return;
    initAudio();
    if (!audioCtx) return;

    // Soft, cheerful "Bubble Pop" sound
    // Using a sine wave instead of square for a smoother, non-annoying tone
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine'; 
    
    // Slight pitch rise gives a "positive/cheerful" feeling (like a bubble popping up)
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(600, audioCtx.currentTime + 0.1);

    // Gentle envelope to avoid clicking artifacts (Fade in -> Fade out)
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.02); // Soft attack
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15); // Smooth decay

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  }, []);

  const playSuccess = useCallback(() => {
    if (!isEnabled.current) return;
    initAudio();
    if (!audioCtx) return;

    // Ascending arpeggio (C Major: C5, E5, G5) - Cheerful and resolved
    const now = audioCtx.currentTime;
    
    [523.25, 659.25, 783.99].forEach((freq, i) => { 
        const osc = audioCtx!.createOscillator();
        const gain = audioCtx!.createGain();
        const startTime = now + (i * 0.08);

        osc.type = 'sine'; // Sine wave for consistency with the softer theme
        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.05, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);

        osc.connect(gain);
        gain.connect(audioCtx!.destination);
        
        osc.start(startTime);
        osc.stop(startTime + 0.3);
    });
  }, []);

  const playWelcome = useCallback(() => {
    if (!isEnabled.current) return;
    initAudio();
    if (!audioCtx) return;

    // Gentle Major 7th chord (C4, E4, G4, B4) - Dreamy and welcoming
    const now = audioCtx.currentTime;
    const frequencies = [261.63, 329.63, 392.00, 493.88];
    
    frequencies.forEach((freq, i) => {
        const osc = audioCtx!.createOscillator();
        const gain = audioCtx!.createGain();
        
        // Stagger start times slightly for a "strummed" feel
        const startTime = now + (i * 0.05);
        const duration = 2.0;

        osc.type = 'sine'; 
        osc.frequency.setValueAtTime(freq, startTime);
        
        // Smooth fade in and very slow fade out
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.03, startTime + 0.2); // Low volume
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx!.destination);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
    });
  }, []);

  return { playHover, playClick, playSuccess, playWelcome };
};
