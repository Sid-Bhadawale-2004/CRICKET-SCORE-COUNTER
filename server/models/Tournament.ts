import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITournament extends Document {
  name: string;
  format: string;
  oversPerInnings: number;
  status: 'active' | 'completed' | 'inactive';
  createdAt: Date;
  teams: Types.ObjectId[];
  matches: Types.ObjectId[];
}

const schema = new Schema<ITournament>({
  name: { type: String, required: true, index: true },
  format: { type: String, required: true },
  oversPerInnings: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['active', 'completed', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now, immutable: true },
  teams: [{ type: Schema.Types.ObjectId, ref: 'Team' }],
  matches: [{ type: Schema.Types.ObjectId, ref: 'Match' }],
}, {
  versionKey: false,
});

const Tournament = mongoose.model<ITournament>('Tournament', schema);

export default Tournament;
