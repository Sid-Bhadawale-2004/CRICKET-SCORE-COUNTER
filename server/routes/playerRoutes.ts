import express, { Request, Response } from 'express';
import Player from '../models/Player';
import Match from '../models/Match';
import { requireUser } from './middlewares/auth';
import { ALL_ROLES } from 'shared';

const router = express.Router();

router.get('/:id/stats', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const player = await Player.findById(id).lean();
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    const matches = await Match.find({
      $or: [
        { 'innings.batsmen.player': id },
        { 'innings.bowlers.player': id }
      ]
    }).lean();

    let totalMatches = 0;
    
    // Batting Stats
    let totalRuns = 0;
    let ballsFaced = 0;
    let fours = 0;
    let sixes = 0;
    let inningsBatted = 0;
    let notOuts = 0;
    let bestScore = 0;
    let bestScoreNotOut = false;
    let centuries = 0;
    let fifties = 0;

    // Bowling Stats
    let totalOvers = 0; // in balls
    let runsConceded = 0;
    let wickets = 0;
    let maidens = 0;
    let inningsBowled = 0;
    let bestBowlingWickets = 0;
    let bestBowlingRuns = 0;

    matches.forEach(match => {
      let playedInMatch = false;
      
      match.innings?.forEach(inning => {
        // Batting
        const batsman = inning.batsmen?.find(b => b.player.toString() === id);
        if (batsman) {
          playedInMatch = true;
          inningsBatted++;
          totalRuns += batsman.runs;
          ballsFaced += batsman.balls;
          fours += batsman.fours;
          sixes += batsman.sixes;
          
          if (!batsman.dismissal) {
            notOuts++;
          }

          if (batsman.runs > bestScore) {
            bestScore = batsman.runs;
            bestScoreNotOut = !batsman.dismissal;
          } else if (batsman.runs === bestScore && !batsman.dismissal) {
             // Prefer not out if scores are equal
             bestScoreNotOut = true;
          }

          if (batsman.runs >= 100) centuries++;
          else if (batsman.runs >= 50) fifties++;
        }

        // Bowling
        const bowler = inning.bowlers?.find(b => b.player.toString() === id);
        if (bowler) {
          playedInMatch = true;
          inningsBowled++;
          // Convert overs to balls (e.g. 3.2 -> 3*6 + 2 = 20 balls)
          // But usually overs is stored as float 3.2 in some systems or full overs. 
          // Looking at schema: overs is number. In Mongoose schema it just says Number.
          // Usually in this app context based on `ScoreCounter`, overs might be stored as completed overs or balls.
          // Let's assume overs is just number of overs (possibly float).
          // To be safe, let's just sum overs directly if they are floats like 3.4 (3 overs 4 balls) it's tricky to sum.
          // Ideally we sum balls if available. 
          // The schema has `balls` in BowlerSnapshot but it says "internal tracking".
          // Let's rely on `overs` for now, assuming standard decimal notation (3.5 means 3 overs 5 balls).
          // To sum correctly: convert to balls.
          const oversInt = Math.floor(bowler.overs);
          const balls = Math.round((bowler.overs - oversInt) * 10);
          const totalBallsInOver = oversInt * 6 + balls;
          
          totalOvers += totalBallsInOver;
          runsConceded += bowler.runs;
          wickets += bowler.wickets;
          maidens += bowler.maidens;

          // Best bowling: More wickets is better. If equal wickets, less runs is better.
          if (bowler.wickets > bestBowlingWickets) {
            bestBowlingWickets = bowler.wickets;
            bestBowlingRuns = bowler.runs;
          } else if (bowler.wickets === bestBowlingWickets) {
            if (bestBowlingRuns === 0 || bowler.runs < bestBowlingRuns) {
              bestBowlingRuns = bowler.runs;
            }
          }
        }
      });

      if (playedInMatch) totalMatches++;
    });

    const battingAverage = (inningsBatted - notOuts) > 0 
      ? (totalRuns / (inningsBatted - notOuts)) 
      : totalRuns; // If never out, avg is total runs? Or undefined. Usually total runs.
    
    const strikeRate = ballsFaced > 0 
      ? (totalRuns / ballsFaced) * 100 
      : 0;

    // Convert total bowling balls back to overs
    const finalOvers = Math.floor(totalOvers / 6) + (totalOvers % 6) / 10;
    
    const bowlingAverage = wickets > 0 ? runsConceded / wickets : 0;
    const economyRate = totalOvers > 0 ? (runsConceded / (totalOvers / 6)) : 0; // runs per over

    res.json({
      player,
      stats: {
        matches: totalMatches,
        batting: {
          innings: inningsBatted,
          runs: totalRuns,
          balls: ballsFaced,
          fours,
          sixes,
          average: battingAverage.toFixed(2),
          strikeRate: strikeRate.toFixed(2),
          bestScore: `${bestScore}${bestScoreNotOut ? '*' : ''}`,
          centuries,
          fifties,
          notOuts
        },
        bowling: {
          innings: inningsBowled,
          overs: finalOvers,
          runs: runsConceded,
          wickets,
          maidens,
          average: bowlingAverage.toFixed(2),
          economy: economyRate.toFixed(2),
          bestBowling: `${bestBowlingWickets}/${bestBowlingRuns}`
        }
      }
    });

  } catch (error) {
    console.error('Error fetching player stats:', error);
    res.status(500).json({ message: 'Error fetching player stats' });
  }
});

router.get('/', async (req: Request, res: Response) => {
  const { team } = req.query;
  const filter: any = team ? { team } : {};
  
  // Exclude specific player ID if requested
  filter._id = { $ne: '693eea005f72e613caeaf207' };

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

router.post('/', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { name, jerseyNumber, role, team } = req.body;
  const player = await Player.create({ name, jerseyNumber, role, team });
  // Link player to the team document for quick population
  await (await import('../models/Team')).default.updateOne(
    { _id: team },
    { $addToSet: { players: player._id } }
  );
  res.json({ success: true, player });
});

router.delete('/:id', requireUser(ALL_ROLES), async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await Player.findByIdAndDelete(id);
    // Also remove from teams
    await (await import('../models/Team')).default.updateMany(
      { players: id },
      { $pull: { players: id } }
    );
    res.json({ success: true, message: 'Player deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting player' });
  }
});

export default router;
