import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
    name: { type: String, required: true, index: true },
    format: { type: String, required: true },
    oversPerInnings: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['active', 'completed', 'inactive'], default: 'active' },
    createdAt: { type: Date, default: Date.now, immutable: true },
    teams: [{ type: Schema.Types.ObjectId, ref: 'Team' }],
    matches: [{ type: Schema.Types.ObjectId, ref: 'Match' }],
}, {
    versionKey: false,
});
const Tournament = mongoose.model('Tournament', schema);
export default Tournament;
//# sourceMappingURL=Tournament.js.map