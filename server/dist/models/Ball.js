import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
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
const Ball = mongoose.model('Ball', schema);
export default Ball;
//# sourceMappingURL=Ball.js.map