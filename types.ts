
export enum GameState {
  Start,
  Playing,
  GameOver,
}

export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Ball extends GameObject {
  dx: number;
  dy: number;
}
