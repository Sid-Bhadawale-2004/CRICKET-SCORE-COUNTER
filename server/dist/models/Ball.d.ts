import mongoose, { Document, Types } from 'mongoose';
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
declare const Ball: mongoose.Model<IBall, {}, {}, {}, mongoose.Document<unknown, {}, IBall, {}, {}> & IBall & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Ball;
//# sourceMappingURL=Ball.d.ts.map