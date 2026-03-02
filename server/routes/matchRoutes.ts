import express, { Request, Response } from 'express';
import Match from '../models/Match';
import Team from '../models/Team';
import Tournament from '../models/Tournament';
import { requireUser } from './middlewares/auth';
import { ALL_ROLES } from 'shared';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
  const { tournament, createdBy } = req.query as { tournament?: string; createdBy?: string };
  const filter: Record<string, unknown> = {};
  if (tournament) filter.tournament = tournament;
  if (createdBy) filter.createdBy = createdBy;
  const matches = await Match.find(filter).populate('teamA').populate('teamB').lean();
  res.json({
    matches: matches.map((m) => {
      const ta = m.teamA as unknown as { _id: unknown; name?: string; code?: string };
      const tb = m.teamB as unknown as { _id: unknown; name?: string; code?: string };
      return {
      _id: m._id,
      tournament: m.tournament,
      teamA: { _id: ta._id, name: ta.name || '', code: ta.code || '' },
      teamB: { _id: tb._id, name: tb.name || '', code: tb.code || '' },
      createdBy: m.createdBy as unknown as string | undefined,
      status: m.status,
      date: m.date,
      venue: m.venue,
      oversPerInnings: m.oversPerInnings,
      winner: m.winner as unknown as string | undefined,
      winMargin: m.winMargin,
      winType: m.winType,
      innings: (m.innings || []).map((inn) => ({
        inningsNumber: inn.inningsNumber,
        battingTeam: inn.battingTeam as unknown as string,
        bowlingTeam: inn.bowlingTeam as unknown as string,
        totalRuns: inn.totalRuns,
        wickets: inn.wickets,
        overs: inn.overs,
        balls: inn.balls,
      })),
    };
  }),
  });
});

router.post('/', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { tournament, teamA, teamB, date, venue, oversPerInnings } = req.body;
  const t = await Tournament.findById(tournament);
  if (!t) return res.status(400).json({ message: 'Invalid tournament' });
  const a = await Team.findById(teamA);
  const b = await Team.findById(teamB);
  if (!a || !b) return res.status(400).json({ message: 'Invalid teams' });
  const match = await Match.create({
    tournament,
    teamA,
    teamB,
    createdBy: (req as unknown as { user?: { _id?: string } }).user?._id,
    status: 'scheduled',
    date,
    venue,
    oversPerInnings,
    currentInnings: 1,
    innings: [],
    events: [],
  });
  res.json({ success: true, match });
});

router.get('/:id', async (req: Request, res: Response) => {
  const match = await Match.findById(req.params.id).populate('teamA').populate('teamB').lean();
  if (!match) return res.status(404).json({ message: 'Match not found' });
  const ta = match.teamA as unknown as { _id: unknown; name?: string; code?: string };
  const tb = match.teamB as unknown as { _id: unknown; name?: string; code?: string };
  res.json({
    match: {
      _id: match._id,
      tournament: match.tournament,
      teamA: { _id: ta._id, name: ta.name || '', code: ta.code || '' },
      teamB: { _id: tb._id, name: tb.name || '', code: tb.code || '' },
      status: match.status,
      date: match.date,
      venue: match.venue,
      oversPerInnings: match.oversPerInnings,
      currentInnings: match.currentInnings || 1,
      innings: match.innings || [],
      events: match.events || [],
      winner: match.winner as unknown as string | undefined,
      winMargin: match.winMargin,
      winType: match.winType,
    }
  });
});

router.post('/:id/start', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const match = await Match.findById(req.params.id);
  if (!match) return res.status(404).json({ message: 'Match not found' });
  if (match.status === 'scheduled') {
    match.status = 'live';
    if (match.innings.length === 0) {
      const TeamModel = (await import('../models/Team')).default;
      const PlayerModel = (await import('../models/Player')).default;
      const battingTeam = await TeamModel.findById(match.teamA).populate('players').lean();
      const bowlingTeam = await TeamModel.findById(match.teamB).populate('players').lean();
      const battingPlayers = (battingTeam?.players as unknown as Array<{ _id: unknown; name: string; jerseyNumber: number }> | undefined) || [];
      const bowlingPlayers = (bowlingTeam?.players as unknown as Array<{ _id: unknown; name: string; jerseyNumber: number }> | undefined) || [];
      const batsmen = battingPlayers.slice(0, 2).map((p, idx) => ({
        player: p._id as unknown as import('mongoose').Types.ObjectId,
        name: p.name,
        jerseyNumber: p.jerseyNumber,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        isStriker: idx === 0,
        dismissal: null,
      }));
      const bowlers = bowlingPlayers.slice(0, 1).map((p) => ({
        player: p._id as unknown as import('mongoose').Types.ObjectId,
        name: p.name,
        jerseyNumber: p.jerseyNumber,
        overs: 0,
        maidens: 0,
        runs: 0,
        wickets: 0,
        isCurrent: true,
      }));
      match.innings = [{
        inningsNumber: 1,
        battingTeam: match.teamA,
        bowlingTeam: match.teamB,
        totalRuns: 0,
        wickets: 0,
        overs: 0,
        balls: 0,
        batsmen,
        bowlers,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
      }];
    }
    await match.save();
  }
  res.json({ success: true, match: { _id: match._id, status: match.status } });
});

router.delete('/:id', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { id } = req.params;
  const match = await Match.findById(id);
  if (!match) return res.status(404).json({ message: 'Match not found' });
  await Match.findByIdAndDelete(id);
  res.json({ success: true, message: 'Match deleted successfully' });
});

export default router;
