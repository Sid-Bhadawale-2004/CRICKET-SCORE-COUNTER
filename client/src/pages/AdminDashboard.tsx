import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Trophy, Users, Gamepad2, TrendingUp } from 'lucide-react';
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
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              Admin Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Manage tournaments, teams, and live matches
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                      Total Tournaments
                    </p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {tournaments.length}
                    </p>
                  </div>
                  <Trophy className="w-12 h-12 text-blue-400 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                      Active Tournaments
                    </p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                      {activeTournaments}
                    </p>
                  </div>
                  <TrendingUp className="w-12 h-12 text-emerald-400 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                      Live Matches
                    </p>
                    <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                      {liveMatches}
                    </p>
                  </div>
                  <Gamepad2 className="w-12 h-12 text-purple-400 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                      Total Matches
                    </p>
                    <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                      {matches.length}
                    </p>
                  </div>
                  <Users className="w-12 h-12 text-orange-400 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={() => navigate('/admin/tournaments/create')}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800"
                >
                  Create Tournament
                </Button>
                <Button
                  onClick={() => navigate('/admin/teams/create')}
                  className="w-full bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800"
                >
                  Add Team
                </Button>
                <Button
                  onClick={() => navigate('/admin/matches/create')}
                  className="w-full bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800"
                >
                  Create Match
                </Button>
              </CardContent>
            </Card>

            {/* Recent Tournaments */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Tournaments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tournaments.slice(0, 3).map((tournament) => (
                    <div
                      key={tournament._id}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                      onClick={() => navigate(`/admin/tournaments/${tournament._id}`)}
                    >
                      <div>
                        <p className="font-semibold">{tournament.name}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {tournament.format}
                        </p>
                      </div>
                      <Badge
                        className={
                          tournament.status === 'active'
                            ? 'bg-emerald-500'
                            : 'bg-slate-500'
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
            <Card>
              <CardHeader>
                <CardTitle>Live Matches</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {matches
                    .filter((m) => m.status === 'live')
                    .map((match) => (
                      <div
                        key={match._id}
                        className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 rounded-lg border border-red-200 dark:border-red-800 hover:shadow-lg transition-shadow cursor-pointer"
                        onClick={() => navigate(`/admin/score-counter/${match._id}`)}
                      >
                        <div className="flex-1">
                          <p className="font-bold text-lg">
                            {match.teamA.code} vs {match.teamB.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.date}
                          </p>
                        </div>
                        <Badge className="bg-red-500 animate-pulse">LIVE</Badge>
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