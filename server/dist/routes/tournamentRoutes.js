import express from 'express';
import Tournament from '../models/Tournament';
import Team from '../models/Team';
import Match from '../models/Match';
import { requireUser } from './middlewares/auth';
import { ALL_ROLES } from 'shared';
const router = express.Router();
router.get('/', async (req, res) => {
    const tournaments = await Tournament.find().lean();
    const result = await Promise.all(tournaments.map(async (t) => {
        const teamsCount = await Team.countDocuments({ tournament: t._id });
        const matchesCount = await Match.countDocuments({ tournament: t._id });
        return {
            _id: t._id,
            name: t.name,
            format: t.format,
            oversPerInnings: t.oversPerInnings,
            status: t.status,
            createdAt: t.createdAt,
            teamsCount,
            matchesCount,
        };
    }));
    res.json({ tournaments: result });
});
router.post('/', requireUser(ALL_ROLES), async (req, res) => {
    const { name, format, oversPerInnings } = req.body;
    const tournament = await Tournament.create({ name, format, oversPerInnings });
    res.json({ success: true, tournament });
});
router.get('/:id', async (req, res) => {
    const t = await Tournament.findById(req.params.id).lean();
    if (!t)
        return res.status(404).json({ message: 'Tournament not found' });
    const teams = await Team.find({ tournament: t._id }).lean();
    const matches = await Match.find({ tournament: t._id }).populate('teamA').populate('teamB').lean();
    res.json({
        tournament: {
            _id: t._id,
            name: t.name,
            format: t.format,
            oversPerInnings: t.oversPerInnings,
            status: t.status,
            createdAt: t.createdAt,
            teams: teams.map((team) => ({
                _id: team._id,
                name: team.name,
                code: team.code,
                playersCount: team.players?.length || 0,
            })),
            matches: matches.map((m) => {
                const ta = m.teamA;
                const tb = m.teamB;
                return {
                    _id: m._id,
                    teamA: { _id: ta._id, name: ta.name || '', code: ta.code || '' },
                    teamB: { _id: tb._id, name: tb.name || '', code: tb.code || '' },
                    status: m.status,
                    date: m.date,
                };
            }),
        }
    });
});
router.delete('/:id', requireUser(ALL_ROLES), async (req, res) => {
    const { id } = req.params;
    const t = await Tournament.findById(id);
    if (!t)
        return res.status(404).json({ message: 'Tournament not found' });
    await Team.deleteMany({ tournament: id });
    await Match.deleteMany({ tournament: id });
    await Tournament.findByIdAndDelete(id);
    res.json({ success: true, message: 'Tournament deleted successfully' });
});
export default router;
//# sourceMappingURL=tournamentRoutes.js.map