import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
    name: { type: String, required: true, index: true },
    code: { type: String, required: true, uppercase: true, minlength: 1, maxlength: 5, index: true },
    tournament: { type: Schema.Types.ObjectId, ref: 'Tournament', required: true, index: true },
    players: [{ type: Schema.Types.ObjectId, ref: 'Player' }],
}, {
    versionKey: false,
});
schema.index({ tournament: 1, code: 1 }, { unique: true });
const Team = mongoose.model('Team', schema);
export default Team;
//# sourceMappingURL=Team.js.map