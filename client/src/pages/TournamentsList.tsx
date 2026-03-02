import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { getTournaments, deleteTournament } from '@/api/tournaments';
import { useToast } from '@/hooks/useToast';
import { Plus, Trophy, Trash2 } from 'lucide-react';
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

interface Tournament {
  _id: string;
  name: string;
  format: string;
  oversPerInnings: number;
  status: string;
  teamsCount: number;
  matchesCount: number;
}

export function TournamentsList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTournaments = async () => {
      try {
        setLoading(true);
        console.log('Loading tournaments...');
        const response = await getTournaments();
        setTournaments(response.tournaments);
      } catch (error) {
        console.error('Error loading tournaments:', error);
        toast({
          title: 'Error',
          description: 'Failed to load tournaments',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadTournaments();
  }, [toast]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Tournaments" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Tournaments
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Manage all cricket tournaments
              </p>
            </div>
            <Button
              onClick={() => navigate('/admin/tournaments/create')}
              className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Tournament
            </Button>
          </div>

          {/* Tournaments Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">Loading tournaments...</p>
            </div>
          ) : tournaments.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-slate-400 opacity-50" />
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No tournaments yet. Create one to get started!
                </p>
                <Button
                  onClick={() => navigate('/admin/tournaments/create')}
                  className="bg-gradient-to-r from-blue-500 to-blue-700"
                >
                  Create First Tournament
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tournaments.map((tournament) => (
                <Card
                  key={tournament._id}
                  className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700"
                  onClick={() => navigate(`/admin/tournaments/${tournament._id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{tournament.name}</CardTitle>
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
                      <Trophy className="w-8 h-8 text-blue-500 opacity-50" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white dark:bg-slate-700 rounded-lg p-3">
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                          Format
                        </p>
                        <p className="font-semibold">{tournament.format}</p>
                      </div>
                      <div className="bg-white dark:bg-slate-700 rounded-lg p-3">
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                          Overs
                        </p>
                        <p className="font-semibold">{tournament.oversPerInnings}</p>
                      </div>
                      <div className="bg-white dark:bg-slate-700 rounded-lg p-3">
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                          Teams
                        </p>
                        <p className="font-semibold">{tournament.teamsCount}</p>
                      </div>
                      <div className="bg-white dark:bg-slate-700 rounded-lg p-3">
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                          Matches
                        </p>
                        <p className="font-semibold">{tournament.matchesCount}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/admin/tournaments/${tournament._id}`);
                        }}
                        className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800"
                      >
                        View Details
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            onClick={(e) => e.stopPropagation()}
                            variant="destructive"
                            className="w-full"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete tournament?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will remove the tournament and all associated teams and matches.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="flex justify-end gap-2 mt-4">
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={async () => {
                                try {
                                  const resp = await deleteTournament(tournament._id);
                                  if (resp.success) {
                                    setTournaments((prev) => prev.filter((t) => t._id !== tournament._id));
                                    toast({
                                      title: 'Deleted',
                                      description: 'Tournament deleted successfully',
                                    });
                                  }
                                } catch (error) {
                                  console.error('Failed to delete tournament:', error);
                                  toast({
                                    title: 'Error',
                                    description: 'Failed to delete tournament',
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
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
