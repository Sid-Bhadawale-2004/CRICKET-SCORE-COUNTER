import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Trophy, Users, Gamepad2, TrendingUp, Activity } from 'lucide-react';
import { getTournaments } from '@/api/tournaments';
import { getMatches } from '@/api/matches';
import { useToast } from '@/hooks/useToast';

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
  teamA: { name: string; code: string };
  teamB: { name: string; code: string };
  status: string;
  date: string;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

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

      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-10">
            <h1 className="text-5xl font-bold text-gradient-primary mb-3">
              Admin Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-xl font-medium">
              Manage tournaments, teams, and live matches
            </p>
          </div>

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
        </div>
      </main>
    </div>
  );
}