import express, { Request, Response } from 'express';
import Team from '../models/Team';
import Player from '../models/Player';
import Match from '../models/Match';
import { requireUser } from './middlewares/auth';
import { ALL_ROLES } from 'shared';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
  const { tournament } = req.query;
  const filter = tournament ? { tournament } : {};
  const teams = await Team.find(filter).populate('players').lean();
  res.json({
    teams: teams.map((t) => ({
      _id: t._id,
      name: t.name,
      code: t.code,
      tournament: t.tournament,
      players: (t.players as unknown as Array<{ _id: unknown; name: string; jerseyNumber: number; role: string }>).map((p) => ({
        _id: p._id,
        name: p.name,
        jerseyNumber: p.jerseyNumber,
        role: p.role,
      })),
    })),
  });
});

router.post('/', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { name, code, tournament } = req.body;
  const team = await Team.create({ name, code, tournament });
  res.json({ success: true, team: { ...team.toObject(), players: [] } });
});

router.get('/:id', async (req: Request, res: Response) => {
  const team = await Team.findById(req.params.id).populate('players').lean();
  if (!team) return res.status(404).json({ message: 'Team not found' });
  res.json({
    team: {
      _id: team._id,
      name: team.name,
      code: team.code,
      tournament: team.tournament,
      players: (team.players as unknown as Array<{ _id: unknown; name: string; jerseyNumber: number; role: string }>).map((p) => ({
        _id: p._id,
        name: p.name,
        jerseyNumber: p.jerseyNumber,
        role: p.role,
      })),
    }
  });
});

router.post('/:id/players', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, jerseyNumber, role } = req.body;

  const team = await Team.findById(id);
  if (!team) return res.status(404).json({ message: 'Team not found' });

  const player = await Player.create({
    name,
    jerseyNumber,
    role,
    team: id,
  });

  await Team.findByIdAndUpdate(id, { $push: { players: player._id } });

  res.json({ success: true, player });
});

router.delete('/:id/players/:playerId', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { id, playerId } = req.params;

  const team = await Team.findById(id);
  if (!team) return res.status(404).json({ message: 'Team not found' });

  await Player.findByIdAndDelete(playerId);
  await Team.findByIdAndUpdate(id, { $pull: { players: playerId } });

  res.json({ success: true, message: 'Player deleted successfully' });
});

router.delete('/:id', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { id } = req.params;
  const team = await Team.findById(id);
  if (!team) return res.status(404).json({ message: 'Team not found' });
  await Player.deleteMany({ team: id });
  await Match.deleteMany({ $or: [{ teamA: id }, { teamB: id }] });
  await Team.findByIdAndDelete(id);
  res.json({ success: true, message: 'Team deleted successfully' });
});

export default router;
