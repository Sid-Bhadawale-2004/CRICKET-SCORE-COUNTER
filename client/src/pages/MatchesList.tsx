import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getMatches, deleteMatch } from '@/api/matches';
import { useToast } from '@/hooks/useToast';
import { Plus, Gamepad2, Activity, Play, Trash2, Trophy } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { AdminHeader } from '@/components/AdminHeader';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Innings {
  inningsNumber: number;
  totalRuns: number;
  wickets: number;
  overs: number;
  balls: number;
  batsmen?: Array<{ player: string; name: string; jerseyNumber: number; runs: number; balls: number; fours: number; sixes: number; dismissal?: string | null }>;
  bowlers?: Array<{ player: string; name: string; jerseyNumber: number; overs: number; balls?: number; maidens: number; runs: number; wickets: number }>;
}

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  date: string;
  venue: string;
  innings?: Innings[];
  winner?: string;
  winMargin?: number;
  winType?: string;
}

export function MatchesList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const handleViewSummary = async (match: Match) => {
    try {
      // Fetch full match details with all innings data
      const { getMatchById } = await import('@/api/matches');
      const response = await getMatchById(match._id);
      setSelectedMatch(response.match);
    } catch (error) {
      console.error('Error loading match details:', error);
      toast({
        title: 'Error',
        description: 'Failed to load match details',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    const loadMatches = async () => {
      try {
        setLoading(true);
        console.log('Loading matches...');
        const response = await getMatches();
        const sorted = [...response.matches].sort((a, b) => {
          const da = new Date(a.date).getTime();
          const db = new Date(b.date).getTime();
          if (db !== da) return db - da;
          const as = String(a._id);
          const bs = String(b._id);
          return bs.localeCompare(as);
        });
        setMatches(sorted);
      } catch (error) {
        console.error('Error loading matches:', error);
        toast({
          title: 'Error',
          description: 'Failed to load matches',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, [toast]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live':
        return 'bg-red-500 animate-pulse';
      case 'completed':
        return 'bg-slate-500';
      case 'scheduled':
        return 'bg-blue-500';
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Matches" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gradient-primary mb-2">
                Cricket Matches
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Manage matches and track live scores
              </p>
            </div>
            <Button
              onClick={() => navigate('/admin/matches/create')}
              className="btn-gradient-primary"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Match
            </Button>
          </div>

          {/* Matches Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-slate-600 dark:text-slate-400 text-lg">Loading matches...</p>
            </div>
          ) : matches.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="pt-12 pb-12 text-center">
                <Gamepad2 className="w-20 h-20 mx-auto mb-6 text-indigo-400 opacity-70" />
                <h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">
                  No matches yet
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
                  Create your first match to start tracking scores!
                </p>
                <Button
                  onClick={() => navigate('/admin/matches/create')}
                  className="btn-gradient-primary text-lg px-8 py-6"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create First Match
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-5">
              {matches.map((match) => {
                const innings1 = match.innings?.[0];
                const innings2 = match.innings?.[1];
                const isCompleted = match.status === 'completed';
                
                return (
                  <Card
                    key={match._id}
                    className="glass-card hover:shadow-2xl transition-all duration-300 hover:scale-[1.01] cursor-pointer overflow-hidden"
                    onClick={() => isCompleted && handleViewSummary(match)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-8 mb-4">
                            <div className="text-center flex-1">
                              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                                Team A
                              </p>
                              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                                {match.teamA.code}
                              </p>
                              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                                {match.teamA.name}
                              </p>
                              {isCompleted && innings1 && (
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                                  {innings1.totalRuns}/{innings1.wickets}
                                </p>
                              )}
                            </div>
                            <div className="text-center px-4">
                              {isCompleted && match.winner ? (
                                <div className="flex flex-col items-center gap-2">
                                  <Trophy className="w-8 h-8 text-yellow-500" />
                                  <div className="text-xs font-bold text-yellow-600 dark:text-yellow-400">
                                    {match.winner === match.teamA._id ? match.teamA.code : match.teamB.code}
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold text-lg px-4 py-2 rounded-full shadow-lg">
                                  VS
                                </div>
                              )}
                            </div>
                            <div className="text-center flex-1">
                              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                                Team B
                              </p>
                              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                                {match.teamB.code}
                              </p>
                              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                                {match.teamB.name}
                              </p>
                              {isCompleted && innings2 && (
                                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                                  {innings2.totalRuns}/{innings2.wickets}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Winner declaration for completed matches */}
                          {isCompleted && match.winner && (
                            <div className="mb-4 p-3 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 rounded-lg text-center">
                              <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-100">
                                🏆 {match.winner === match.teamA._id ? match.teamA.name : match.teamB.name} Won
                                {match.winType === 'runs' && match.winMargin && ` by ${match.winMargin} run${match.winMargin !== 1 ? 's' : ''}`}
                                {match.winType === 'wickets' && match.winMargin && ` by ${match.winMargin} wicket${match.winMargin !== 1 ? 's' : ''}`}
                              </p>
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              📍 {match.venue}
                            </span>
                            <span className="flex items-center gap-1">
                              📅 {match.date}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                          <Badge className={`${getStatusColor(match.status)} text-sm px-4 py-1 font-semibold`}>
                            {match.status === 'live' && <Activity className="w-4 h-4 mr-1 inline" />}
                            {match.status.toUpperCase()}
                          </Badge>
                          {isCompleted ? (
                            <Button
                              onClick={() => handleViewSummary(match)}
                              className="btn-gradient-primary text-base px-6 py-5 font-bold"
                            >
                              <Trophy className="w-5 h-5 mr-2" />
                              View Summary
                            </Button>
                          ) : (
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                console.log('Navigating to score counter for match:', match._id);
                                navigate(`/admin/score-counter/${match._id}`);
                              }}
                              className={
                                match.status === 'live'
                                  ? 'btn-gradient-danger text-base px-6 py-5 font-bold'
                                  : 'btn-gradient-success text-base px-6 py-5 font-bold'
                              }
                              size="lg"
                            >
                              {match.status === 'live' ? (
                                <>
                                  <Activity className="w-5 h-5 mr-2 animate-pulse" />
                                  Update Score
                                </>
                              ) : (
                                <>
                                  <Play className="w-5 h-5 mr-2" />
                                  Start Match
                                </>
                              )}
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                onClick={(e) => e.stopPropagation()}
                                variant="destructive"
                                className="text-base px-6 py-5 font-bold"
                              >
                                <Trash2 className="w-5 h-5 mr-2" />
                                Delete Match
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete match?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove the match.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="flex justify-end gap-2 mt-4">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={async () => {
                                    try {
                                      const resp = await deleteMatch(match._id);
                                      if (resp.success) {
                                        setMatches((prev) => prev.filter((m) => m._id !== match._id));
                                        toast({
                                          title: 'Deleted',
                                          description: 'Match deleted successfully',
                                        });
                                      }
                                    } catch (error) {
                                      console.error('Failed to delete match:', error);
                                      toast({
                                        title: 'Error',
                                        description: 'Failed to delete match',
                                        variant: 'destructive',
                                      });
                                    }
                                  }}
                                >
                                  Delete
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

        {/* Scoreboard Modal */}
        {selectedMatch && (
          <Dialog open={!!selectedMatch} onOpenChange={(open) => !open && setSelectedMatch(null)}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">
                  {selectedMatch.teamA.code} vs {selectedMatch.teamB.code} - Final Scorecard
                </DialogTitle>
              </DialogHeader>

              {/* Final Scores */}
              <div className="space-y-6">
                {/* Winner Declaration */}
                {selectedMatch.winner && (
                  <div className="p-8 bg-gradient-to-r from-yellow-100 via-orange-100 to-yellow-100 dark:from-yellow-900 dark:via-orange-900 dark:to-yellow-900 rounded-xl text-center border-4 border-yellow-400 dark:border-yellow-600 shadow-2xl">
                    <p className="text-6xl mb-4">🏆</p>
                    <p className="text-3xl font-bold text-yellow-900 dark:text-yellow-100 mb-3">
                      {selectedMatch.winner === selectedMatch.teamA._id ? selectedMatch.teamA.name : selectedMatch.teamB.name}
                    </p>
                    <p className="text-2xl font-semibold text-yellow-800 dark:text-yellow-200">
                      {selectedMatch.winType === 'runs' && selectedMatch.winMargin && `Won by ${selectedMatch.winMargin} run${selectedMatch.winMargin !== 1 ? 's' : ''}`}
                      {selectedMatch.winType === 'wickets' && selectedMatch.winMargin && `Won by ${selectedMatch.winMargin} wicket${selectedMatch.winMargin !== 1 ? 's' : ''}`}
                      {selectedMatch.winType === 'tie' && `Match Tied`}
                    </p>
                  </div>
                )}

                {/* Innings 1 Summary */}
                {selectedMatch.innings?.[0] && (
                  <Card>
                    <CardHeader className="bg-blue-100 dark:bg-blue-900">
                      <CardTitle className="text-lg">{selectedMatch.teamA.name} Innings</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Runs</p>
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            {selectedMatch.innings[0].totalRuns}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Wickets</p>
                          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                            {selectedMatch.innings[0].wickets}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Overs</p>
                          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                            {selectedMatch.innings[0].overs}.{selectedMatch.innings[0].balls}
                          </p>
                        </div>
                      </div>
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                              <th className="text-left py-2 px-3 font-semibold">Batsman</th>
                              <th className="text-right py-2 px-3 font-semibold">R</th>
                              <th className="text-right py-2 px-3 font-semibold">B</th>
                              <th className="text-right py-2 px-3 font-semibold">4s</th>
                              <th className="text-right py-2 px-3 font-semibold">6s</th>
                              <th className="text-left py-2 px-3 font-semibold">Dismissal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedMatch.innings[0].batsmen || []).map((b) => (
                              <tr key={`${b.player}`} className="border-b border-slate-100 dark:border-slate-800">
                                <td className="py-2 px-3">{b.name}</td>
                                <td className="py-2 px-3 text-right">{b.runs}</td>
                                <td className="py-2 px-3 text-right">{b.balls}</td>
                                <td className="py-2 px-3 text-right">{b.fours}</td>
                                <td className="py-2 px-3 text-right">{b.sixes}</td>
                                <td className="py-2 px-3">{b.dismissal || ''}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                              <th className="text-left py-2 px-3 font-semibold">Bowler</th>
                              <th className="text-right py-2 px-3 font-semibold">O</th>
                              <th className="text-right py-2 px-3 font-semibold">M</th>
                              <th className="text-right py-2 px-3 font-semibold">R</th>
                              <th className="text-right py-2 px-3 font-semibold">W</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedMatch.innings[0].bowlers || []).map((bw) => (
                              <tr key={`${bw.player}`} className="border-b border-slate-100 dark:border-slate-800">
                                <td className="py-2 px-3">{bw.name}</td>
                                <td className="py-2 px-3 text-right">{bw.overs}{typeof bw.balls === 'number' ? `.${bw.balls}` : ''}</td>
                                <td className="py-2 px-3 text-right">{bw.maidens}</td>
                                <td className="py-2 px-3 text-right">{bw.runs}</td>
                                <td className="py-2 px-3 text-right">{bw.wickets}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Innings 2 Summary */}
                {selectedMatch.innings?.[1] && (
                  <Card>
                    <CardHeader className="bg-emerald-100 dark:bg-emerald-900">
                      <CardTitle className="text-lg">{selectedMatch.teamB.name} Innings</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Runs</p>
                          <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                            {selectedMatch.innings[1].totalRuns}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Wickets</p>
                          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                            {selectedMatch.innings[1].wickets}
                          </p>
                        </div>
                        <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Overs</p>
                          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                            {selectedMatch.innings[1].overs}.{selectedMatch.innings[1].balls}
                          </p>
                        </div>
                      </div>
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                              <th className="text-left py-2 px-3 font-semibold">Batsman</th>
                              <th className="text-right py-2 px-3 font-semibold">R</th>
                              <th className="text-right py-2 px-3 font-semibold">B</th>
                              <th className="text-right py-2 px-3 font-semibold">4s</th>
                              <th className="text-right py-2 px-3 font-semibold">6s</th>
                              <th className="text-left py-2 px-3 font-semibold">Dismissal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedMatch.innings[1].batsmen || []).map((b) => (
                              <tr key={`${b.player}`} className="border-b border-slate-100 dark:border-slate-800">
                                <td className="py-2 px-3">{b.name}</td>
                                <td className="py-2 px-3 text-right">{b.runs}</td>
                                <td className="py-2 px-3 text-right">{b.balls}</td>
                                <td className="py-2 px-3 text-right">{b.fours}</td>
                                <td className="py-2 px-3 text-right">{b.sixes}</td>
                                <td className="py-2 px-3">{b.dismissal || ''}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                              <th className="text-left py-2 px-3 font-semibold">Bowler</th>
                              <th className="text-right py-2 px-3 font-semibold">O</th>
                              <th className="text-right py-2 px-3 font-semibold">M</th>
                              <th className="text-right py-2 px-3 font-semibold">R</th>
                              <th className="text-right py-2 px-3 font-semibold">W</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedMatch.innings[1].bowlers || []).map((bw) => (
                              <tr key={`${bw.player}`} className="border-b border-slate-100 dark:border-slate-800">
                                <td className="py-2 px-3">{bw.name}</td>
                                <td className="py-2 px-3 text-right">{bw.overs}{typeof bw.balls === 'number' ? `.${bw.balls}` : ''}</td>
                                <td className="py-2 px-3 text-right">{bw.maidens}</td>
                                <td className="py-2 px-3 text-right">{bw.runs}</td>
                                <td className="py-2 px-3 text-right">{bw.wickets}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
        </div>
      </main>
    </div>
  );
}
