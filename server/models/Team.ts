import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITeam extends Document {
  name: string;
  code: string;
  tournament: Types.ObjectId;
  players: Types.ObjectId[];
}

const schema = new Schema<ITeam>({
  name: { type: String, required: true, index: true },
  code: { type: String, required: true, uppercase: true, minlength: 1, maxlength: 5, index: true },
  tournament: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true, index: true },
  players: [{ type: Schema.Types.ObjectId, ref: 'Player' }],
}, {
  versionKey: false,
});

schema.index({ tournament: 1, code: 1 }, { unique: true });

const Team = mongoose.model<ITeam>('Team', schema);

export default Team;
