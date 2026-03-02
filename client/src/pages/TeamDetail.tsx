import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getTeamById, addPlayerToTeam, deletePlayerFromTeam } from '@/api/teams';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, Users, Plus, Trash2 } from 'lucide-react';
import { AdminHeader } from '@/components/AdminHeader';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

interface Player {
  _id: string;
  name: string;
  jerseyNumber: number;
  role: string;
}

interface TeamDetail {
  _id: string;
  name: string;
  code: string;
  tournament: string;
  players: Player[];
}

export function TeamDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayer, setNewPlayer] = useState({ name: '', jerseyNumber: '', role: 'Batsman' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadTeam = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await getTeamById(id);
      setTeam(response.team);
    } catch (error) {
      console.error('Error loading team:', error);
      toast({
        title: 'Error',
        description: 'Failed to load team',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [id, toast]);

  const handleAddPlayer = async () => {
    if (!id || !newPlayer.name || !newPlayer.jerseyNumber) {
      toast({ title: 'Validation Error', description: 'Name and Jersey Number are required', variant: 'destructive' });
      return;
    }
    
    try {
      setIsSubmitting(true);
      await addPlayerToTeam(id, {
        name: newPlayer.name,
        jerseyNumber: parseInt(newPlayer.jerseyNumber),
        role: newPlayer.role
      });
      toast({ title: 'Success', description: 'Player added successfully' });
      setShowAddPlayer(false);
      setNewPlayer({ name: '', jerseyNumber: '', role: 'Batsman' });
      // Reload team without full loading state
      const response = await getTeamById(id);
      setTeam(response.team);
    } catch (error) {
      console.error('Error adding player:', error);
      toast({ title: 'Error', description: 'Failed to add player', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePlayer = async (playerId: string) => {
    if (!id) return;
    try {
      await deletePlayerFromTeam(id, playerId);
      toast({ title: 'Success', description: 'Player deleted successfully' });
      // Reload team
      const response = await getTeamById(id);
      setTeam(response.team);
    } catch (error) {
      console.error('Error deleting player:', error);
      toast({ title: 'Error', description: 'Failed to delete player', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
          <AdminSidebar />
        </aside>
        <AdminHeader title="Team Details" />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
          <p className="text-slate-600 dark:text-slate-400">Loading team...</p>
        </main>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
          <AdminSidebar />
        </aside>
        <AdminHeader title="Team Details" />
        <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
          <p className="text-slate-600 dark:text-slate-400">Team not found</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title={team.name} />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/teams')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                {team.name}
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Team Code <Badge variant="outline" className="ml-2">{team.code}</Badge>
              </p>
            </div>
            <div className="flex gap-2">
               <Dialog open={showAddPlayer} onOpenChange={setShowAddPlayer}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Player
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Player</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Player Name</Label>
                      <Input 
                        placeholder="Enter player name"
                        value={newPlayer.name}
                        onChange={(e) => setNewPlayer(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Jersey Number</Label>
                      <Input 
                        type="number"
                        placeholder="e.g. 18"
                        value={newPlayer.jerseyNumber}
                        onChange={(e) => setNewPlayer(prev => ({ ...prev, jerseyNumber: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Role</Label>
                      <Select 
                        value={newPlayer.role} 
                        onValueChange={(val) => setNewPlayer(prev => ({ ...prev, role: val }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Batsman">Batsman</SelectItem>
                          <SelectItem value="Bowler">Bowler</SelectItem>
                          <SelectItem value="All-rounder">All-rounder</SelectItem>
                          <SelectItem value="Wicket-keeper">Wicket-keeper</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddPlayer(false)}>Cancel</Button>
                    <Button onClick={handleAddPlayer} disabled={isSubmitting}>
                      {isSubmitting ? 'Adding...' : 'Add Player'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Badge className="bg-emerald-500 h-10 px-4 flex items-center">{team.players.length} Players</Badge>
            </div>
          </div>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Players</CardTitle>
              <Users className="w-6 h-6 text-emerald-500" />
            </CardHeader>
            <CardContent>
              {team.players.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">No players added yet</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {team.players.map((p) => (
                    <div
                      key={p._id}
                      className="p-4 rounded-lg border bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700 relative group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-lg">{p.name}</h3>
                        <Badge variant="outline">#{p.jerseyNumber}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-slate-600 dark:text-slate-400">{p.role}</p>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Player</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {p.name}? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeletePlayer(p._id)} className="bg-red-500 hover:bg-red-600">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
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
