import express from 'express';
import Player from '../models/Player';
import { requireUser } from './middlewares/auth';
import { ALL_ROLES } from 'shared';
const router = express.Router();
router.get('/', async (req, res) => {
    const { team } = req.query;
    const filter = team ? { team } : {};
    const players = await Player.find(filter).lean();
    res.json({
        players: players.map((p) => ({
            _id: p._id,
            name: p.name,
            jerseyNumber: p.jerseyNumber,
            role: p.role,
            team: p.team,
        })),
    });
});
router.post('/', requireUser(ALL_ROLES), async (req, res) => {
    const { name, jerseyNumber, role, team } = req.body;
    const player = await Player.create({ name, jerseyNumber, role, team });
    // Link player to the team document for quick population
    await (await import('../models/Team')).default.updateOne({ _id: team }, { $addToSet: { players: player._id } });
    res.json({ success: true, player });
});
router.delete('/:id', requireUser(ALL_ROLES), async (req, res) => {
    const { id } = req.params;
    await Player.findByIdAndDelete(id);
    res.json({ success: true, message: 'Player deleted successfully' });
});
export default router;
//# sourceMappingURL=playerRoutes.js.map