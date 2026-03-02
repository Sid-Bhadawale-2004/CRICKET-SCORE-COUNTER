import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
    name: { type: String, required: true, index: true },
    jerseyNumber: { type: Number, required: true, min: 0 },
    role: { type: String, enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'], required: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
}, {
    versionKey: false,
});
schema.index({ team: 1, jerseyNumber: 1 }, { unique: true });
const Player = mongoose.model('Player', schema);
export default Player;
//# sourceMappingURL=Player.js.map