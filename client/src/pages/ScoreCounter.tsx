import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { MatchHeader } from '@/components/MatchHeader';
import { ScoreButtons } from '@/components/ScoreButtons';
import { BattingCard } from '@/components/BattingCard';
import { BowlingCard } from '@/components/BowlingCard';
import { WicketModal } from '@/components/WicketModal';
import { ScoreboardTable } from '@/components/ScoreboardTable';
import { getMatchById, startMatch } from '@/api/matches';
import { updateBall, undoBall, endInnings, endMatch, setOpeners, newBatsman, changeBowler, addOverthrow } from '@/api/scores';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, RotateCcw, Activity } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface Batsman {
  player: string;
  name: string;
  jerseyNumber: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isStriker: boolean;
  dismissal?: string | null;
}

interface Bowler {
  player: string;
  name: string;
  jerseyNumber: number;
  overs: number;
  balls?: number;
  maidens: number;
  runs: number;
  wickets: number;
  isCurrent: boolean;
}

interface Innings {
  inningsNumber: number;
  battingTeam: { _id: string; name: string; code: string };
  bowlingTeam: { _id: string; name: string; code: string };
  totalRuns: number;
  wickets: number;
  overs: number;
  balls: number;
  batsmen: Batsman[];
  bowlers: Bowler[];
  extras: {
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
  };
}

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  currentInnings: number;
  oversPerInnings: number;
  innings: Innings[];
  events?: BallEvent[];
}

