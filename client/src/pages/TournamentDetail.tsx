import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { getTournamentById } from '@/api/tournaments';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, Plus } from 'lucide-react';

interface Team {
  _id: string;
  name: string;
  code: string;
  playersCount: number;
}

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  date: string;
}

interface TournamentDetail {
  _id: string;
  name: string;
  format: string;
  oversPerInnings: number;
  status: string;
  teams: Team[];
  matches: Match[];
}

export function TournamentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tournament, setTournament] = useState<TournamentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTournament = async () => {
      if (!id) return;
      try {
        setLoading(true);
        console.log('Loading tournament:', id);
        const response = await getTournamentById(id);
        setTournament(response.tournament);
      } catch (error) {
        console.error('Error loading tournament:', error);
        toast({
          title: 'Error',
          description: 'Failed to load tournament',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadTournament();
  }, [id, toast]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
          <AdminSidebar />
        </aside>
        <AdminHeader title="Loading..." />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
          <p className="text-slate-600 dark:text-slate-400">Loading tournament...</p>
        </main>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
          <AdminSidebar />
        </aside>
        <AdminHeader title="Not Found" />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
          <p className="text-slate-600 dark:text-slate-400">Tournament not found</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title={tournament.name} />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/tournaments')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {tournament.name}
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                {tournament.format} • {tournament.oversPerInnings} Overs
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

          {/* Teams Section */}
          <Card className="mb-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Teams ({tournament.teams.length})</CardTitle>
              <Button
                onClick={() => navigate('/admin/teams/create')}
                size="sm"
                className="bg-gradient-to-r from-blue-500 to-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Team
              </Button>
            </CardHeader>
            <CardContent>
              {tournament.teams.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">No teams added yet</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tournament.teams.map((team) => (
                    <div
                      key={team._id}
                      className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-lg">{team.name}</h3>
                        <Badge variant="outline">{team.code}</Badge>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {team.playersCount} Players
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Matches Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Matches ({tournament.matches.length})</CardTitle>
              <Button
                onClick={() => navigate('/admin/matches/create')}
                size="sm"
                className="bg-gradient-to-r from-purple-500 to-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Match
              </Button>
            </CardHeader>
            <CardContent>
              {tournament.matches.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">No matches scheduled yet</p>
              ) : (
                <div className="space-y-3">
                  {tournament.matches.map((match) => (
                    <div
                      key={match._id}
                      className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      <div>
                        <p className="font-bold">
                          {match.teamA.name} vs {match.teamB.name}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                          {match.teamA.code} vs {match.teamB.code}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {match.date}
                        </p>
                      </div>
                      <Badge
                        className={
                          match.status === 'live'
                            ? 'bg-red-500 animate-pulse'
                            : match.status === 'completed'
                              ? 'bg-slate-500'
                              : 'bg-blue-500'
                        }
                      >
                        {match.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
