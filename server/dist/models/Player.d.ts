import mongoose, { Document, Types } from 'mongoose';
export type PlayerRole = 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper';
export interface IPlayer extends Document {
    name: string;
    jerseyNumber: number;
    role: PlayerRole;
    team: Types.ObjectId;
}
declare const Player: mongoose.Model<IPlayer, {}, {}, {}, mongoose.Document<unknown, {}, IPlayer, {}, {}> & IPlayer & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Player;
//# sourceMappingURL=Player.d.ts.map