interface BallEvent {
  inningsNumber: number;
  over: number;
  ball: number;
  runs: number;
  isWicket: boolean;
  extrasType?: 'wide' | 'noBall' | 'bye' | 'legBye';
  extrasRuns?: number;
  overthrows?: number;
  overthrowOffBat?: boolean;
  dismissal?: string | null;
}
export function ScoreCounter() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showOpenersModal, setShowOpenersModal] = useState(false);
  const [showNewBatsmanModal, setShowNewBatsmanModal] = useState(false);
  const [showBowlerModal, setShowBowlerModal] = useState(false);
  const [showExtrasModal, setShowExtrasModal] = useState(false);
  const [selectedExtrasType, setSelectedExtrasType] = useState<'wide' | 'noBall' | 'bye' | 'legBye' | ''>('');
  const [extrasRuns, setExtrasRuns] = useState<number>(1);
  const [battingPlayers, setBattingPlayers] = useState<Array<{ _id: string; name: string; jerseyNumber: number }>>([]);
  const [bowlingPlayers, setBowlingPlayers] = useState<Array<{ _id: string; name: string; jerseyNumber: number }>>([]);
  const [selectedStriker, setSelectedStriker] = useState<string>('');
  const [selectedNonStriker, setSelectedNonStriker] = useState<string>('');
  const [selectedBowler, setSelectedBowler] = useState<string>('');
  const [incomingBatsman, setIncomingBatsman] = useState<string>('');
  const [currentOverEvents, setCurrentOverEvents] = useState<BallEvent[]>([]);
  const [showInnings2OpenersModal, setShowInnings2OpenersModal] = useState(false);
  const [showTeamSelectModal, setShowTeamSelectModal] = useState(false);
  const [battingTeamId, setBattingTeamId] = useState<string | null>(null);
  const [bowlingTeamId, setBowlingTeamId] = useState<string | null>(null);
  const [showOverthrowModal, setShowOverthrowModal] = useState(false);
  const [selectedOverthrows, setSelectedOverthrows] = useState<number>(0);
  const [overthrowOffBat, setOverthrowOffBat] = useState<boolean>(true);

  // Helper to format overs as X.Y (e.g., 3.3)
  const formatOvers = (overs: number, balls: number): string => {
    return `${overs}.${balls}`;
  };

  // Get players who haven't batted yet
  const getUnbattedPlayers = () => {
    if (!battingPlayers || !match) return battingPlayers;
    const curr = match.innings[match.currentInnings - 1];
    if (!curr) return battingPlayers;
    const battedPlayerIds = curr.batsmen.map(b => b.player);
    const dismissedIds = curr.batsmen.filter(b => !!b.dismissal).map(b => b.player);
    return battingPlayers.filter(p => !battedPlayerIds.includes(p._id) && !dismissedIds.includes(p._id));
  };

  // Get players who are currently batting (not dismissed yet)
  const getActiveBattingPlayers = () => {
    if (!battingPlayers || !match) return battingPlayers;
    const curr = match.innings[match.currentInnings - 1];
    if (!curr) return battingPlayers;
    const dismissedIds = curr.batsmen.filter(b => !!b.dismissal).map(b => b.player);
    return battingPlayers.filter(p => !dismissedIds.includes(p._id));
  };

  // Calculate runs required and balls remaining for innings 2
  const getRunsRequired = () => {
    if (!match || match.currentInnings !== 2) return null;
    const innings1 = match.innings.find(i => i.inningsNumber === 1);
    const innings2 = match.innings.find(i => i.inningsNumber === 2);
    if (!innings1 || !innings2) return null;
    
    const target = innings1.totalRuns + 1;
    const runsNeeded = Math.max(0, target - innings2.totalRuns);
    const ballsPerInnings = match.oversPerInnings * 6;
    const ballsRemaining = ballsPerInnings - (innings2.overs * 6 + innings2.balls);
    
    return { runsNeeded, ballsRemaining, target: innings1.totalRuns };
  };


  // Handle team selection for first innings
  const handleTeamSelect = async (team: 'A' | 'B') => {
    if (!match) return;
    try {
      const batTeamId = team === 'A' ? match.teamA._id : match.teamB._id;
      const bowlTeamId = team === 'A' ? match.teamB._id : match.teamA._id;
      const { getTeamById } = await import('@/api/teams');
      if (batTeamId) {
        const batTeamResp = await getTeamById(batTeamId);
        setBattingPlayers(batTeamResp.team.players);
      }
      if (bowlTeamId) {
        const bowlTeamResp = await getTeamById(bowlTeamId);
        setBowlingPlayers(bowlTeamResp.team.players);
      }
      setBattingTeamId(batTeamId);
      setBowlingTeamId(bowlTeamId);
      setMatch((prev) =>
        prev
          ? {
              ...prev,
              innings: prev.innings.map((inn, idx) =>
                idx === prev.currentInnings - 1
                  ? {
                      ...inn,
                      battingTeam: batTeamId === prev.teamA._id ? prev.teamA : prev.teamB,
                      bowlingTeam: bowlTeamId === prev.teamA._id ? prev.teamA : prev.teamB,
                    }
                  : inn
              ),
            }
          : null
      );
      setShowTeamSelectModal(false);
      setShowOpenersModal(true);
    } catch (e) {
      console.error('Failed to load team players:', e);
      toast({
        title: 'Error',
        description: 'Failed to load team players',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    const loadMatch = async () => {
      if (!id) return;
      try {
        setLoading(true);
        console.log('Loading match:', id);
        const response = await getMatchById(id);
        setMatch(response.match);
        try {
          const curr = response.match.innings[response.match.currentInnings - 1] as Innings | undefined;
          const displayOver = curr && (curr.balls > 0 ? curr.overs : Math.max(0, curr.overs - 1));
          const events = ((response.match.events || []) as BallEvent[])
            .filter((e) => e.inningsNumber === response.match.currentInnings && e.over === displayOver)
            .sort((a, b) => a.ball - b.ball);
          setCurrentOverEvents(events);
          if (curr) {
            setBattingTeamId(curr.battingTeam?._id || null);
            setBowlingTeamId(curr.bowlingTeam?._id || null);
          } else {
            setBattingTeamId(null);
            setBowlingTeamId(null);
          }
        } catch (e) {
          console.error('Failed to compute current over events', e);
        }

        // Start match if not already started, then reload to get innings state
        if (response.match.status === 'scheduled') {
          await startMatch(id);
          const refreshed = await getMatchById(id);
          setMatch(refreshed.match);
          try {
            const curr = refreshed.match.innings[refreshed.match.currentInnings - 1] as Innings | undefined;
            const displayOver = curr && (curr.balls > 0 ? curr.overs : Math.max(0, curr.overs - 1));
            const events = ((refreshed.match.events || []) as BallEvent[])
              .filter((e) => e.inningsNumber === refreshed.match.currentInnings && e.over === displayOver)
              .sort((a, b) => a.ball - b.ball);
            setCurrentOverEvents(events);
            if (curr) {
              setBattingTeamId(curr.battingTeam?._id || null);
              setBowlingTeamId(curr.bowlingTeam?._id || null);
            }
          } catch (e) {
            console.error('Failed to compute current over events', e);
          }
          // Show team selection modal first
          setShowTeamSelectModal(true);
        }
      } catch (error) {
        console.error('Error loading match:', error);
        toast({
          title: 'Error',
          description: 'Failed to load match',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadMatch();
  }, [id, toast]);

  useEffect(() => {
    const loadTeamRosters = async () => {
      try {
        const { getTeamById } = await import('@/api/teams');
        if (battingTeamId) {
          const batTeamResp = await getTeamById(battingTeamId);
          setBattingPlayers(batTeamResp.team.players || []);
        }
        if (bowlingTeamId) {
          const bowlTeamResp = await getTeamById(bowlingTeamId);
          setBowlingPlayers(bowlTeamResp.team.players || []);
        }
      } catch (e) {
        console.error('Failed to load team rosters', e);
      }
    };
    loadTeamRosters();
  }, [battingTeamId, bowlingTeamId]);

  // Sync batting/bowling teams when innings changes
  useEffect(() => {
    if (match) {
      const curr = match.innings[match.currentInnings - 1];
      if (curr) {
        // Resolve Batting Team
        const batTeamRaw = curr.battingTeam;
        let newBatTeamId = (typeof batTeamRaw === 'string') ? batTeamRaw : batTeamRaw?._id;

        if (!newBatTeamId) {
            if (match.currentInnings === 1) newBatTeamId = match.teamA._id;
            else if (match.currentInnings === 2) {
                 const inn1Bat = match.innings[0]?.battingTeam;
                 const inn1BatId = (typeof inn1Bat === 'string') ? inn1Bat : inn1Bat?._id || match.teamA._id;
                 newBatTeamId = inn1BatId === match.teamA._id ? match.teamB._id : match.teamA._id;
            }
        }

        // Resolve Bowling Team
        const bowlTeamRaw = curr.bowlingTeam;
        let newBowlTeamId = (typeof bowlTeamRaw === 'string') ? bowlTeamRaw : bowlTeamRaw?._id;

        if (!newBowlTeamId && newBatTeamId) {
             newBowlTeamId = newBatTeamId === match.teamA._id ? match.teamB._id : match.teamA._id;
        }

        if (newBatTeamId && newBatTeamId !== battingTeamId) {
            setBattingTeamId(newBatTeamId);
        }
        if (newBowlTeamId && newBowlTeamId !== bowlingTeamId) {
            setBowlingTeamId(newBowlTeamId);
        }
      }
    }
  }, [match?.currentInnings, match?.innings, match?.teamA._id, match?.teamB._id]);

  const handleScore = async (runs: number, extras?: string, overthrows?: number, overthrowOffBat?: boolean) => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Updating score:', { runs, extras, overthrows, overthrowOffBat, matchId: match._id });
      
      const currentInnings = match.innings[match.currentInnings - 1];
      const striker = currentInnings?.batsmen.find(b => b.isStriker);
      const bowler = currentInnings?.bowlers.find(b => b.isCurrent);
      const prevBall = currentInnings?.balls ?? 0;
      
      console.log('Payload being sent to /api/scores/update-ball:', {
        matchId: match._id,
        runs,
        extras,
        strikerId: striker?.player,
        bowlerId: bowler?.player,
        overthrows,
        overthrowOffBat,
      });
      
      const response = await updateBall({
        matchId: match._id,
        runs,
        extras,
        strikerId: striker?.player,
        bowlerId: bowler?.player,
        overthrows,
        overthrowOffBat,
      });

      if (response.success) {
        // Use backend state to prevent desync
        const prevCurrentInnings = match.currentInnings;
        const newStatus = response.status;
        
        setMatch((prev) =>
          prev
            ? {
                ...prev,
                currentInnings: response.currentInnings ?? prev.currentInnings,
                status: newStatus ?? prev.status,
                innings: prev.innings.map((inn, idx) =>
                  idx === prev.currentInnings - 1
                    ? {
                        ...inn,
                        totalRuns: response.matchState.totalRuns,
                        wickets: response.matchState.wickets,
                        overs: response.matchState.overs,
                        balls: response.matchState.balls,
                        extras: response.matchState.extras,
                        batsmen: response.matchState.batsmen,
                        bowlers: response.matchState.bowlers,
                      }
                    : inn
                ),
              }
            : null
        );
        setCurrentOverEvents(response.currentOverEvents || []);

        // If we just moved to innings 2, prompt for openers
        if (prevCurrentInnings === 1 && response.currentInnings === 2 && response.matchState.batsmen?.length === 0) {
          try {
            const innings1 = match.innings[0];
            const innings1BattingTeamId = innings1?.battingTeam?._id || match.teamA._id;
            const batTeamId = innings1BattingTeamId === match.teamA._id ? match.teamB._id : match.teamA._id;
            const bowlTeamId = innings1BattingTeamId;
            const { getTeamById } = await import('@/api/teams');
            if (batTeamId) {
              const batTeamResp = await getTeamById(batTeamId);
              setBattingPlayers(batTeamResp.team.players);
            }
            if (bowlTeamId) {
              const bowlTeamResp = await getTeamById(bowlTeamId);
              setBowlingPlayers(bowlTeamResp.team.players);
            }
            setBattingTeamId(batTeamId);
            setBowlingTeamId(bowlTeamId);
            setSelectedStriker('');
            setSelectedNonStriker('');
            setSelectedBowler('');
            setShowBowlerModal(false);
            setShowInnings2OpenersModal(true);
          } catch (e) {
            console.error('Failed to load team players for innings 2 openers', e);
          }
        }

        // Check if match has auto-completed
        if (newStatus === 'completed') {
          toast({
            title: 'Match Ended',
            description: 'Match has been automatically completed',
          });
          setTimeout(() => {
            navigate('/admin/matches');
          }, 2000);
          return;
        }

        toast({
          title: 'Score Updated',
          description: `${runs} runs added${extras ? ` (${extras})` : ''}`,
        });

        // Prompt next bowler at end of over (only within same innings and consuming deliveries)
        const consumesBall = !extras;
        const inningsUnchanged = (response.currentInnings ?? prevCurrentInnings) === prevCurrentInnings;
        if (consumesBall && prevBall === 5 && response.matchState.balls === 0 && inningsUnchanged && newStatus !== 'completed') {
          try {
            // Determine bowling team ID from the current innings data
            const currentInningsIndex = (response.currentInnings || match.currentInnings) - 1;
            const currentInningsData = response.matchState.innings?.[currentInningsIndex] || match.innings[currentInningsIndex];
            
            // Logic to determine bowling team:
            // 1. Check if bowlingTeam is explicitly set in innings data
            // 2. If not, infer from batting team (if batting is A, bowling is B)
            let bowlTeamIdResolved = currentInningsData?.bowlingTeam?._id;
            
            if (!bowlTeamIdResolved && currentInningsData?.battingTeam?._id) {
               bowlTeamIdResolved = currentInningsData.battingTeam._id === match.teamA._id ? match.teamB._id : match.teamA._id;
            }

            // Fallback to state if still not resolved
            if (!bowlTeamIdResolved) {
               bowlTeamIdResolved = bowlingTeamId;
            }

            const { getTeamById } = await import('@/api/teams');
            if (bowlTeamIdResolved) {
              const bowlTeamResp = await getTeamById(bowlTeamIdResolved);
              // Filter out players who might be in the batting team (sanity check)
              const battingTeamIdResolved = currentInningsData?.battingTeam?._id || (bowlTeamIdResolved === match.teamA._id ? match.teamB._id : match.teamA._id);
              
              // We just set the bowling players, filtering is done in the modal render
              setBowlingPlayers(bowlTeamResp.team.players);
              setBowlingTeamId(bowlTeamIdResolved); // Ensure state is synced
            }
            setSelectedBowler('');
            setShowBowlerModal(true);
          } catch (e) {
            console.error('Failed to load bowlers after over completion', e);
          }
        }
      }
    } catch (error) {
      const err = error as { message?: string; response?: { status?: number; data?: unknown } };
      console.error('Error updating score:', err);
      if (err?.response) {
        console.error('Response status:', err.response.status, 'data:', err.response.data as unknown as string);
      }
      toast({
        title: 'Error',
        description: err?.message || 'Failed to update score',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleExtrasClick = (type: 'wide' | 'noBall' | 'bye' | 'legBye') => {
    setSelectedExtrasType(type);
    setExtrasRuns(1);
    setShowExtrasModal(true);
  };

  const handleExtrasSubmit = async () => {
    if (!match || !selectedExtrasType) return;
    console.log('Submitting extras:', { type: selectedExtrasType, extrasRuns, matchId: match._id });
    try {
      await handleScore(extrasRuns, selectedExtrasType);
      setShowExtrasModal(false);
    } catch (e) {
      console.error('Failed to submit extras:', e);
      // Keep modal open so the user can retry or inspect errors
    }
  };

  const handleWicket = async (dismissedBatsman: string, dismissalMode: string, preOutRuns: number = 0) => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Recording wicket:', { dismissedBatsman, dismissalMode, preOutRuns });
      
      const currentInnings = match.innings[match.currentInnings - 1];
      const striker = currentInnings?.batsmen.find(b => b.isStriker);
      const bowler = currentInnings?.bowlers.find(b => b.isCurrent);
      const response = await updateBall({
        matchId: match._id,
        runs: preOutRuns || 0,
        wicket: true,
        dismissalMode,
        dismissedBatsman,
        strikerId: striker?.player,
        bowlerId: bowler?.player,
      });

      if (response.success) {
        const newWickets = response.matchState.wickets;
        const newStatus = response.status;
        
        setMatch((prev) =>
          prev
            ? {
                ...prev,
                status: newStatus,
                innings: prev.innings.map((inn, idx) =>
                  idx === prev.currentInnings - 1
                    ? {
                        ...inn,
                        totalRuns: response.matchState.totalRuns,
                        wickets: response.matchState.wickets,
                        overs: response.matchState.overs,
                        balls: response.matchState.balls,
                        extras: response.matchState.extras,
                        batsmen: response.matchState.batsmen,
                        bowlers: response.matchState.bowlers,
                      }
                    : inn
                ),
              }
            : null
        );

        // Check for all out (10 wickets)
        if (newWickets >= 10) {
          toast({
            title: 'All Out!',
            description: 'Team has lost all 10 wickets',
          });
          // Auto-end match if all out in innings 2
          if (match.currentInnings === 2) {
            setTimeout(async () => {
              try {
                await endMatch(match._id);
                toast({
                  title: 'Match Ended',
                  description: 'Match has been completed automatically',
                });
                setTimeout(() => {
                  navigate('/admin/matches');
                }, 2000);
              } catch (e) {
                console.error('Failed to auto-end match after all out:', e);
              }
            }, 1500);
          } else if (match.currentInnings === 1) {
            // Auto-end innings 1 if all out
            setTimeout(async () => {
              try {
                await endInnings(match._id);
                setMatch(prev => prev ? { ...prev, currentInnings: 2 } : null);
                toast({
                  title: 'Innings Ended',
                  description: 'Innings 1 has ended automatically due to all out',
                });
              } catch (e) {
                console.error('Failed to auto-end innings after all out:', e);
              }
            }, 1500);
          }
          setShowWicketModal(false);
          return;
        } else if (newStatus === 'completed') {
          // Match auto-ended due to runs achieved or overs exhausted
          toast({
            title: 'Match Ended',
            description: 'Match has been completed',
          });
          setTimeout(() => {
            navigate('/admin/matches');
          }, 2000);
          setShowWicketModal(false);
          return;
        }

        toast({
          title: 'Wicket!',
          description: `${dismissalMode}`,
        });
        // prompt for incoming batsman
          try {
            const batTeamId =
              battingTeamId ||
              currentInnings?.battingTeam?._id ||
              (currentInnings?.bowlingTeam?._id
                ? (currentInnings.bowlingTeam._id === match.teamA._id ? match.teamB._id : match.teamA._id)
                : (match.currentInnings === 2
                    ? ((match.innings[0]?.battingTeam?._id === match.teamA._id) ? match.teamB._id : match.teamA._id)
                    : (bowlingTeamId
                        ? (bowlingTeamId === match.teamA._id ? match.teamB._id : match.teamA._id)
                        : (battingTeamId || match.teamA._id))));
            const { getTeamById } = await import('@/api/teams');
            if (batTeamId) {
              const batTeamResp = await getTeamById(batTeamId);
              setBattingPlayers(batTeamResp.team.players);
            }
            setIncomingBatsman('');
            setShowNewBatsmanModal(true);
          } catch (e) {
            console.error('Failed to load players for incoming batsman', e);
          }
        }
        setShowWicketModal(false);
      } catch (error) {
        console.error('Error recording wicket:', error);
        toast({
          title: 'Error',
          description: 'Failed to record wicket',
          variant: 'destructive',
        });
      } finally {
        setIsUpdating(false);
      }
    };

  const handleUndo = async () => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Undoing last ball');
      
      const response = await undoBall(match._id);

      if (response.success) {
        const currentInnings = match.innings[match.currentInnings - 1];
        if (currentInnings) {
          const updatedInnings = {
            ...currentInnings,
            totalRuns: response.matchState.totalRuns,
            wickets: response.matchState.wickets,
            overs: response.matchState.overs,
            balls: response.matchState.balls,
            extras: response.matchState.extras,
            batsmen: response.matchState.batsmen,
            bowlers: response.matchState.bowlers,
          };
          
          setMatch((prev) =>
            prev
              ? {
                ...prev,
                innings: prev.innings.map((inn, idx) =>
                  idx === match.currentInnings - 1 ? updatedInnings : inn
                ),
              }
              : null
          );
          setCurrentOverEvents(response.currentOverEvents || []);

          toast({
            title: 'Ball Undone',
            description: 'Last ball has been removed',
          });
        }
      }
    } catch (error) {
      console.error('Error undoing ball:', error);
      toast({
        title: 'Error',
        description: 'Failed to undo ball',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEndInnings = async () => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Ending innings');
      
      const response = await endInnings(match._id);

      if (response.success) {
        setMatch((prev) =>
          prev
            ? {
                ...prev,
                currentInnings: response.match.currentInnings,
                status: response.match.status,
              }
            : null
        );

        try {
          const innings1 = match.innings.find(i => i.inningsNumber === 1);
          const innings1BattingTeamId = battingTeamId || innings1?.battingTeam?._id || match.teamA._id;
          const batTeamId = innings1BattingTeamId === match.teamA._id ? match.teamB._id : match.teamA._id;
          const bowlTeamId = innings1BattingTeamId;
          const { getTeamById } = await import('@/api/teams');
          let batTeamResp = batTeamId ? await getTeamById(batTeamId) : { team: { players: [] } };
          let bowlTeamResp = bowlTeamId ? await getTeamById(bowlTeamId) : { team: { players: [] } };
          if (batTeamId === bowlTeamId || (Array.isArray(batTeamResp.team.players) && Array.isArray(bowlTeamResp.team.players) && batTeamResp.team.players.length === bowlTeamResp.team.players.length && batTeamResp.team.players.every((p: { _id: string }, i: number) => bowlTeamResp.team.players[i]?._id === p._id))) {
            const altBat = bowlTeamId === match.teamA._id ? match.teamB._id : match.teamA._id;
            const altBowl = batTeamId;
            batTeamResp = await getTeamById(altBat);
            bowlTeamResp = await getTeamById(altBowl);
          }
          setBattingPlayers(batTeamResp.team.players);
          setBowlingPlayers(bowlTeamResp.team.players);
          setBattingTeamId(batTeamId);
          setBowlingTeamId(bowlTeamId);
          setSelectedStriker('');
          setSelectedNonStriker('');
          setSelectedBowler('');
          setShowInnings2OpenersModal(true);
        } catch (e) {
          console.error('Failed to initialize innings 2 players', e);
        }

        toast({
          title: 'Innings Ended',
          description: `Innings ${match.currentInnings} has ended`,
        });
      }
    } catch (error) {
      console.error('Error ending innings:', error);
      toast({
        title: 'Error',
        description: 'Failed to end innings',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEndMatch = async () => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Ending match');
      
      const response = await endMatch(match._id);

      if (response.success) {
        setMatch((prev) =>
          prev
            ? {
                ...prev,
                status: response.match.status,
              }
            : null
        );

        const winnerMsg =
          response.match.winType === 'runs' && typeof response.match.winMargin === 'number'
            ? `${response.match.winner} won by ${response.match.winMargin} run${response.match.winMargin !== 1 ? 's' : ''}`
            : response.match.winType === 'wickets' && typeof response.match.winMargin === 'number'
            ? `${response.match.winner} won by ${response.match.winMargin} wicket${response.match.winMargin !== 1 ? 's' : ''}`
            : response.match.winType === 'tie'
            ? 'Match is a Tie'
            : 'Match Ended'

        toast({
          title: 'Match Ended',
          description: winnerMsg,
        });
        
        // Show match summary for 3 seconds before redirecting
        setTimeout(() => {
          navigate('/admin/matches');
        }, 3000);

      }
    } catch (error) {
      console.error('Error ending match:', error);
      toast({
        title: 'Error',
        description: 'Failed to end match',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:to-slate-800">
        <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
          <AdminSidebar />
        </aside>
        <AdminHeader title="Loading Match" />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mb-6"></div>
            <p className="text-slate-600 dark:text-slate-400 text-xl font-medium">Loading match data...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:to-slate-800">
        <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
          <AdminSidebar />
        </aside>
        <AdminHeader title="Match Not Found" />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
          <div className="text-center py-16">
            <p className="text-slate-600 dark:text-slate-400 text-xl font-medium">Match not found</p>
          </div>
        </main>
      </div>
    );
  }

  const currentInnings = match.innings[match.currentInnings - 1];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Score Counter" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/matches')}
              className="hover:bg-emerald-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gradient-danger mb-2">
                Live Score Counter
              </h1>
              <p className="text-slate-700 dark:text-slate-300 text-xl font-semibold">
                {match.teamA.code} vs {match.teamB.code}
              </p>
            </div>
            <Badge className="bg-red-500 animate-pulse text-lg px-6 py-3 font-bold shadow-lg">
              <Activity className="w-5 h-5 mr-2 inline" />
              LIVE
            </Badge>
          </div>

          {/* Match Header */}
          {currentInnings && (
            <div className="mb-8">
              <MatchHeader
                teamA={match.teamA}
                teamB={match.teamB}
                currentInnings={match.currentInnings}
                totalInnings={2}
                overs={currentInnings.overs}
                balls={currentInnings.balls}
                totalRuns={currentInnings.totalRuns}
                wickets={currentInnings.wickets}
                oversPerInnings={match.oversPerInnings}
              />
              {/* Runs Required for Innings 2 */}
              {match.currentInnings === 2 && getRunsRequired() && (
                <div className="mt-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg p-4 text-white shadow-lg">
                  <div className="flex justify-around items-center">
                    <div className="text-center">
                      <p className="text-sm font-semibold opacity-90">Target</p>
                      <p className="text-3xl font-bold">{getRunsRequired()!.target}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold opacity-90">Runs Required</p>
                      <p className="text-3xl font-bold">{getRunsRequired()!.runsNeeded}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold opacity-90">Balls Remaining</p>
                      <p className="text-3xl font-bold">{getRunsRequired()!.ballsRemaining}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Score Buttons */}
            <div className="lg:col-span-1">
              <Card className="glass-card sticky top-24">
                <CardHeader className="border-b border-slate-200 dark:border-slate-700">
                  <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                    Score Entry
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ScoreButtons
                    onScore={handleScore}
                    onExtras={handleExtrasClick}
                    onWicket={() => setShowWicketModal(true)}
                    onOverthrow={() => {
                      setSelectedOverthrows(0);
                      setOverthrowOffBat(true);
                      setShowOverthrowModal(true);
                    }}
                    disabled={isUpdating}
                  />
                  <div className="mt-6 space-y-3">
                    <Button
                      onClick={handleUndo}
                      disabled={isUpdating}
                      variant="outline"
                      className="w-full text-base font-semibold py-6 border-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                    >
                      <RotateCcw className="w-5 h-5 mr-2" />
                      Undo Last Ball
                    </Button>
                    <Button
                      onClick={handleEndInnings}
                      disabled={isUpdating}
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-base font-bold py-6 shadow-lg hover:shadow-xl transition-all"
                    >
                      End Innings
                    </Button>
                    {match.currentInnings === 2 && (
                      <Button
                        onClick={handleEndMatch}
                        disabled={isUpdating}
                        className="w-full btn-gradient-success text-base py-6"
                      >
                        End Match
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

          {/* Batting & Bowling Info */}
          <div className="lg:col-span-2 space-y-6">
            {currentInnings && (
              <>
                <BattingCard batsmen={currentInnings.batsmen} />
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-lg font-semibold">Current Over</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Over {formatOvers(currentInnings.balls > 0 ? currentInnings.overs : Math.max(0, currentInnings.overs - 1), currentInnings.balls)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentOverEvents.map((ev) => {
                        const extraVal = ev.extrasType === 'noBall' ? (ev.runs || 1) : (ev.extrasRuns ?? ev.runs ?? 1);
                        const label = ev.extrasType
                          ? `${ev.extrasType === 'wide' ? 'Wd' : ev.extrasType === 'noBall' ? 'Nb' : ev.extrasType === 'bye' ? 'B' : 'Lb'}+${extraVal}`
                          : ev.isWicket
                            ? ((ev.dismissal || '') === 'runout' ? `runout+${ev.runs}runs` : 'W')
                            : `${ev.runs}`;
                        const cls = ev.isWicket
                          ? 'bg-red-600 text-white'
                          : ev.extrasType
                            ? 'bg-amber-500 text-white'
                            : 'bg-emerald-500 text-white';
                        return (
                          <span key={`${ev.over}-${ev.ball}`} className={`px-3 py-1 rounded-full text-sm font-semibold ${cls}`}>
                            {label}
                          </span>
                        );
                      })}
                      {currentOverEvents.length === 0 && (
                        <span className="text-sm text-slate-600 dark:text-slate-400">No deliveries yet in this over</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
                <div className="flex items-center justify-between">
                  <BowlingCard bowlers={currentInnings.bowlers} />
                  <Button
                    onClick={() => {
                      const load = async () => {
                        try {
                          const bowlTeamId =
                            bowlingTeamId ||
                            currentInnings?.bowlingTeam?._id ||
                            (battingTeamId === match.teamA._id ? match.teamB._id : match.teamA._id);
                          const { getTeamById } = await import('@/api/teams');
                          const bowlTeamResp = await getTeamById(bowlTeamId);
                          setBowlingPlayers(bowlTeamResp.team.players);
                          setSelectedBowler('');
                          setShowBowlerModal(true);
                        } catch (e) {
                          console.error('Failed to load bowlers', e);
                        }
                      };
                      load();
                    }}
                    className="ml-4"
                    variant="outline"
                  >
                    Change Bowler
                  </Button>
                </div>
              </>
            )}
          </div>
          </div>

          {/* Team Stats Section */}
          {match && (
            <div className="mb-8">
              <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                <CardHeader>
                  <CardTitle className="text-2xl">Team Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Innings 1 Stats */}
                    <div>
                      <h3 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">
                        {match.innings[0]?.battingTeam?.name || match.teamA.name} - Innings 1
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-4 text-center">
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Runs</p>
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            {match.innings[0]?.totalRuns ?? 0}
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 rounded-lg p-4 text-center">
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Wickets</p>
                          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                            {match.innings[0]?.wickets ?? 0}
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg p-4 text-center">
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Overs</p>
                          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                            {match.innings[0]?.overs}.{match.innings[0]?.balls}
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 rounded-lg p-4 text-center">
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Run Rate</p>
                          <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                            {match.innings[0] ? (
                              (match.innings[0].totalRuns / ((match.innings[0].overs * 6 + match.innings[0].balls) / 6) || 0).toFixed(2)
                            ) : (
                              '0.00'
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Innings 2 Stats (if available) */}
                    {match.innings[1] && (
                      <div>
                        <h3 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">
                          {match.innings[1]?.battingTeam?.name || match.teamB.name} - Innings 2
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-4 text-center">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Runs</p>
                            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                              {match.innings[1]?.totalRuns ?? 0}
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 rounded-lg p-4 text-center">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Wickets</p>
                            <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                              {match.innings[1]?.wickets ?? 0}
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg p-4 text-center">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Overs</p>
                            <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                              {match.innings[1]?.overs}.{match.innings[1]?.balls}
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 rounded-lg p-4 text-center">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Run Rate</p>
                            <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                              {match.innings[1] ? (
                                (match.innings[1].totalRuns / ((match.innings[1].overs * 6 + match.innings[1].balls) / 6) || 0).toFixed(2)
                              ) : (
                                '0.00'
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Player Stats Section */}
          {match && (
            <div className="mb-8 space-y-6">
              {/* Innings 1 Player Stats */}
              {match.innings[0] && (
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-2xl">
                      {match.innings[0]?.battingTeam?.name || match.teamA.name} - Player Statistics (Innings 1)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Batting Stats */}
                      <div>
                        <h4 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">
                          Batting Performance
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-800">
                                <th className="px-4 py-2 text-left font-semibold">Player</th>
                                <th className="px-4 py-2 text-center font-semibold">Status</th>
                                <th className="px-4 py-2 text-center font-semibold">Runs</th>
                                <th className="px-4 py-2 text-center font-semibold">Balls</th>
                                <th className="px-4 py-2 text-center font-semibold">4s</th>
                                <th className="px-4 py-2 text-center font-semibold">6s</th>
                                <th className="px-4 py-2 text-center font-semibold">SR</th>
                              </tr>
                            </thead>
                            <tbody>
                              {match.innings[0]?.batsmen?.map((batsman) => {
                                const strikeRate = batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(2) : '0.00';
                                const status = batsman.dismissal ? `Out (${batsman.dismissal})` : 'Not Out';
                                const statusColor = batsman.dismissal ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400';
                                return (
                                  <tr key={batsman.player} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                                    <td className="px-4 py-3 font-medium">#{batsman.jerseyNumber} - {batsman.name}</td>
                                    <td className={`px-4 py-3 text-center font-semibold ${statusColor}`}>{status}</td>
                                    <td className="px-4 py-3 text-center font-bold text-blue-600 dark:text-blue-400">{batsman.runs}</td>
                                    <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-400">{batsman.balls}</td>
                                    <td className="px-4 py-3 text-center text-emerald-600 dark:text-emerald-400 font-semibold">{batsman.fours}</td>
                                    <td className="px-4 py-3 text-center text-purple-600 dark:text-purple-400 font-semibold">{batsman.sixes}</td>
                                    <td className="px-4 py-3 text-center font-bold text-amber-600 dark:text-amber-400">{strikeRate}</td>
                                  </tr>
                                );
                              })}
                              {(!match.innings[0]?.batsmen || match.innings[0]?.batsmen?.length === 0) && (
                                <tr>
                                  <td colSpan={7} className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">
                                    No batting stats available
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Bowling Stats */}
                      <div>
                        <h4 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">
                          Bowling Performance ({match.innings[0]?.bowlingTeam?.name || match.teamB.name})
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-800">
                                <th className="px-4 py-2 text-left font-semibold">Bowler</th>
                                <th className="px-4 py-2 text-center font-semibold">Overs</th>
                                <th className="px-4 py-2 text-center font-semibold">Maidens</th>
                                <th className="px-4 py-2 text-center font-semibold">Runs</th>
                                <th className="px-4 py-2 text-center font-semibold">Wickets</th>
                                <th className="px-4 py-2 text-center font-semibold">Economy</th>
                                <th className="px-4 py-2 text-center font-semibold">Extras</th>
                              </tr>
                            </thead>
                            <tbody>
                              {match.innings[0]?.bowlers?.map((bowler) => {
                                const totalOvers = bowler.overs + (bowler.balls ? bowler.balls / 6 : 0);
                                const economy = totalOvers > 0 ? (bowler.runs / totalOvers).toFixed(2) : '0.00';
                                return (
                                  <tr key={bowler.player} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                                    <td className="px-4 py-3 font-medium">#{bowler.jerseyNumber} - {bowler.name}</td>
                                    <td className="px-4 py-3 text-center font-bold text-blue-600 dark:text-blue-400">{bowler.overs}.{bowler.balls || 0}</td>
                                    <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-400">{bowler.maidens}</td>
                                    <td className="px-4 py-3 text-center text-amber-600 dark:text-amber-400 font-semibold">{bowler.runs}</td>
                                    <td className="px-4 py-3 text-center text-red-600 dark:text-red-400 font-bold">{bowler.wickets}</td>
                                    <td className="px-4 py-3 text-center font-bold text-emerald-600 dark:text-emerald-400">{economy}</td>
                                    <td className="px-4 py-3 text-center text-purple-600 dark:text-purple-400 font-semibold">
                                      {match.innings[0]?.extras?.wides ?? 0}W {match.innings[0]?.extras?.noBalls ?? 0}NB
                                    </td>
                                  </tr>
                                );
                              })}
                              {(!match.innings[0]?.bowlers || match.innings[0]?.bowlers?.length === 0) && (
                                <tr>
                                  <td colSpan={7} className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">
                                    No bowling stats available
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Innings 2 Player Stats */}
              {match.innings[1] && (
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-2xl">
                      {match.innings[1]?.battingTeam?.name || match.teamB.name} - Player Statistics (Innings 2)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Batting Stats */}
                      <div>
                        <h4 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">
                          Batting Performance
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-800">
                                <th className="px-4 py-2 text-left font-semibold">Player</th>
                                <th className="px-4 py-2 text-center font-semibold">Status</th>
                                <th className="px-4 py-2 text-center font-semibold">Runs</th>
                                <th className="px-4 py-2 text-center font-semibold">Balls</th>
                                <th className="px-4 py-2 text-center font-semibold">4s</th>
                                <th className="px-4 py-2 text-center font-semibold">6s</th>
                                <th className="px-4 py-2 text-center font-semibold">SR</th>
                              </tr>
                            </thead>
                            <tbody>
                              {match.innings[1]?.batsmen?.map((batsman) => {
                                const strikeRate = batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(2) : '0.00';
                                const status = batsman.dismissal ? `Out (${batsman.dismissal})` : 'Not Out';
                                const statusColor = batsman.dismissal ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400';
                                return (
                                  <tr key={batsman.player} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                                    <td className="px-4 py-3 font-medium">#{batsman.jerseyNumber} - {batsman.name}</td>
                                    <td className={`px-4 py-3 text-center font-semibold ${statusColor}`}>{status}</td>
                                    <td className="px-4 py-3 text-center font-bold text-blue-600 dark:text-blue-400">{batsman.runs}</td>
                                    <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-400">{batsman.balls}</td>
                                    <td className="px-4 py-3 text-center text-emerald-600 dark:text-emerald-400 font-semibold">{batsman.fours}</td>
                                    <td className="px-4 py-3 text-center text-purple-600 dark:text-purple-400 font-semibold">{batsman.sixes}</td>
                                    <td className="px-4 py-3 text-center font-bold text-amber-600 dark:text-amber-400">{strikeRate}</td>
                                  </tr>
                                );
                              })}
                              {(!match.innings[1]?.batsmen || match.innings[1]?.batsmen?.length === 0) && (
                                <tr>
                                  <td colSpan={7} className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">
                                    No batting stats available
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Bowling Stats */}
                      <div>
                        <h4 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">
                          Bowling Performance ({match.innings[1]?.bowlingTeam?.name || match.teamA.name})
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-800">
                                <th className="px-4 py-2 text-left font-semibold">Bowler</th>
                                <th className="px-4 py-2 text-center font-semibold">Overs</th>
                                <th className="px-4 py-2 text-center font-semibold">Maidens</th>
                                <th className="px-4 py-2 text-center font-semibold">Runs</th>
                                <th className="px-4 py-2 text-center font-semibold">Wickets</th>
                                <th className="px-4 py-2 text-center font-semibold">Economy</th>
                                <th className="px-4 py-2 text-center font-semibold">Extras</th>
                              </tr>
                            </thead>
                            <tbody>
                              {match.innings[1]?.bowlers?.map((bowler) => {
                                const totalOvers = bowler.overs + (bowler.balls ? bowler.balls / 6 : 0);
                                const economy = totalOvers > 0 ? (bowler.runs / totalOvers).toFixed(2) : '0.00';
                                return (
                                  <tr key={bowler.player} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                                    <td className="px-4 py-3 font-medium">#{bowler.jerseyNumber} - {bowler.name}</td>
                                    <td className="px-4 py-3 text-center font-bold text-blue-600 dark:text-blue-400">{bowler.overs}.{bowler.balls || 0}</td>
                                    <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-400">{bowler.maidens}</td>
                                    <td className="px-4 py-3 text-center text-amber-600 dark:text-amber-400 font-semibold">{bowler.runs}</td>
                                    <td className="px-4 py-3 text-center text-red-600 dark:text-red-400 font-bold">{bowler.wickets}</td>
                                    <td className="px-4 py-3 text-center font-bold text-emerald-600 dark:text-emerald-400">{economy}</td>
                                    <td className="px-4 py-3 text-center text-purple-600 dark:text-purple-400 font-semibold">
                                      {match.innings[1]?.extras?.wides ?? 0}W {match.innings[1]?.extras?.noBalls ?? 0}NB
                                    </td>
                                  </tr>
                                );
                              })}
                              {(!match.innings[1]?.bowlers || match.innings[1]?.bowlers?.length === 0) && (
                                <tr>
                                  <td colSpan={7} className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">
                                    No bowling stats available
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Scorecard Table */}
          {currentInnings && (
            <div className="mb-8">
              <ScoreboardTable batsmen={currentInnings.batsmen} />
            </div>
          )}

          {/* Extras Summary */}
          {currentInnings && (
            <Card className="glass-card">
              <CardHeader className="border-b border-slate-200 dark:border-slate-700">
                <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                  Extras Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      Wides
                    </p>
                    <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                      {currentInnings.extras.wides}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      No-balls
                    </p>
                    <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">
                      {currentInnings.extras.noBalls}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      Byes
                    </p>
                    <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">
                      {currentInnings.extras.byes}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      Leg-byes
                    </p>
                    <p className="text-4xl font-bold text-red-600 dark:text-red-400">
                      {currentInnings.extras.legByes}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Wicket Modal */}
      {currentInnings && (
        <WicketModal
          isOpen={showWicketModal}
          batsmen={currentInnings.batsmen}
          onConfirm={handleWicket}
          onCancel={() => setShowWicketModal(false)}
        />
      )}
      {/* Openers Modal */}
      <Dialog open={showOpenersModal} onOpenChange={setShowOpenersModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Openers and Bowler</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm mb-2">Striker</p>
              <Select value={selectedStriker} onValueChange={setSelectedStriker}>
                <SelectTrigger><SelectValue placeholder="Choose striker" /></SelectTrigger>
                <SelectContent>
                  {Array.from(new Map(getActiveBattingPlayers().map(bp => [bp.name, bp])).values())
                    .filter(p => p._id !== selectedNonStriker)
                    .map(p => (
                    <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm mb-2">Non-striker</p>
              <Select value={selectedNonStriker} onValueChange={setSelectedNonStriker}>
                <SelectTrigger><SelectValue placeholder="Choose non-striker" /></SelectTrigger>
                <SelectContent>
                  {Array.from(new Map(getActiveBattingPlayers().map(bp => [bp.name, bp])).values())
                    .filter(p => p._id !== selectedStriker)
                    .map(p => (
                    <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm mb-2">Bowler</p>
              <Select value={selectedBowler} onValueChange={setSelectedBowler}>
                <SelectTrigger><SelectValue placeholder="Choose bowler" /></SelectTrigger>
                <SelectContent>
                  {bowlingPlayers.map(p => (
                    <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                onClick={async () => {
                  if (!match || !selectedStriker || !selectedNonStriker || !selectedBowler) return;
                  try {
                    const resp = await setOpeners({ matchId: match._id, strikerId: selectedStriker, nonStrikerId: selectedNonStriker, bowlerId: selectedBowler });
                    setMatch(prev => prev ? {
                      ...prev,
                      innings: prev.innings.map((inn, idx) =>
                        idx === prev.currentInnings - 1 ? { ...inn, batsmen: resp.innings.batsmen, bowlers: resp.innings.bowlers } : inn
                      ),
                    } : null);
                    setShowOpenersModal(false);
                  } catch (e) {
                    console.error('Failed to set openers', e);
                  }
                }}
                className="btn-gradient-success"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* New Batsman Modal */}
      <Dialog open={showNewBatsmanModal} onOpenChange={setShowNewBatsmanModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Incoming Batsman</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={incomingBatsman} onValueChange={setIncomingBatsman}>
              <SelectTrigger><SelectValue placeholder="Choose batsman" /></SelectTrigger>
              <SelectContent>
                {getUnbattedPlayers().map(p => (
                  <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button
                onClick={async () => {
                  if (!match || !incomingBatsman) return;
                  try {
                    const currentInnings = match.innings[match.currentInnings - 1];
                    const out = currentInnings.batsmen.find(b => !!b.dismissal)?.player
                      || currentInnings.batsmen.find(b => !b.isStriker)?.player
                      || currentInnings.batsmen[0]?.player;
                    const resp = await newBatsman({ matchId: match._id, outPlayerId: out!, newPlayerId: incomingBatsman });
                    setMatch(prev => prev ? {
                      ...prev,
                      innings: prev.innings.map((inn, idx) =>
                        idx === prev.currentInnings - 1 ? { ...inn, batsmen: resp.batsmen } : inn
                      ),
                    } : null);
                    setShowNewBatsmanModal(false);
                  } catch (e) {
                    console.error('Failed to add new batsman', e);
                  }
                }}
                className="btn-gradient-primary"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Change Bowler Modal */}
      <Dialog open={showBowlerModal} onOpenChange={setShowBowlerModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select New Bowler</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={selectedBowler} onValueChange={setSelectedBowler}>
              <SelectTrigger><SelectValue placeholder="Choose bowler" /></SelectTrigger>
              <SelectContent>
                {bowlingPlayers
                  .filter(p => {
                    // Filter out the current bowler to prevent bowling consecutive overs
                    const currentInnings = match?.innings[match.currentInnings - 1];
                    const currentBowlerId = currentInnings?.bowlers?.find(b => b.isCurrent)?.player;
                    return p._id !== currentBowlerId;
                  })
                  .map(p => (
                    <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button
                onClick={async () => {
                  if (!match || !selectedBowler) return;
                  try {
                    const resp = await changeBowler({ matchId: match._id, newBowlerId: selectedBowler });
                    setMatch(prev => prev ? {
                      ...prev,
                      innings: prev.innings.map((inn, idx) =>
                        idx === prev.currentInnings - 1 ? { ...inn, bowlers: resp.bowlers } : inn
                      ),
                    } : null);
                    setShowBowlerModal(false);
                  } catch (e) {
                    console.error('Failed to change bowler', e);
                  }
                }}
                className="btn-gradient-primary"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Extras Modal */}
      <Dialog open={showExtrasModal} onOpenChange={setShowExtrasModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Extras</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm mb-2">Extras Type</p>
              <Select value={selectedExtrasType} onValueChange={(v) => setSelectedExtrasType(v as 'wide' | 'noBall' | 'bye' | 'legBye')}>
                <SelectTrigger><SelectValue placeholder="Choose extras type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="wide">Wide</SelectItem>
                  <SelectItem value="noBall">No-ball</SelectItem>
                  <SelectItem value="bye">Byes</SelectItem>
                  <SelectItem value="legBye">Leg-byes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm mb-2">Runs</p>
              <Select
                value={String(extrasRuns)}
                onValueChange={(v) => setExtrasRuns(Number(v))}
              >
                <SelectTrigger><SelectValue placeholder="Select runs" /></SelectTrigger>
                <SelectContent>
                  {(selectedExtrasType === 'noBall' ? ['0','1','2','3','4','6'] : ['1','2','3','4']).map((opt) => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowExtrasModal(false)}>Cancel</Button>
              <Button
                onClick={handleExtrasSubmit}
                disabled={
                  !selectedExtrasType ||
                  (selectedExtrasType !== 'noBall' && extrasRuns < 1) ||
                  (selectedExtrasType === 'noBall' && extrasRuns < 0)
                }
                className="btn-gradient-warning"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Overthrow Modal */}
      <Dialog open={showOverthrowModal} onOpenChange={setShowOverthrowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Additional Runs (Overthrows)</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm mb-2">Overthrows</p>
              <Select
                value={String(selectedOverthrows)}
                onValueChange={(v) => setSelectedOverthrows(Number(v))}
              >
                <SelectTrigger><SelectValue placeholder="Select overthrows" /></SelectTrigger>
                <SelectContent>
                  {['0','1','2','3','4'].map((opt) => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={overthrowOffBat}
                onCheckedChange={(v) => setOverthrowOffBat(Boolean(v))}
              />
              <span className="text-sm">Came off bat</span>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowOverthrowModal(false)}>Cancel</Button>
              <Button
                onClick={async () => {
                  if (!match) return;
                  try {
                    const response = await addOverthrow({ matchId: match._id, overthrows: selectedOverthrows, overthrowOffBat });
                    if (response.success) {
                      setMatch((prev) =>
                        prev
                          ? {
                              ...prev,
                              currentInnings: response.currentInnings ?? prev.currentInnings,
                              status: response.status ?? prev.status,
                              innings: prev.innings.map((inn, idx) =>
                                idx === prev.currentInnings - 1
                                  ? {
                                      ...inn,
                                      totalRuns: response.matchState.totalRuns,
                                      wickets: response.matchState.wickets,
                                      overs: response.matchState.overs,
                                      balls: response.matchState.balls,
                                      extras: response.matchState.extras,
                                      batsmen: response.matchState.batsmen,
                                      bowlers: response.matchState.bowlers,
                                    }
                                  : inn
                              ),
                            }
                          : null
                      );
                      setCurrentOverEvents(response.currentOverEvents || []);
                    }
                    setShowOverthrowModal(false);
                    setSelectedOverthrows(0);
                    setOverthrowOffBat(true);
                  } catch (e) {
                    console.error('Failed to submit overthrows', e);
                  }
                }}
                className="btn-gradient-primary"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Innings 2 Openers Modal */}
      <Dialog open={showInnings2OpenersModal} onOpenChange={setShowInnings2OpenersModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Innings 2 - Select Openers and Bowler</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm mb-2">Striker</p>
              <Select value={selectedStriker} onValueChange={setSelectedStriker}>
                <SelectTrigger><SelectValue placeholder="Choose striker" /></SelectTrigger>
                <SelectContent>
                  {Array.from(new Map(getActiveBattingPlayers().map(bp => [bp.name, bp])).values())
                    .filter(p => p._id !== selectedNonStriker)
                    .map(p => (
                      <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm mb-2">Non-striker</p>
              <Select value={selectedNonStriker} onValueChange={setSelectedNonStriker}>
                <SelectTrigger><SelectValue placeholder="Choose non-striker" /></SelectTrigger>
                <SelectContent>
                  {Array.from(new Map(getActiveBattingPlayers().map(bp => [bp.name, bp])).values())
                    .filter(p => p._id !== selectedStriker)
                    .map(p => (
                      <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm mb-2">Bowler</p>
              <Select value={selectedBowler} onValueChange={setSelectedBowler}>
                <SelectTrigger><SelectValue placeholder="Choose bowler" /></SelectTrigger>
                <SelectContent>
                  {bowlingPlayers.map(p => (
                    <SelectItem key={p._id} value={p._id}>{p.jerseyNumber} — {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                onClick={async () => {
                  if (!match || !selectedStriker || !selectedNonStriker || !selectedBowler) return;
                  try {
                    const resp = await setOpeners({ matchId: match._id, strikerId: selectedStriker, nonStrikerId: selectedNonStriker, bowlerId: selectedBowler });
                    setMatch(prev => prev ? {
                      ...prev,
                      innings: prev.innings.map((inn, idx) =>
                        idx === prev.currentInnings - 1 ? {
                          ...inn,
                          batsmen: resp.innings.batsmen,
                          bowlers: resp.innings.bowlers,
                          battingTeam: resp.innings.battingTeam || inn.battingTeam,
                          bowlingTeam: resp.innings.bowlingTeam || inn.bowlingTeam,
                          totalRuns: resp.innings.totalRuns || 0,
                          wickets: resp.innings.wickets || 0,
                          overs: resp.innings.overs || 0,
                          balls: resp.innings.balls || 0,
                        } : inn
                      ),
                    } : null);
                    setShowInnings2OpenersModal(false);
                  } catch (e) {
                    console.error('Failed to set innings 2 openers', e);
                    toast({
                      title: 'Error',
                      description: 'Failed to set openers',
                      variant: 'destructive',
                    });
                  }
                }}
                className="btn-gradient-success"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Team Selection Modal - Which team bats first */}
      <Dialog open={showTeamSelectModal} onOpenChange={setShowTeamSelectModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">Who Bats First?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-6">
            <p className="text-center text-slate-600 dark:text-slate-400 font-medium">
              Select which team will bat in the first innings
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => handleTeamSelect('A')}
                className="btn-gradient-primary py-8 text-lg font-bold h-auto"
              >
                <div className="text-center">
                  <p className="text-2xl font-bold mb-1">{match?.teamA.code}</p>
                  <p className="text-sm">{match?.teamA.name}</p>
                </div>
              </Button>
              <Button
                onClick={() => handleTeamSelect('B')}
                className="btn-gradient-success py-8 text-lg font-bold h-auto"
              >
                <div className="text-center">
                  <p className="text-2xl font-bold mb-1">{match?.teamB.code}</p>
                  <p className="text-sm">{match?.teamB.name}</p>
                </div>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>    </div>
  );
}
