import mongoose, { Document, Types } from 'mongoose';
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
    winner?: Types.ObjectId;
    winMargin?: number;
    winType?: 'runs' | 'wickets' | 'tie';
}
declare const Match: mongoose.Model<IMatch, {}, {}, {}, mongoose.Document<unknown, {}, IMatch, {}, {}> & IMatch & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Match;
//# sourceMappingURL=Match.d.ts.map