import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { MatchHeader } from '@/components/MatchHeader';
import { ScoreButtons } from '@/components/ScoreButtons';
import { BattingCard } from '@/components/BattingCard';
import { BowlingCard } from '@/components/BowlingCard';
import { WicketModal } from '@/components/WicketModal';
import { ScoreboardTable } from '@/components/ScoreboardTable';
import { getMatchById, startMatch } from '@/api/matches';
import { updateBall, undoBall, endInnings, endMatch } from '@/api/scores';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, RotateCcw, Activity } from 'lucide-react';

interface Batsman {
  _id: string;
  name: string;
  jerseyNumber: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isStriker: boolean;
  dismissal?: string;
}

interface Bowler {
  _id: string;
  name: string;
  jerseyNumber: number;
  overs: number;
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
}

export function ScoreCounter() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const loadMatch = async () => {
      if (!id) return;
      try {
        setLoading(true);
        console.log('Loading match:', id);
        const response = await getMatchById(id);
        setMatch(response.match);

        // Start match if not already started
        if (response.match.status === 'scheduled') {
          await startMatch(id);
          setMatch((prev) => prev ? { ...prev, status: 'live' } : null);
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

  const handleScore = async (runs: number, extras?: string) => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Updating score:', { runs, extras });
      
      const response = await updateBall({
        matchId: match._id,
        runs,
        extras,
      });

      if (response.success) {
        // Simulate score update
        const currentInnings = match.innings[match.currentInnings - 1];
        if (currentInnings) {
          const updatedInnings = {
            ...currentInnings,
            totalRuns: currentInnings.totalRuns + runs,
            balls: currentInnings.balls + 1,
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

          toast({
            title: 'Score Updated',
            description: `${runs} runs added`,
          });
        }
      }
    } catch (error) {
      console.error('Error updating score:', error);
      toast({
        title: 'Error',
        description: 'Failed to update score',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleWicket = async (dismissedBatsman: string, dismissalMode: string) => {
    if (!match) return;
    try {
      setIsUpdating(true);
      console.log('Recording wicket:', { dismissedBatsman, dismissalMode });
      
      const response = await updateBall({
        matchId: match._id,
        runs: 0,
        wicket: true,
        dismissalMode,
        dismissedBatsman,
      });

      if (response.success) {
        const currentInnings = match.innings[match.currentInnings - 1];
        if (currentInnings) {
          const updatedInnings = {
            ...currentInnings,
            wickets: currentInnings.wickets + 1,
            balls: currentInnings.balls + 1,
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

          toast({
            title: 'Wicket!',
            description: `${dismissalMode} - Wicket #${updatedInnings.wickets}`,
          });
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

        toast({
          title: 'Match Ended',
          description: `Match won by ${response.match.winner}`,
        });

        setTimeout(() => {
          navigate('/admin/matches');
        }, 2000);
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
        <AdminSidebar />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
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
        <AdminSidebar />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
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
      <AdminSidebar />

      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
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
                    onWicket={() => setShowWicketModal(true)}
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
                  <BowlingCard bowlers={currentInnings.bowlers} />
                </>
              )}
            </div>
          </div>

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
    </div>
  );
}