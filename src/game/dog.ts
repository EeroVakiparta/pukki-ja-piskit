import type { ClothingId, DogDef, DogPose, LatchSpot } from '../types';
import { BREEDS, type Breed } from './config';
import { centre, type Door, type Pt } from './house';
import { rand } from './util';

export type DogState =
  | 'sleep' | 'idle' | 'alert' | 'chase' | 'windup' | 'lunge' | 'recover'
  | 'scramble' | 'mount' | 'paws' | 'latched' | 'tumble' | 'trophy' | 'fetch' | 'eat' | 'search' | 'return'
  /** Working on a closed door; barking where Santa left the storey. */
  | 'door' | 'foot'
  /** Following him at a safe distance, barking all the time. */
  | 'yap'
  /** Hushed by the mum: on its way out of her room, or sitting quietly outside it (hush.ts). */
  | 'shoo';

/** Plain data; the behaviour lives in dogs.ts. */
export class Dog {
  readonly b: Breed;
  home: Pt;
  patrol: Pt[];
  /** Which storey it is on. */
  storey: number;
  x: number; y: number; z = 0; vz = 0; vx = 0; vy = 0;
  /** Where it looks (radians). */
  dir = rand(0, 6.28);
  state: DogState; t = 0; animT = 0;
  /** 0..1, at 1 it has noticed Santa. */
  aware = 0;
  sees = false; hears = false; los = false; senseT = rand(0, 0.1);
  lastSeen: Pt = { x: 0, y: 0 }; lostT = 0;
  cd = 0; nearT = 0; barkT = rand(1, 3); calm = 0;
  // Attack
  aim = 0; hit = false;
  spot?: LatchSpot; piece?: ClothingId; carrying?: ClothingId;
  /** Time hanging on Santa. */
  hang = 0;
  // Movement
  path: Pt[] = []; pathT = 0; goal: Pt | null = null; stuckT = 0; ox = 0; oy = 0; rawT = 0;
  moving = false; speed = 0;
  // Breed tricks
  burst = 0; rest = 0; bursts = 0; weave = rand(0, 6); howled = false;
  /** Seconds since it last saw him. */
  quietT = 0;
  /** Goes at the closed door so far, and time left of the "?" after a failed one. */
  tries = 0; puzzled = 0;
  cookie = -1;
  // Furniture: up = on top of a platform, leap = this lunge goes up there
  up = false; leap = false; z0 = 0; hop = 0; siege: Pt | null = null; siegeT = 0;
  // Doors and storeys
  door: Door | null = null; before: DogState = 'chase'; footT = 0; inLift = false;
  /** Woken by barking without Santa: stays up while this is positive. */
  roused = 0;
  /** Hushed: seconds until it looks for a way out again. */
  shooT = 0;
  // Idle life
  way = 0; wait = rand(0.5, 2); look = this.dir;
  facing: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
  phase = rand(0, 5);

  constructor(readonly def: DogDef, readonly id: number, storey = 0) {
    this.storey = storey;
    this.b = BREEDS[def.breed];
    this.x = centre(def.tx); this.y = centre(def.ty);
    this.home = { x: this.x, y: this.y };
    this.patrol = (def.patrol ?? []).map(([x, y]) => ({ x: centre(x), y: centre(y) }));
    this.state = def.asleep ? 'sleep' : 'idle';
    if (this.patrol.length) { this.dir = Math.atan2(this.patrol[0].y - this.y, this.patrol[0].x - this.x); this.look = this.dir; }
  }

  set(s: DogState) { if (this.state !== s) { this.state = s; this.t = 0; } }

  get hunting() { const s = this.state; return s === 'alert' || s === 'chase' || s === 'windup' || s === 'lunge' || s === 'recover' || s === 'latched' || s === 'scramble' || s === 'mount' || s === 'paws' || s === 'foot' || (s === 'door' && this.before === 'chase'); }
  get attacking() { return this.state === 'windup' || this.state === 'lunge' || this.state === 'paws'; }

  pose(): DogPose {
    const p: DogPose = { breed: this.def.breed, anim: 'idle', animT: this.animT, facing: this.facing, away: this.moving && Math.sin(this.dir) < -0.75, z: this.z };
    if (this.carrying) p.carrying = this.carrying;
    const run = this.speed > this.b.walk * 1.4 ? 'run' : 'walk';
    switch (this.state) {
      case 'sleep': p.anim = 'sleep'; p.bubble = this.aware > 0.35 ? 'confused' : 'sleep'; break;
      case 'alert': p.anim = 'bark'; p.bubble = 'alert'; break;
      case 'scramble': case 'paws': case 'windup': p.anim = 'bark'; p.bubble = 'alert'; break;
      case 'door': p.anim = this.moving ? run : 'bark'; if (this.puzzled > 0) p.bubble = 'confused'; else if (this.before === 'chase') p.bubble = 'alert'; break;
      case 'mount': case 'lunge': p.anim = 'lunge'; break;
      case 'latched':
        if (this.b.size === 'small') { p.anim = 'latched'; p.latchSpot = this.spot; } else { p.anim = 'tug'; p.carrying = this.piece; }
        break;
      case 'tumble': p.anim = 'tumble'; if (this.t > 0.5) p.bubble = 'confused'; break;
      case 'yap': p.anim = this.moving && this.hop <= 0 ? run : 'bark'; p.bubble = 'alert'; break;
      case 'eat': p.anim = 'eat'; break;
      case 'search': p.anim = this.moving ? run : 'idle'; p.bubble = 'confused'; break;
      default:
        p.anim = this.hop > 0 ? 'bark' : this.moving ? run : 'idle';
        if (this.state === 'idle' && this.aware > 0.3) p.bubble = 'confused';
    }
    return p;
  }
}
