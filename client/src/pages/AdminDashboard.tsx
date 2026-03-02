import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminHeader } from '@/components/AdminHeader';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getTeamById } from '@/api/teams';
import { Trophy, Users, Gamepad2, TrendingUp, Activity } from 'lucide-react';
import { getTournaments } from '@/api/tournaments';
import { getMatches, getMatchById } from '@/api/matches';
import { useToast } from '@/hooks/useToast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FullBattingScorecard } from '@/components/FullBattingScorecard';
import { FullBowlingScorecard } from '@/components/FullBowlingScorecard';

interface Tournament {
  _id: string;
  name: string;
  format: string;
  status: string;
  teamsCount: number;
  matchesCount: number;
}

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  date: string;
  oversPerInnings?: number;
  innings?: Array<{
    inningsNumber: number;
    totalRuns: number;
    wickets: number;
    overs: number;
    balls: number;
    batsmen?: Array<{
      player: string;
      name: string;
      jerseyNumber: number;
      runs: number;
      balls: number;
      fours: number;
      sixes: number;
      isStriker?: boolean;
      dismissal?: string | null;
    }>;
    bowlers?: Array<{
      player: string;
      name: string;
      jerseyNumber: number;
      overs: number;
      balls?: number;
      maidens: number;
      runs: number;
      wickets: number;
      isCurrent?: boolean;
    }>;
  }>;
  winner?: string;
  winMargin?: number;
  winType?: string;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScorecard, setShowScorecard] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [teamAPlayers, setTeamAPlayers] = useState<any[]>([]);
  const [teamBPlayers, setTeamBPlayers] = useState<any[]>([]);

  useEffect(() => {
    const loadTeamPlayers = async () => {
      if (!selectedMatch) return;
      try {
        if (selectedMatch.teamA?._id) {
          const ta = await getTeamById(selectedMatch.teamA._id);
          setTeamAPlayers(ta.team?.players || []);
        }
        if (selectedMatch.teamB?._id) {
          const tb = await getTeamById(selectedMatch.teamB._id);
          setTeamBPlayers(tb.team?.players || []);
        }
      } catch (e) {
        console.error('Failed to load team players', e);
      }
    };
    loadTeamPlayers();
  }, [selectedMatch]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [tournamentsRes, matchesRes] = await Promise.all([
          getTournaments(),
          getMatches(),
        ]);
        setTournaments(tournamentsRes.tournaments);
        setMatches(matchesRes.matches);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [toast]);

  const activeTournaments = tournaments.filter((t) => t.status === 'active').length;
  const liveMatches = matches.filter((m) => m.status === 'live').length;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:to-slate-800">
      <AdminSidebar />

      <div className="flex-1 md:ml-64 flex flex-col">
        {/* Top Header Strip */}
        <header className="sticky top-0 z-50 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-900 dark:via-indigo-900 dark:to-purple-900 shadow-lg border-b border-blue-700/50 dark:border-blue-700">
          <div className="h-16 px-6 md:px-8 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Cricket Score Counter</h1>
            <AdminHeader />
          </div>
        </header>

        <main className="flex-1 pt-6 pb-20 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            <Card className="glass-card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                      Total Tournaments
                    </p>
                    <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                      {tournaments.length}
                    </p>
                  </div>
                  <Trophy className="w-14 h-14 text-blue-400 opacity-60" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                      Active Tournaments
                    </p>
                    <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                      {activeTournaments}
                    </p>
                  </div>
                  <TrendingUp className="w-14 h-14 text-emerald-400 opacity-60" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                      Live Matches
                    </p>
                    <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">
                      {liveMatches}
                    </p>
                  </div>
                  <Gamepad2 className="w-14 h-14 text-purple-400 opacity-60" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                      Total Matches
                    </p>
                    <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">
                      {matches.length}
                    </p>
                  </div>
                  <Users className="w-14 h-14 text-orange-400 opacity-60" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <Card className="glass-card">
              <CardHeader className="border-b border-slate-200 dark:border-slate-700">
                <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <Button
                  onClick={() => navigate('/admin/tournaments/create')}
                  className="btn-gradient-primary w-full text-base py-6"
                >
                  Create Tournament
                </Button>
                <Button
                  onClick={() => navigate('/admin/teams/create')}
                  className="btn-gradient-success w-full text-base py-6"
                >
                  Add Team
                </Button>
                <Button
                  onClick={() => navigate('/admin/matches/create')}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-base py-6"
                >
                  Create Match
                </Button>
              </CardContent>
            </Card>

            {/* Recent Tournaments */}
            <Card className="glass-card">
              <CardHeader className="border-b border-slate-200 dark:border-slate-700">
                <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100">Recent Tournaments</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {tournaments.slice(0, 3).map((tournament) => (
                    <div
                      key={tournament._id}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 rounded-xl hover:shadow-lg cursor-pointer transition-all duration-300 hover:scale-[1.02]"
                      onClick={() => navigate(`/admin/tournaments/${tournament._id}`)}
                    >
                      <div>
                        <p className="font-bold text-lg text-slate-800 dark:text-slate-100">{tournament.name}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                          {tournament.format}
                        </p>
                      </div>
                      <Badge
                        className={
                          tournament.status === 'active'
                            ? 'bg-emerald-500 font-semibold text-sm px-4 py-1'
                            : 'bg-slate-500 font-semibold text-sm px-4 py-1'
                        }
                      >
                        {tournament.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Live Matches */}
          {liveMatches > 0 && (
            <Card className="glass-card">
              <CardHeader className="border-b border-slate-200 dark:border-slate-700">
                <CardTitle className="text-2xl font-bold text-gradient-danger flex items-center gap-2">
                  <Activity className="w-6 h-6 animate-pulse" />
                  Live Matches
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {matches
                    .filter((m) => m.status === 'live')
                    .map((match) => (
                      <div
                        key={match._id}
                        className="flex items-center justify-between p-5 bg-gradient-to-r from-red-50 via-orange-50 to-yellow-50 dark:from-red-950 dark:via-orange-950 dark:to-yellow-950 rounded-xl border-2 border-red-300 dark:border-red-700 hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-[1.02]"
                        onClick={() => navigate(`/admin/score-counter/${match._id}`)}
                      >
                        <div className="flex-1">
                          <p className="font-bold text-xl text-slate-800 dark:text-slate-100">
                            {match.teamA.code} vs {match.teamB.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                            {match.date}
                          </p>
                        </div>
                        <Badge className="bg-red-500 animate-pulse text-base px-5 py-2 font-bold shadow-lg">
                          <Activity className="w-4 h-4 mr-1 inline" />
                          LIVE
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Completed Matches */}
          {matches.filter((m) => m.status === 'completed').length > 0 && (
            <Card className="glass-card mt-10">
              <CardHeader className="border-b border-slate-200 dark:border-slate-700">
                <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Trophy className="w-6 h-6" />
                  Completed Matches
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {matches
                    .filter((m) => m.status === 'completed')
                    .map((match) => (
                      <div
                        key={match._id}
                        className="flex items-center justify-between p-5 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-[1.02]"
                      >
                        <div className="flex-1">
                          <p className="font-bold text-xl text-slate-800 dark:text-slate-100">
                            {match.teamA.code} vs {match.teamB.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                            {match.date}
                          </p>
                        </div>
                        <Button
                          onClick={async () => {
                            try {
                              const resp = await getMatchById(match._id);
                              setSelectedMatch(resp.match);
                              setShowScorecard(true);
                            } catch (error) {
                              console.error('Error loading match:', error);
                              toast({
                                title: 'Error',
                                description: 'Failed to load match details',
                                variant: 'destructive',
                              });
                            }
                          }}
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold"
                        >
                          View Scorecard
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
        </main>

        {/* Scorecard Dialog */}
        <Dialog open={showScorecard} onOpenChange={setShowScorecard}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center">
                {selectedMatch && `${selectedMatch.teamA.name} vs ${selectedMatch.teamB.name} - Final Scorecard`}
              </DialogTitle>
          </DialogHeader>
          {selectedMatch && (
            <div className="space-y-6">
              {/* Winner Section */}
              {selectedMatch.winner && (
                <Card className="border-4 border-yellow-400 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900">
                  <CardContent className="pt-6 text-center">
                    <p className="text-4xl mb-3">🏆</p>
                    <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100 mb-2">
                      {selectedMatch.winner === selectedMatch.teamA._id
                        ? selectedMatch.teamA.name
                        : selectedMatch.teamB.name}
                    </p>
                    <p className="text-lg font-semibold text-yellow-800 dark:text-yellow-200">
                      {selectedMatch.winType === 'runs' && selectedMatch.winMargin
                        ? `Won by ${selectedMatch.winMargin} run${selectedMatch.winMargin !== 1 ? 's' : ''}`
                        : selectedMatch.winType === 'wickets' && selectedMatch.winMargin
                          ? `Won by ${selectedMatch.winMargin} wicket${selectedMatch.winMargin !== 1 ? 's' : ''}`
                          : 'Match Tied'}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Detailed Scorecards */}
              {selectedMatch.innings && selectedMatch.innings.length > 0 && (
                <div className="space-y-6">
                  {/* Innings 1 */}
                  {selectedMatch.innings[0] && (
                    <>
                      {selectedMatch.innings[0].batsmen && selectedMatch.innings[0].batsmen.length > 0 && (
                        <FullBattingScorecard
                          batsmen={selectedMatch.innings[0].batsmen}
                          title={`${selectedMatch.teamA.name} Batting`}
                          teamName={selectedMatch.teamA.name}
                          totalRuns={selectedMatch.innings[0].totalRuns}
                          totalWickets={selectedMatch.innings[0].wickets}
                        />
                      )}
                      {selectedMatch.innings[0].bowlers && selectedMatch.innings[0].bowlers.length > 0 && (
                        <FullBowlingScorecard
                          bowlers={selectedMatch.innings[0].bowlers}
                          teamName={selectedMatch.teamB.name}
                          title={`${selectedMatch.teamB.name} Bowling`}
                          totalRuns={selectedMatch.innings[0].totalRuns}
                          totalWickets={selectedMatch.innings[0].wickets}
                          oversPerInnings={selectedMatch.oversPerInnings || 20}
                        />
                      )}
                    </>
                  )}

                  {/* Innings 2 */}
                  {selectedMatch.innings[1] && (
                    <>
                      {selectedMatch.innings[1].batsmen && selectedMatch.innings[1].batsmen.length > 0 && (
                        <FullBattingScorecard
                          batsmen={selectedMatch.innings[1].batsmen}
                          fullTeamPlayers={teamBPlayers}
                          title={`${selectedMatch.teamB.name} Batting`}
                          teamName={selectedMatch.teamB.name}
                          totalRuns={selectedMatch.innings[1].totalRuns}
                          totalWickets={selectedMatch.innings[1].wickets}
                        />
                      )}
                      {selectedMatch.innings[1].bowlers && selectedMatch.innings[1].bowlers.length > 0 && (
                        <FullBowlingScorecard
                          bowlers={selectedMatch.innings[1].bowlers}
                          teamName={selectedMatch.teamA.name}
                          title={`${selectedMatch.teamA.name} Bowling`}
                          totalRuns={selectedMatch.innings[1].totalRuns}
                          totalWickets={selectedMatch.innings[1].wickets}
                          oversPerInnings={selectedMatch.oversPerInnings || 20}
                        />
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}