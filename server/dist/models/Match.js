import mongoose, { Schema } from 'mongoose';
const BatsmanSchema = new Schema({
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
const BowlerSchema = new Schema({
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
const ExtrasSchema = new Schema({
    wides: { type: Number, default: 0 },
    noBalls: { type: Number, default: 0 },
    byes: { type: Number, default: 0 },
    legByes: { type: Number, default: 0 },
}, { _id: false });
const InningsSchema = new Schema({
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
const BallEventSchema = new Schema({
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
const schema = new Schema({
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
const Match = mongoose.model('Match', schema);
export default Match;
//# sourceMappingURL=Match.js.map