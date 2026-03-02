import mongoose, { Document, Types } from 'mongoose';
export interface ITournament extends Document {
    name: string;
    format: string;
    oversPerInnings: number;
    status: 'active' | 'completed' | 'inactive';
    createdAt: Date;
    teams: Types.ObjectId[];
    matches: Types.ObjectId[];
}
declare const Tournament: mongoose.Model<ITournament, {}, {}, {}, mongoose.Document<unknown, {}, ITournament, {}, {}> & ITournament & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Tournament;
//# sourceMappingURL=Tournament.d.ts.map