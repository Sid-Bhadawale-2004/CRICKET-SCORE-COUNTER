import mongoose, { Document, Schema, Types } from 'mongoose';

export type PlayerRole = 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper';

export interface IPlayer extends Document {
  name: string;
  jerseyNumber: number;
  role: PlayerRole;
  team: Types.ObjectId;
}

const schema = new Schema<IPlayer>({
  name: { type: String, required: true, index: true },
  jerseyNumber: { type: Number, required: true, min: 0 },
  role: { type: String, enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'], required: true },
  team: { type: Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
}, {
  versionKey: false,
});

schema.index({ team: 1, jerseyNumber: 1 }, { unique: true });

const Player = mongoose.model<IPlayer>('Player', schema);

export default Player;
