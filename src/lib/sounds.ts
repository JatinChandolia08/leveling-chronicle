// Sound effects utility using Web Audio API
class SoundManager {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  // Button click sound - quick blip
  playClick() {
    const ctx = this.getContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  }

  // Task completion sound - pleasant ding
  playTaskComplete() {
    const ctx = this.getContext();
    
    // Create two oscillators for a richer sound
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Higher pitched bell-like sound
    osc1.frequency.setValueAtTime(1200, ctx.currentTime);
    osc2.frequency.setValueAtTime(1600, ctx.currentTime);
    
    osc1.type = "sine";
    osc2.type = "sine";

    gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime);
    
    osc1.stop(ctx.currentTime + 0.5);
    osc2.stop(ctx.currentTime + 0.5);
  }

  // Level up sound - epic ascending tones
  playLevelUp() {
    const ctx = this.getContext();
    
    // Create multiple oscillators for a rich, epic sound
    const oscillators: OscillatorNode[] = [];
    const gainNode = ctx.createGain();
    
    gainNode.connect(ctx.destination);
    gainNode.gain.setValueAtTime(0.5, ctx.currentTime);

    // Create ascending chord progression
    const frequencies = [
      { freq: 261.63, delay: 0 },      // C4
      { freq: 329.63, delay: 0.1 },    // E4
      { freq: 392.00, delay: 0.2 },    // G4
      { freq: 523.25, delay: 0.3 },    // C5
    ];

    frequencies.forEach(({ freq, delay }) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      
      osc.connect(oscGain);
      oscGain.connect(gainNode);
      
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      osc.type = "sine";
      
      oscGain.gain.setValueAtTime(0, ctx.currentTime + delay);
      oscGain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + delay + 0.05);
      oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.6);
      
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.6);
      
      oscillators.push(osc);
    });

    // Add a sub-bass for power
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    
    bass.connect(bassGain);
    bassGain.connect(gainNode);
    
    bass.frequency.setValueAtTime(130.81, ctx.currentTime); // C3
    bass.type = "sawtooth";
    
    bassGain.gain.setValueAtTime(0.2, ctx.currentTime);
    bassGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
    
    bass.start(ctx.currentTime);
    bass.stop(ctx.currentTime + 0.8);

    // Fade out the main gain
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);
  }

  // Goal progress sound - subtle notification
  playGoalProgress() {
    const ctx = this.getContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.setValueAtTime(600, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.2);
  }

  // Transaction added sound
  playTransaction() {
    const ctx = this.getContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.setValueAtTime(700, ctx.currentTime);
    oscillator.type = "square";

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.15);
  }

  // Hover sound - very subtle
  playHover() {
    const ctx = this.getContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.setValueAtTime(400, ctx.currentTime);
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.05);
  }
}

// Export singleton instance
export const soundManager = new SoundManager();
