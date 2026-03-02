import express from 'express';
import Match from '../models/Match';
import Ball from '../models/Ball';
import { requireUser } from './middlewares/auth';
import { ALL_ROLES } from 'shared';
const router = express.Router();
router.post('/update-ball', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId, runs = 0, extras, wicket = false, dismissalMode, dismissedBatsman, strikerId, bowlerId, overthrows = 0, overthrowOffBat = false } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    const innings = match.innings.find(i => i.inningsNumber === match.currentInnings);
    if (!innings) {
        return res.status(400).json({ message: 'Innings not initialized' });
    }
    const over = innings.overs;
    let ball = innings.balls;
    let extrasRuns = 0;
    const extrasType = extras;
    // find striker/non-striker snapshots
    const strikerIdx = innings.batsmen.findIndex(b => b.player?.toString() === strikerId);
    const nonStrikerIdx = innings.batsmen.findIndex(b => !b.isStriker && !b.dismissal);
    const currentBowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === bowlerId && b.isCurrent);
    if (extrasType === 'wide') {
        // Wide ball: does NOT consume a legal delivery
        // Entire input is counted as wides (including extra runs taken or boundary wides)
        extrasRuns = runs || 1;
        innings.totalRuns += extrasRuns;
        innings.extras.wides += extrasRuns;
        // Bowler conceded wides
        if (currentBowlerIdx >= 0) {
            innings.bowlers[currentBowlerIdx].runs += extrasRuns;
        }
        if (overthrows && overthrows > 0) {
            innings.totalRuns += overthrows;
            innings.extras.wides += overthrows;
            if (currentBowlerIdx >= 0) {
                innings.bowlers[currentBowlerIdx].runs += overthrows;
            }
        }
    }
    else if (extrasType === 'noBall') {
        // No-ball: DOES consume a legal delivery
        // Base +1 team extra, plus any runs off the bat credited to batsman
        // Increment balls/overs
        // ball += 1;
        if (ball >= 6) {
            innings.overs += 1;
            ball = 0;
        }
        innings.balls = ball;
        extrasRuns = 1;
        const runsOffBat = runs || 0;
        // Team total adds extras + off-bat runs
        innings.totalRuns += (extrasRuns + runsOffBat);
        innings.extras.noBalls += extrasRuns;
        // Credit striker for off-bat runs
        if (runsOffBat > 0 && strikerIdx >= 0) {
            const striker = innings.batsmen[strikerIdx];
            striker.runs += runsOffBat;
            striker.balls += 1;
            if (runsOffBat === 4)
                striker.fours += 1;
            if (runsOffBat === 6)
                striker.sixes += 1;
        }
        else if (strikerIdx >= 0) {
            // Even on a no-ball with 0 off-bat runs, the striker faced a delivery
            innings.batsmen[strikerIdx].balls += 1;
        }
        // Bowler conceded extras + off-bat runs; counts a ball
        if (currentBowlerIdx >= 0) {
            innings.bowlers[currentBowlerIdx].runs += (extrasRuns + runsOffBat);
            innings.bowlers[currentBowlerIdx].balls = (innings.bowlers[currentBowlerIdx].balls || 0) + 1;
            if ((innings.bowlers[currentBowlerIdx].balls || 0) % 6 === 0) {
                innings.bowlers[currentBowlerIdx].overs += 1;
                innings.bowlers[currentBowlerIdx].balls = 0;
            }
        }
        // Strike rotation on odd off-bat runs
        if ((runsOffBat % 2) === 1 && strikerIdx >= 0 && nonStrikerIdx >= 0) {
            innings.batsmen[strikerIdx].isStriker = false;
            innings.batsmen[nonStrikerIdx].isStriker = true;
        }
        if (overthrows && overthrows > 0) {
            innings.totalRuns += overthrows;
            if ((overthrowOffBat || runsOffBat > 0) && strikerIdx >= 0) {
                const striker = innings.batsmen[strikerIdx];
                striker.runs += overthrows;
                if (currentBowlerIdx >= 0) {
                    innings.bowlers[currentBowlerIdx].runs += overthrows;
                }
            }
            else {
                innings.extras.byes += overthrows;
            }
        }
    }
    else if (extrasType === 'bye' || extrasType === 'legBye') {
        // Byes/Leg-byes: DO consume a legal delivery
        const byeRuns = runs || 1;
        // Increment balls/overs
        ball += 1;
        if (ball >= 6) {
            innings.overs += 1;
            ball = 0;
        }
        innings.balls = ball;
        extrasRuns = byeRuns;
        innings.totalRuns += byeRuns;
        if (extrasType === 'bye')
            innings.extras.byes += byeRuns;
        if (extrasType === 'legBye')
            innings.extras.legByes += byeRuns;
        // Bowler does not concede byes/leg-byes, but the ball counts toward his over
        if (currentBowlerIdx >= 0) {
            innings.bowlers[currentBowlerIdx].balls = (innings.bowlers[currentBowlerIdx].balls || 0) + 1;
            if ((innings.bowlers[currentBowlerIdx].balls || 0) % 6 === 0) {
                innings.bowlers[currentBowlerIdx].overs += 1;
                innings.bowlers[currentBowlerIdx].balls = 0;
            }
        }
        // Strike rotation on odd bye runs
        if ((byeRuns % 2) === 1 && strikerIdx >= 0 && nonStrikerIdx >= 0) {
            innings.batsmen[strikerIdx].isStriker = false;
            innings.batsmen[nonStrikerIdx].isStriker = true;
        }
        if (overthrows && overthrows > 0) {
            innings.totalRuns += overthrows;
            if (extrasType === 'bye')
                innings.extras.byes += overthrows;
            if (extrasType === 'legBye')
                innings.extras.legByes += overthrows;
        }
    }
    else {
        // Normal ball consumes a legal delivery
        ball += 1;
        if (ball >= 6) {
            innings.overs += 1;
            ball = 0;
        }
        innings.balls = ball;
        const addRuns = runs || 0;
        innings.totalRuns += addRuns;
        if (!extrasType) {
            // runs off the bat: update striker stats
            if (strikerIdx >= 0) {
                const striker = innings.batsmen[strikerIdx];
                striker.runs += addRuns;
                striker.balls += 1;
                if (addRuns === 4)
                    striker.fours += 1;
                if (addRuns === 6)
                    striker.sixes += 1;
            }
            // bowler conceded runs off bat
            if (currentBowlerIdx >= 0) {
                innings.bowlers[currentBowlerIdx].runs += addRuns;
                innings.bowlers[currentBowlerIdx].balls = (innings.bowlers[currentBowlerIdx].balls || 0) + 1;
                if ((innings.bowlers[currentBowlerIdx].balls || 0) % 6 === 0) {
                    innings.bowlers[currentBowlerIdx].overs += 1;
                    innings.bowlers[currentBowlerIdx].balls = 0;
                }
            }
            // strike rotation on odd runs (only among active batsmen)
            if ((addRuns % 2) === 1 && strikerIdx >= 0 && nonStrikerIdx >= 0) {
                innings.batsmen[strikerIdx].isStriker = false;
                innings.batsmen[nonStrikerIdx].isStriker = true;
            }
            if (overthrows && overthrows > 0) {
                innings.totalRuns += overthrows;
                if (strikerIdx >= 0) {
                    const striker = innings.batsmen[strikerIdx];
                    striker.runs += overthrows;
                }
                if (currentBowlerIdx >= 0) {
                    innings.bowlers[currentBowlerIdx].runs += overthrows;
                }
            }
        }
    }
    // Enforce overs-per-innings limit and auto-switch innings when over completes at limit
    if (innings.overs >= match.oversPerInnings && innings.balls === 0) {
        if (match.currentInnings === 1) {
            match.currentInnings = 2;
            if (match.innings.length < 2) {
                match.innings.push({
                    inningsNumber: 2,
                    battingTeam: match.teamB,
                    bowlingTeam: match.teamA,
                    totalRuns: 0,
                    wickets: 0,
                    overs: 0,
                    balls: 0,
                    batsmen: [],
                    bowlers: [],
                    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
                });
            }
        }
        else if (match.currentInnings === 2) {
            match.status = 'completed';
        }
    }
    // Auto-win detection for innings 2
    if (match.currentInnings === 2) {
        const innings1 = match.innings.find(i => i.inningsNumber === 1);
        const innings2 = match.innings.find(i => i.inningsNumber === 2);
        if (innings1 && innings2) {
            const target = innings1.totalRuns + 1;
            // Team B chased successfully: declare win by wickets remaining
            if (innings2.totalRuns >= target) {
                match.status = 'completed';
                match.winner = match.teamB;
                match.winMargin = Math.max(0, 10 - innings2.wickets);
                match.winType = 'wickets';
            }
            // Team B failed to chase due to all out or overs exhausted: declare win by runs
            else if (innings2.wickets >= 10 || (innings2.overs >= match.oversPerInnings && innings2.balls === 0)) {
                match.status = 'completed';
                match.winner = match.teamA;
                match.winMargin = Math.max(0, innings1.totalRuns - innings2.totalRuns);
                match.winType = 'runs';
            }
        }
    }
    if (wicket) {
        innings.wickets += 1;
        const normalized = (dismissalMode || '').toLowerCase().replace(/\s+/g, '');
        const isRunout = normalized === 'runout';
        // choose dismissed batsman: provided id takes precedence, else striker
        const dismissedIdx = dismissedBatsman
            ? innings.batsmen.findIndex(b => b.player?.toString() === dismissedBatsman)
            : strikerIdx;
        if (dismissedIdx >= 0) {
            innings.batsmen[dismissedIdx].dismissal = dismissalMode || 'Wicket';
        }
        // runout is team wicket, not credited to bowler
        if (!isRunout && currentBowlerIdx >= 0) {
            innings.bowlers[currentBowlerIdx].wickets += 1;
        }
    }
    match.events.push({
        inningsNumber: match.currentInnings,
        over,
        ball,
        runs: runs || 0,
        isWicket: !!wicket,
        extrasType,
        extrasRuns,
        overthrows: overthrows || 0,
        overthrowOffBat,
        striker: strikerId ? new (await import('mongoose')).Types.ObjectId(strikerId) : undefined,
        nonStriker: (() => {
            const ns = innings.batsmen.find(b => !b.isStriker);
            return ns ? ns.player : undefined;
        })(),
        bowler: bowlerId ? new (await import('mongoose')).Types.ObjectId(bowlerId) : undefined,
        dismissal: wicket ? ((dismissalMode && (dismissalMode.toLowerCase().replace(/\s+/g, ''))) || null) : null,
        dismissed: dismissedBatsman ? new (await import('mongoose')).Types.ObjectId(dismissedBatsman) : undefined,
        createdAt: new Date(),
    });
    // Check if this ball already exists (prevent duplicates from retries)
    const existingBall = await Ball.findOne({
        match: match._id,
        inningsNumber: match.currentInnings,
        over,
        ball,
    });
    if (!existingBall) {
        await Ball.create({
            match: match._id,
            inningsNumber: match.currentInnings,
            over,
            ball,
            runs: runs || 0,
            isWicket: !!wicket,
            extrasType,
            extrasRuns,
            overthrows: overthrows || 0,
            overthrowOffBat,
            dismissal: wicket ? dismissalMode || null : null,
        });
    }
    await match.save();
    const replyInnings = match.innings.find(i => i.inningsNumber === match.currentInnings) || innings;
    const displayOver = replyInnings.balls > 0 ? replyInnings.overs : Math.max(0, replyInnings.overs - 1);
    const currentOverEvents = match.events
        .filter(e => e.inningsNumber === match.currentInnings && e.over === displayOver)
        .sort((a, b) => (a.ball - b.ball));
    return res.json({
        success: true,
        matchState: {
            totalRuns: replyInnings.totalRuns,
            wickets: replyInnings.wickets,
            overs: replyInnings.overs,
            balls: replyInnings.balls,
            extras: {
                wides: replyInnings.extras.wides,
                noBalls: replyInnings.extras.noBalls,
                byes: replyInnings.extras.byes,
                legByes: replyInnings.extras.legByes,
            },
            batsmen: replyInnings.batsmen,
            bowlers: replyInnings.bowlers,
        },
        currentInnings: match.currentInnings,
        status: match.status,
        currentOverEvents,
    });
});
router.post('/undo-ball', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    const lastEvent = match.events.pop();
    if (lastEvent) {
        const innings = match.innings.find(i => i.inningsNumber === lastEvent.inningsNumber);
        if (innings) {
            innings.totalRuns = Math.max(0, innings.totalRuns - lastEvent.runs - (lastEvent.extrasRuns || 0) - (lastEvent.overthrows || 0));
            if (lastEvent.isWicket)
                innings.wickets = Math.max(0, innings.wickets - 1);
            // Revert ball/over for all legal deliveries (normal, noBall, bye, legBye). Wides do not consume a ball.
            if (!lastEvent.extrasType || lastEvent.extrasType === 'noBall' || lastEvent.extrasType === 'bye' || lastEvent.extrasType === 'legBye') {
                if (innings.balls > 0) {
                    innings.balls -= 1;
                    if (innings.balls < 0)
                        innings.balls = 5;
                    if (innings.balls === 5 && innings.overs > 0)
                        innings.overs -= 1;
                }
            }
            if (!lastEvent.extrasType) {
                // revert striker/bowler stats if possible
                const strikerIdx = innings.batsmen.findIndex(b => b.player?.toString() === lastEvent.striker?.toString());
                const currentBowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === lastEvent.bowler?.toString());
                if (!lastEvent.extrasType) {
                    if (strikerIdx >= 0) {
                        const striker = innings.batsmen[strikerIdx];
                        striker.runs = Math.max(0, striker.runs - (lastEvent.runs || 0));
                        striker.balls = Math.max(0, striker.balls - 1);
                        if (lastEvent.runs === 4)
                            striker.fours = Math.max(0, striker.fours - 1);
                        if (lastEvent.runs === 6)
                            striker.sixes = Math.max(0, striker.sixes - 1);
                        if (lastEvent.overthrows && (lastEvent.overthrows || 0) > 0) {
                            striker.runs = Math.max(0, striker.runs - (lastEvent.overthrows || 0));
                        }
                    }
                    if (currentBowlerIdx >= 0) {
                        const bowler = innings.bowlers[currentBowlerIdx];
                        bowler.runs = Math.max(0, bowler.runs - (lastEvent.runs || 0));
                        bowler.balls = Math.max(0, (bowler.balls || 0) - 1);
                        if ((bowler.balls || 0) < 0)
                            bowler.balls = 0;
                        if (lastEvent.overthrows && (lastEvent.overthrows || 0) > 0) {
                            bowler.runs = Math.max(0, bowler.runs - (lastEvent.overthrows || 0));
                        }
                    }
                }
                // revert wicket attribution and dismissal mark
                if (lastEvent.isWicket) {
                    const wasRunout = (lastEvent.dismissal || '') === 'runout';
                    const bowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === lastEvent.bowler?.toString());
                    if (!wasRunout && bowlerIdx >= 0) {
                        innings.bowlers[bowlerIdx].wickets = Math.max(0, innings.bowlers[bowlerIdx].wickets - 1);
                    }
                    const dismissedIdx = innings.batsmen.findIndex(b => b.player?.toString() === lastEvent.dismissed?.toString());
                    if (dismissedIdx >= 0) {
                        innings.batsmen[dismissedIdx].dismissal = null;
                    }
                    else if (strikerIdx >= 0) {
                        innings.batsmen[strikerIdx].dismissal = null;
                    }
                }
            }
            else {
                if (lastEvent.extrasType === 'wide')
                    innings.extras.wides = Math.max(0, innings.extras.wides - (lastEvent.extrasRuns || 1));
                if (lastEvent.extrasType === 'noBall')
                    innings.extras.noBalls = Math.max(0, innings.extras.noBalls - (lastEvent.extrasRuns || 1));
                if (lastEvent.extrasType === 'bye')
                    innings.extras.byes = Math.max(0, innings.extras.byes - (lastEvent.extrasRuns || 1));
                if (lastEvent.extrasType === 'legBye')
                    innings.extras.legByes = Math.max(0, innings.extras.legByes - (lastEvent.extrasRuns || 1));
                const currentBowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === lastEvent.bowler?.toString());
                if (currentBowlerIdx >= 0 && (lastEvent.extrasType === 'wide' || lastEvent.extrasType === 'noBall')) {
                    innings.bowlers[currentBowlerIdx].runs = Math.max(0, innings.bowlers[currentBowlerIdx].runs - (lastEvent.extrasRuns || 0));
                }
                if ((lastEvent.overthrows || 0) > 0) {
                    if (lastEvent.extrasType === 'wide') {
                        innings.extras.wides = Math.max(0, innings.extras.wides - (lastEvent.overthrows || 0));
                        const bowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === lastEvent.bowler?.toString());
                        if (bowlerIdx >= 0) {
                            innings.bowlers[bowlerIdx].runs = Math.max(0, innings.bowlers[bowlerIdx].runs - (lastEvent.overthrows || 0));
                        }
                    }
                    else if (lastEvent.extrasType === 'noBall') {
                        if (lastEvent.overthrowOffBat) {
                            const strikerIdx = innings.batsmen.findIndex(b => b.player?.toString() === lastEvent.striker?.toString());
                            if (strikerIdx >= 0) {
                                innings.batsmen[strikerIdx].runs = Math.max(0, innings.batsmen[strikerIdx].runs - (lastEvent.overthrows || 0));
                            }
                            const bowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === lastEvent.bowler?.toString());
                            if (bowlerIdx >= 0) {
                                innings.bowlers[bowlerIdx].runs = Math.max(0, innings.bowlers[bowlerIdx].runs - (lastEvent.overthrows || 0));
                            }
                        }
                        else {
                            innings.extras.byes = Math.max(0, innings.extras.byes - (lastEvent.overthrows || 0));
                        }
                    }
                    else if (lastEvent.extrasType === 'bye') {
                        innings.extras.byes = Math.max(0, innings.extras.byes - (lastEvent.overthrows || 0));
                    }
                    else if (lastEvent.extrasType === 'legBye') {
                        innings.extras.legByes = Math.max(0, innings.extras.legByes - (lastEvent.overthrows || 0));
                    }
                }
                // Revert bowler balls for legal extras deliveries (noBall, bye, legBye)
                if (currentBowlerIdx >= 0 && (lastEvent.extrasType === 'noBall' || lastEvent.extrasType === 'bye' || lastEvent.extrasType === 'legBye')) {
                    const bowler = innings.bowlers[currentBowlerIdx];
                    bowler.balls = Math.max(0, (bowler.balls || 0) - 1);
                    if ((bowler.balls || 0) < 0)
                        bowler.balls = 0;
                    // If overs was incremented due to balls reaching 6 previously, adjust back if needed
                    // Simple safeguard: if balls is 0 and overs > 0, do nothing here; full reconstruction would require event scan.
                }
                // Revert striker balls increment for no-ball deliveries
                if (lastEvent.extrasType === 'noBall') {
                    const strikerIdx = innings.batsmen.findIndex(b => b.player?.toString() === lastEvent.striker?.toString());
                    if (strikerIdx >= 0) {
                        innings.batsmen[strikerIdx].balls = Math.max(0, innings.batsmen[strikerIdx].balls - 1);
                    }
                }
            }
        }
        await Ball.deleteOne({ match: match._id, inningsNumber: lastEvent.inningsNumber, over: lastEvent.over, ball: lastEvent.ball });
        await match.save();
        return res.json({
            success: true,
            matchState: {
                totalRuns: innings?.totalRuns || 0,
                wickets: innings?.wickets || 0,
                overs: innings?.overs || 0,
                balls: innings?.balls || 0,
                extras: innings?.extras || { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
                batsmen: innings?.batsmen || [],
                bowlers: innings?.bowlers || [],
            }
        });
    }
    return res.json({
        success: true,
        matchState: {
            totalRuns: match.innings[match.currentInnings - 1]?.totalRuns || 0,
            wickets: match.innings[match.currentInnings - 1]?.wickets || 0,
            overs: match.innings[match.currentInnings - 1]?.overs || 0,
            balls: match.innings[match.currentInnings - 1]?.balls || 0,
            extras: match.innings[match.currentInnings - 1]?.extras || { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
            batsmen: match.innings[match.currentInnings - 1]?.batsmen || [],
            bowlers: match.innings[match.currentInnings - 1]?.bowlers || [],
        },
        currentOverEvents: match.events
            .filter(e => e.inningsNumber === match.currentInnings && e.over === ((match.innings[match.currentInnings - 1]?.balls || 0) > 0
            ? (match.innings[match.currentInnings - 1]?.overs || 0)
            : Math.max(0, (match.innings[match.currentInnings - 1]?.overs || 0) - 1)))
            .sort((a, b) => (a.ball - b.ball)),
    });
});
router.post('/end-innings', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    if (match.currentInnings === 1) {
        match.currentInnings = 2;
        if (match.innings.length < 2) {
            match.innings.push({
                inningsNumber: 2,
                battingTeam: match.teamB,
                bowlingTeam: match.teamA,
                totalRuns: 0,
                wickets: 0,
                overs: 0,
                balls: 0,
                batsmen: [],
                bowlers: [],
                extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
            });
        }
        await match.save();
    }
    res.json({ success: true, match: { currentInnings: match.currentInnings, status: match.status } });
});
router.post('/end-match', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId } = req.body;
    const match = await Match.findById(matchId).populate('teamA').populate('teamB').populate('winner');
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    match.status = 'completed';
    // Calculate winner if not already set by auto-detection
    if (!match.winner) {
        const aRuns = match.innings.find(i => i.inningsNumber === 1)?.totalRuns || 0;
        const bRuns = match.innings.find(i => i.inningsNumber === 2)?.totalRuns || 0;
        if (aRuns > bRuns) {
            match.winner = match.teamA._id;
            match.winMargin = aRuns - bRuns;
            match.winType = 'runs';
        }
        else if (bRuns > aRuns) {
            match.winner = match.teamB._id;
            const innings2 = match.innings.find(i => i.inningsNumber === 2);
            const wicketsDown = innings2?.wickets ?? 0;
            match.winMargin = Math.max(0, 10 - wicketsDown);
            match.winType = 'wickets';
        }
        else {
            match.winType = 'tie';
            match.winMargin = 0;
        }
    }
    await match.save();
    const ta = match.teamA;
    const tb = match.teamB;
    let winnerName = 'Tie';
    if (match.winner) {
        winnerName = match.winner.toString() === match.teamA._id.toString() ? (ta.name || '') : (tb.name || '');
    }
    res.json({
        success: true,
        match: {
            status: match.status,
            winner: winnerName,
            winMargin: match.winMargin,
            winType: match.winType
        }
    });
});
router.post('/set-openers', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId, strikerId, nonStrikerId, bowlerId } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    const innings = match.innings.find(i => i.inningsNumber === match.currentInnings);
    if (!innings)
        return res.status(400).json({ message: 'Innings not initialized' });
    const PlayerModel = (await import('../models/Player')).default;
    const striker = await PlayerModel.findById(strikerId).lean();
    const nonStriker = await PlayerModel.findById(nonStrikerId).lean();
    const bowler = await PlayerModel.findById(bowlerId).lean();
    if (!striker || !nonStriker || !bowler)
        return res.status(400).json({ message: 'Invalid players' });
    innings.batsmen = [
        { player: striker._id, name: striker.name, jerseyNumber: striker.jerseyNumber, runs: 0, balls: 0, fours: 0, sixes: 0, isStriker: true, dismissal: null },
        { player: nonStriker._id, name: nonStriker.name, jerseyNumber: nonStriker.jerseyNumber, runs: 0, balls: 0, fours: 0, sixes: 0, isStriker: false, dismissal: null },
    ];
    innings.bowlers = [
        { player: bowler._id, name: bowler.name, jerseyNumber: bowler.jerseyNumber, overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0, isCurrent: true },
    ];
    await match.save();
    res.json({ success: true, innings });
});
router.post('/new-batsman', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId, outPlayerId, newPlayerId } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    const innings = match.innings.find(i => i.inningsNumber === match.currentInnings);
    if (!innings)
        return res.status(400).json({ message: 'Innings not initialized' });
    const idx = innings.batsmen.findIndex(b => b.player?.toString() === outPlayerId);
    if (idx < 0)
        return res.status(400).json({ message: 'Batsman not in innings' });
    const PlayerModel = (await import('../models/Player')).default;
    const newBat = await PlayerModel.findById(newPlayerId).lean();
    if (!newBat)
        return res.status(400).json({ message: 'Invalid new batsman' });
    const wasStriker = innings.batsmen[idx].isStriker;
    innings.batsmen[idx] = {
        player: newBat._id, name: newBat.name, jerseyNumber: newBat.jerseyNumber, runs: 0, balls: 0, fours: 0, sixes: 0, isStriker: wasStriker, dismissal: null,
    };
    await match.save();
    res.json({ success: true, batsmen: innings.batsmen });
});
router.post('/change-bowler', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId, newBowlerId } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    const innings = match.innings.find(i => i.inningsNumber === match.currentInnings);
    if (!innings)
        return res.status(400).json({ message: 'Innings not initialized' });
    const PlayerModel = (await import('../models/Player')).default;
    const newBowler = await PlayerModel.findById(newBowlerId).lean();
    if (!newBowler)
        return res.status(400).json({ message: 'Invalid bowler' });
    const currentIdx = innings.bowlers.findIndex(b => b.isCurrent);
    if (currentIdx >= 0)
        innings.bowlers[currentIdx].isCurrent = false;
    const existingIdx = innings.bowlers.findIndex(b => b.player?.toString() === newBowlerId);
    if (existingIdx >= 0) {
        innings.bowlers[existingIdx].isCurrent = true;
    }
    else {
        innings.bowlers.push({
            player: newBowler._id, name: newBowler.name, jerseyNumber: newBowler.jerseyNumber, overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0, isCurrent: true,
        });
    }
    await match.save();
    res.json({ success: true, bowlers: innings.bowlers });
});
router.post('/add-overthrow', requireUser(ALL_ROLES), async (req, res) => {
    const { matchId, overthrows = 0, overthrowOffBat = false } = req.body;
    const match = await Match.findById(matchId);
    if (!match)
        return res.status(404).json({ message: 'Match not found' });
    const innings = match.innings.find(i => i.inningsNumber === match.currentInnings);
    if (!innings)
        return res.status(400).json({ message: 'Innings not initialized' });
    if (!overthrows || overthrows < 1)
        return res.status(400).json({ message: 'Invalid overthrow runs' });
    let lastIdx = match.events.length - 1;
    while (lastIdx >= 0 && match.events[lastIdx].inningsNumber !== match.currentInnings)
        lastIdx--;
    if (lastIdx < 0)
        return res.status(400).json({ message: 'No deliveries yet to add overthrows' });
    const lastEvent = match.events[lastIdx];
    const strikerIdx = innings.batsmen.findIndex(b => b.player?.toString() === lastEvent.striker?.toString());
    const bowlerIdx = innings.bowlers.findIndex(b => b.player?.toString() === lastEvent.bowler?.toString());
    innings.totalRuns += overthrows;
    if (lastEvent.extrasType === 'wide') {
        innings.extras.wides += overthrows;
        if (bowlerIdx >= 0)
            innings.bowlers[bowlerIdx].runs += overthrows;
    }
    else if (lastEvent.extrasType === 'noBall') {
        const offBat = overthrowOffBat || (lastEvent.runs || 0) > 0;
        if (offBat && strikerIdx >= 0) {
            innings.batsmen[strikerIdx].runs += overthrows;
            if (bowlerIdx >= 0)
                innings.bowlers[bowlerIdx].runs += overthrows;
        }
        else {
            innings.extras.byes += overthrows;
        }
    }
    else if (lastEvent.extrasType === 'bye') {
        innings.extras.byes += overthrows;
    }
    else if (lastEvent.extrasType === 'legBye') {
        innings.extras.legByes += overthrows;
    }
    else {
        if (strikerIdx >= 0)
            innings.batsmen[strikerIdx].runs += overthrows;
        if (bowlerIdx >= 0)
            innings.bowlers[bowlerIdx].runs += overthrows;
    }
    lastEvent.overthrows = (lastEvent.overthrows || 0) + overthrows;
    lastEvent.overthrowOffBat = overthrowOffBat || lastEvent.overthrowOffBat || false;
    const ballDoc = await Ball.findOne({ match: match._id, inningsNumber: lastEvent.inningsNumber, over: lastEvent.over, ball: lastEvent.ball });
    if (ballDoc) {
        ballDoc.overthrows = (ballDoc.overthrows || 0) + overthrows;
        ballDoc.save();
    }
    await match.save();
    const replyInnings = match.innings.find(i => i.inningsNumber === match.currentInnings) || innings;
    const displayOver = replyInnings.balls > 0 ? replyInnings.overs : Math.max(0, replyInnings.overs - 1);
    const currentOverEvents = match.events
        .filter(e => e.inningsNumber === match.currentInnings && e.over === displayOver)
        .sort((a, b) => (a.ball - b.ball));
    return res.json({
        success: true,
        matchState: {
            totalRuns: replyInnings.totalRuns,
            wickets: replyInnings.wickets,
            overs: replyInnings.overs,
            balls: replyInnings.balls,
            extras: {
                wides: replyInnings.extras.wides,
                noBalls: replyInnings.extras.noBalls,
                byes: replyInnings.extras.byes,
                legByes: replyInnings.extras.legByes,
            },
            batsmen: replyInnings.batsmen,
            bowlers: replyInnings.bowlers,
        },
        currentInnings: match.currentInnings,
        status: match.status,
        currentOverEvents,
    });
});
export default router;
//# sourceMappingURL=scoreRoutes.js.map