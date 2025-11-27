export interface DogStats {
  hunger: number; // 0-100 (100 is full)
  happiness: number; // 0-100
  energy: number; // 0-100
  affection: number; // 0-100 (Level up mechanic)
}

export enum DogAction {
  IDLE = 'IDLE',
  EATING = 'EATING',
  PLAYING = 'PLAYING',
  TRAINING = 'TRAINING',
  SLEEPING = 'SLEEPING',
  PETTING = 'PETTING'
}

export interface ChatMessage {
  text: string;
  sender: 'user' | 'dog';
  timestamp: number;
}

export type AnimationState = 'idle' | 'bounce' | 'spin' | 'wiggle' | 'sleeping';