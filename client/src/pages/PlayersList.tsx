import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreatePlayerForm } from "@/components/CreatePlayerForm";
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { Input } from '@/components/ui/input';
import { getTeams } from '@/api/teams';
import { getPlayers, deletePlayer } from '@/api/players';
import { useToast } from '@/hooks/useToast';
import { Plus, UserCheck, Trash2 } from 'lucide-react';

interface Player {
  _id: string;
  name: string;
  jerseyNumber: number;
  role: string;
  team: string;
}

export function PlayersList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [teamCodes, setTeamCodes] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadPlayers = async () => {
      try {
        setLoading(true);
        console.log('Loading players...');
        const [playersRes, teamsRes] = await Promise.all([getPlayers(), getTeams()]);
        setPlayers(playersRes.players);
        const codes: Record<string, string> = {};
        for (const t of teamsRes.teams) {
          codes[t._id] = t.code;
        }
        setTeamCodes(codes);
      } catch (error) {
        console.error('Error loading players:', error);
        toast({
          title: 'Error',
          description: 'Failed to load players',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadPlayers();
  }, [toast]);

  const handleDelete = async (id: string) => {
    try {
      console.log('Deleting player:', id);
      await deletePlayer(id);
      setPlayers(players.filter((p) => p._id !== id));
      toast({
        title: 'Success',
        description: 'Player deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting player:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete player',
        variant: 'destructive',
      });
    } finally {
      setDeleteConfirm(null);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Batsman':
        return 'bg-blue-500';
      case 'Bowler':
        return 'bg-red-500';
      case 'All-rounder':
        return 'bg-purple-500';
      case 'Wicket-keeper':
        return 'bg-emerald-500';
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Players" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Players
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Manage all players across teams
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Player
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Player</DialogTitle>
                  <DialogDescription>
                    Create a new player and assign them to a team.
                  </DialogDescription>
                </DialogHeader>
                <CreatePlayerForm onSuccess={() => {
                    // Refresh list
                     window.location.reload(); 
                }} />
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="mb-6">
            <Input
              placeholder="Search by player name or team code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </div>

          {/* Players Table */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">Loading players...</p>
            </div>
          ) : players.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center">
                <UserCheck className="w-16 h-16 mx-auto mb-4 text-slate-400 opacity-50" />
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No players yet. Create one to get started!
                </p>
                <Button
                  onClick={() => navigate('/admin/players/create')}
                  className="bg-gradient-to-r from-purple-500 to-purple-700"
                >
                  Create First Player
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left py-3 px-4 font-semibold">Name</th>
                        <th className="text-left py-3 px-4 font-semibold">Jersey</th>
                        <th className="text-left py-3 px-4 font-semibold">Role</th>
                        <th className="text-right py-3 px-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {players
                        .filter((p) => {
                          const code = teamCodes[p.team] || '';
                          const q = search.trim().toLowerCase();
                          if (!q) return true;
                          return p.name.toLowerCase().includes(q) || code.toLowerCase().includes(q);
                        })
                        .map((player) => (
                        <tr
                          key={player._id}
                          className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          onClick={() => navigate(`/admin/players/${player._id}`)}
                        >
                          <td className="py-3 px-4 font-semibold">
                            {player.name} {teamCodes[player.team] ? `(${teamCodes[player.team]})` : ''}
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline">#{player.jerseyNumber}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getRoleColor(player.role)}>
                              {player.role}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteConfirm(player._id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
            <AlertDialogContent className="bg-white dark:bg-slate-900">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Player</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this player? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogAction
                onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </main>
    </div>
  );
}
