import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBall extends Document {
  match: Types.ObjectId;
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
  createdAt: Date;
}

const schema = new Schema<IBall>({
  match: { type: Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
  inningsNumber: { type: Number, required: true },
  over: { type: Number, required: true },
  ball: { type: Number, required: true },
  runs: { type: Number, default: 0 },
  isWicket: { type: Boolean, default: false },
  extrasType: { type: String, enum: ['wide', 'noBall', 'bye', 'legBye'] },
  extrasRuns: { type: Number },
  overthrows: { type: Number },
  overthrowOffBat: { type: Boolean },
  striker: { type: Schema.Types.ObjectId, ref: 'Player' },
  nonStriker: { type: Schema.Types.ObjectId, ref: 'Player' },
  bowler: { type: Schema.Types.ObjectId, ref: 'Player' },
  dismissal: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
}, {
  versionKey: false,
});

schema.index({ match: 1, inningsNumber: 1, over: 1, ball: 1 }, { unique: true });

const Ball = mongoose.model<IBall>('Ball', schema);

export default Ball;
