import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { getTeams, deleteTeam } from '@/api/teams';
import { useToast } from '@/hooks/useToast';
import { Plus, Users, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Team {
  _id: string;
  name: string;
  code: string;
  tournament: string;
  players: Array<{ _id: string; name: string }>;
}

export function TeamsList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    const loadTeams = async () => {
      try {
        setLoading(true);
        console.log('Loading teams...');
        const response = await getTeams();
        setTeams(response.teams);
      } catch (error) {
        console.error('Error loading teams:', error);
        toast({
          title: 'Error',
          description: 'Failed to load teams',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadTeams();
  }, [toast]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Teams" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Teams
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Manage all teams in tournaments
              </p>
            </div>
            <Button
              onClick={() => navigate('/admin/teams/create-with-players')}
              className="bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Team & Players
            </Button>
          </div>

          {/* Teams Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">Loading teams...</p>
            </div>
          ) : teams.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center">
                <Users className="w-16 h-16 mx-auto mb-4 text-slate-400 opacity-50" />
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No teams yet. Create one to get started!
                </p>
                <Button
                  onClick={() => navigate('/admin/teams/create')}
                  className="bg-gradient-to-r from-emerald-500 to-emerald-700"
                >
                  Create First Team
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teams.map((team) => (
                <Card
                  key={team._id}
                  className="hover:shadow-lg transition-shadow bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{team.name}</CardTitle>
                        <Badge variant="outline">{team.code}</Badge>
                      </div>
                      <Users className="w-8 h-8 text-emerald-500 opacity-50" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-white dark:bg-slate-700 rounded-lg p-3">
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                        Players
                      </p>
                      <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                        {team.players.length}
                      </p>
                    </div>
                    <Button
                      onClick={() => navigate(`/admin/teams/${team._id}`)}
                      className="w-full bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800"
                    >
                      View Team
                    </Button>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteConfirmId(team._id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
            <AlertDialogContent className="bg-white dark:bg-slate-900">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Team</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove the team, its players, and any matches involving it. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="flex items-center gap-3">
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700"
                  onClick={async () => {
                    if (!deleteConfirmId) return;
                    try {
                      const resp = await deleteTeam(deleteConfirmId);
                      if (resp.success) {
                        setTeams((prev) => prev.filter((t) => t._id !== deleteConfirmId));
                        toast({ title: 'Deleted', description: 'Team deleted successfully' });
                      }
                    } catch (error) {
                      console.error('Failed to delete team:', error);
                      toast({
                        title: 'Error',
                        description: 'Failed to delete team',
                        variant: 'destructive',
                      });
                    } finally {
                      setDeleteConfirmId(null);
                    }
                  }}
                >
                  Delete
                </AlertDialogAction>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </div>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </main>
    </div>
  );
}
