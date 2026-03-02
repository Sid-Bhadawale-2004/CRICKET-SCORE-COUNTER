import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBatsmanSnapshot {
  player: Types.ObjectId;
  name: string;
  jerseyNumber: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isStriker: boolean;
  dismissal?: string | null;
}

export interface IBowlerSnapshot {
  player: Types.ObjectId;
  name: string;
  jerseyNumber: number;
  overs: number;
  // internal tracking for current over balls delivered by this bowler
  // not exposed via API responses directly
  balls?: number;
  maidens: number;
  runs: number;
  wickets: number;
  isCurrent: boolean;
}

export interface IExtras {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
}

export interface IInnings {
  inningsNumber: number;
  battingTeam: Types.ObjectId;
  bowlingTeam: Types.ObjectId;
  totalRuns: number;
  wickets: number;
  overs: number;
  balls: number;
  batsmen: IBatsmanSnapshot[];
  bowlers: IBowlerSnapshot[];
  extras: IExtras;
}

export interface IBallEvent {
  inningsNumber: number;
  over: number;
  ball: number;
  runs: number;
  isWicket: boolean;
  extrasType?: 'wide' | 'noBall' | 'bye' | 'legBye';
  extrasRuns?: number;
  overthrows?: number;
  overthrowOffBat?: boolean;
  striker?: Types.ObjectId;
  nonStriker?: Types.ObjectId;
  bowler?: Types.ObjectId;
  dismissal?: string | null;
  dismissed?: Types.ObjectId;
  createdAt: Date;
}

export interface IMatch extends Document {
  tournament: Types.ObjectId;
  teamA: Types.ObjectId;
  teamB: Types.ObjectId;
  createdBy?: Types.ObjectId;
  status: 'scheduled' | 'live' | 'completed';
  date: Date;
  venue: string;
  oversPerInnings: number;
  currentInnings: number;
  innings: IInnings[];
  events: IBallEvent[];
  winner?: Types.ObjectId; // Team ID of the winning team
  winMargin?: number; // Runs or wickets margin of victory
  winType?: 'runs' | 'wickets' | 'tie'; // Type of victory
}

const BatsmanSchema = new Schema<IBatsmanSnapshot>({
  player: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  name: { type: String, required: true },
  jerseyNumber: { type: Number, required: true },
  runs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  fours: { type: Number, default: 0 },
  sixes: { type: Number, default: 0 },
  isStriker: { type: Boolean, default: false },
  dismissal: { type: String, default: null },
}, { _id: false });

const BowlerSchema = new Schema<IBowlerSnapshot>({
  player: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  name: { type: String, required: true },
  jerseyNumber: { type: Number, required: true },
  overs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  maidens: { type: Number, default: 0 },
  runs: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  isCurrent: { type: Boolean, default: false },
}, { _id: false });

const ExtrasSchema = new Schema<IExtras>({
  wides: { type: Number, default: 0 },
  noBalls: { type: Number, default: 0 },
  byes: { type: Number, default: 0 },
  legByes: { type: Number, default: 0 },
}, { _id: false });

const InningsSchema = new Schema<IInnings>({
  inningsNumber: { type: Number, required: true },
  battingTeam: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  bowlingTeam: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  totalRuns: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  overs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  batsmen: { type: [BatsmanSchema], default: [] },
  bowlers: { type: [BowlerSchema], default: [] },
  extras: { type: ExtrasSchema, default: () => ({ wides: 0, noBalls: 0, byes: 0, legByes: 0 }) },
}, { _id: false });

const BallEventSchema = new Schema<IBallEvent>({
  inningsNumber: { type: Number, required: true },
  over: { type: Number, required: true },
  ball: { type: Number, required: true },
  runs: { type: Number, default: 0 },
  isWicket: { type: Boolean, default: false },
  extrasType: { type: String, enum: ['wide', 'noBall', 'bye', 'legBye'], required: false },
  extrasRuns: { type: Number, required: false },
  overthrows: { type: Number, required: false },
  overthrowOffBat: { type: Boolean, required: false },
  striker: { type: Schema.Types.ObjectId, ref: 'Player' },
  nonStriker: { type: Schema.Types.ObjectId, ref: 'Player' },
  bowler: { type: Schema.Types.ObjectId, ref: 'Player' },
  dismissal: { type: String, default: null },
  dismissed: { type: Schema.Types.ObjectId, ref: 'Player' },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const schema = new Schema<IMatch>({
  tournament: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true, index: true },
  teamA: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  teamB: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: false, index: true },
  status: { type: String, enum: ['scheduled', 'live', 'completed'], default: 'scheduled' },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  oversPerInnings: { type: Number, required: true, min: 1 },
  currentInnings: { type: Number, default: 1 },
  innings: { type: [InningsSchema], default: [] },
  events: { type: [BallEventSchema], default: [] },
  winner: { type: Schema.Types.ObjectId, ref: 'Team' },
  winMargin: { type: Number },
  winType: { type: String, enum: ['runs', 'wickets', 'tie'] },
}, {
  versionKey: false,
});

const Match = mongoose.model<IMatch>('Match', schema);

export default Match;
