import mongoose, { Document, Types } from 'mongoose';
export interface ITeam extends Document {
    name: string;
    code: string;
    tournament: Types.ObjectId;
    players: Types.ObjectId[];
}
declare const Team: mongoose.Model<ITeam, {}, {}, {}, mongoose.Document<unknown, {}, ITeam, {}, {}> & ITeam & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Team;
//# sourceMappingURL=Team.d.ts.map