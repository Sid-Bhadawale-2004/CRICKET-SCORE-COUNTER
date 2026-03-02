import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { createTeam, deleteTeam } from '@/api/teams';
import { createPlayer, deletePlayer } from '@/api/players';
import { getTournaments } from '@/api/tournaments';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, Plus, Trash2, Users } from 'lucide-react';

const teamSchema = z.object({
  name: z.string().min(3, 'Team name must be at least 3 characters'),
  code: z.string().min(2).max(5, 'Team code must be 2-5 characters'),
  tournament: z.string().min(1, 'Please select a tournament'),
});

const playerSchema = z.object({
  name: z.string().min(3, 'Player name must be at least 3 characters'),
  jerseyNumber: z.string().min(1, 'Jersey number is required'),
  role: z.string().min(1, 'Please select a role'),
});

type TeamFormData = z.infer<typeof teamSchema>;
type PlayerFormData = z.infer<typeof playerSchema>;

interface Tournament {
  _id: string;
  name: string;
}

interface Player {
  _id: string;
  name: string;
  jerseyNumber: number;
  role: string;
}

interface Team {
  _id: string;
  name: string;
  code: string;
  tournament: string;
  players: Player[];
}

const playerRoles = ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'];

export function CreateTeamWithPlayers() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [createdTeams, setCreatedTeams] = useState<Team[]>([]);
  const [currentTeamId, setCurrentTeamId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteConfirmType, setDeleteConfirmType] = useState<'team' | 'player' | null>(null);
  const [deleteConfirmData, setDeleteConfirmData] = useState<{ teamId?: string; playerId?: string } | null>(null);

  const teamForm = useForm<TeamFormData>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: '',
      code: '',
      tournament: '',
    },
  });

  const playerForm = useForm<PlayerFormData>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      name: '',
      jerseyNumber: '',
      role: '',
    },
  });

  // Load tournaments on mount
  useEffect(() => {
    const loadTournaments = async () => {
      try {
        const response = await getTournaments();
        setTournaments(response.tournaments);
      } catch (error) {
        console.error('Error loading tournaments:', error);
      }
    };
    loadTournaments();
  }, []);

  const onTeamSubmit = async (data: TeamFormData) => {
    try {
      setIsLoading(true);
      console.log('Creating team with data:', data);

      const response = await createTeam({
        name: data.name,
        code: data.code.toUpperCase(),
        tournament: data.tournament,
        players: [],
      });

      if (response.success) {
        toast({
          title: 'Success',
          description: 'Team created successfully',
        });
        setCreatedTeams([
          ...createdTeams,
          {
            _id: response.team._id,
            name: response.team.name,
            code: response.team.code,
            tournament: response.team.tournament,
            players: [],
          },
        ]);
        setCurrentTeamId(response.team._id);
        teamForm.reset();
      }
    } catch (error) {
      console.error('Error creating team:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create team',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onPlayerSubmit = async (data: PlayerFormData) => {
    if (!currentTeamId) {
      toast({
        title: 'Error',
        description: 'Please create a team first',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsLoading(true);
      console.log('Creating player with data:', data);

      const response = await createPlayer({
        name: data.name,
        jerseyNumber: parseInt(data.jerseyNumber),
        role: data.role,
        team: currentTeamId,
      });

      if (response.success) {
        toast({
          title: 'Success',
          description: 'Player added successfully',
        });

        // Update the team's players
        setCreatedTeams(
          createdTeams.map((team) =>
            team._id === currentTeamId
              ? {
                  ...team,
                  players: [
                    ...team.players,
                    {
                      _id: response.player._id,
                      name: response.player.name,
                      jerseyNumber: response.player.jerseyNumber,
                      role: response.player.role,
                    },
                  ],
                }
              : team
          )
        );

        playerForm.reset();
      }
    } catch (error) {
      console.error('Error creating player:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create player',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    try {
      const resp = await deleteTeam(teamId);
      if (resp.success) {
        setCreatedTeams((prev) => prev.filter((t) => t._id !== teamId));
        if (currentTeamId === teamId) {
          setCurrentTeamId(null);
        }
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
      setDeleteConfirmType(null);
      setDeleteConfirmData(null);
    }
  };

  const handleDeletePlayer = async (playerId: string, teamId: string) => {
    try {
      const resp = await deletePlayer(playerId);
      if (resp.success) {
        setCreatedTeams(
          createdTeams.map((team) =>
            team._id === teamId
              ? { ...team, players: team.players.filter((p) => p._id !== playerId) }
              : team
          )
        );
        toast({ title: 'Deleted', description: 'Player deleted successfully' });
      }
    } catch (error) {
      console.error('Failed to delete player:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete player',
        variant: 'destructive',
      });
    } finally {
      setDeleteConfirmId(null);
      setDeleteConfirmType(null);
      setDeleteConfirmData(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Create Team & Players" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/teams')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Create Team & Players
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Create a team and add players in one flow
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-1 space-y-6">
              {/* Team Creation Card */}
              <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                <CardHeader>
                  <CardTitle className="text-lg">Create Team</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...teamForm}>
                    <form onSubmit={teamForm.handleSubmit(onTeamSubmit)} className="space-y-4">
                      {/* Tournament */}
                      <FormField
                        control={teamForm.control}
                        name="tournament"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tournament</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                                  <SelectValue placeholder="Select tournament" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-white dark:bg-slate-800">
                                {tournaments.map((tournament) => (
                                  <SelectItem key={tournament._id} value={tournament._id}>
                                    {tournament.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Team Name */}
                      <FormField
                        control={teamForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Team Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Mumbai Indians"
                                {...field}
                                className="bg-slate-50 dark:bg-slate-800"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Team Code */}
                      <FormField
                        control={teamForm.control}
                        name="code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Team Code</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., MI"
                                {...field}
                                maxLength={5}
                                className="bg-slate-50 dark:bg-slate-800 uppercase"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Submit Button */}
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {isLoading ? 'Creating...' : 'Create Team'}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Player Creation Card */}
              {currentTeamId && (
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 border-emerald-200 dark:border-emerald-700">
                  <CardHeader>
                    <CardTitle className="text-lg">Add Player</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...playerForm}>
                      <form onSubmit={playerForm.handleSubmit(onPlayerSubmit)} className="space-y-4">
                        {/* Player Name */}
                        <FormField
                          control={playerForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Player Name</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Rohit Sharma"
                                  {...field}
                                  className="bg-slate-50 dark:bg-slate-800"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Jersey Number */}
                        <FormField
                          control={playerForm.control}
                          name="jerseyNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Jersey Number</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="e.g., 45"
                                  {...field}
                                  className="bg-slate-50 dark:bg-slate-800"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Role */}
                        <FormField
                          control={playerForm.control}
                          name="role"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Role</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                                    <SelectValue placeholder="Select role" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-white dark:bg-slate-800 z-[9999]">
                                  {playerRoles.map((role) => (
                                    <SelectItem key={role} value={role}>
                                      {role}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Submit Button */}
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="w-full bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          {isLoading ? 'Adding...' : 'Add Player'}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Display Section */}
            <div className="lg:col-span-2">
              {createdTeams.length === 0 ? (
                <Card className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
                  <CardContent className="pt-12 text-center">
                    <Users className="w-16 h-16 mx-auto mb-4 text-slate-400 opacity-50" />
                    <p className="text-slate-600 dark:text-slate-400">
                      Create a team to get started
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {createdTeams.map((team) => (
                    <Card
                      key={team._id}
                      className={`transition-all ${
                        currentTeamId === team._id
                          ? 'ring-2 ring-emerald-500 bg-white dark:bg-slate-800'
                          : 'bg-white dark:bg-slate-900'
                      } border-slate-200 dark:border-slate-700`}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <CardTitle>{team.name}</CardTitle>
                              <Badge variant="outline">{team.code}</Badge>
                              {currentTeamId === team._id && (
                                <Badge className="bg-emerald-500 hover:bg-emerald-600">Active</Badge>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeleteConfirmId(team._id);
                              setDeleteConfirmType('team');
                              setDeleteConfirmData({ teamId: team._id });
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-3">
                              Players ({team.players.length})
                            </p>
                            {team.players.length === 0 ? (
                              <p className="text-sm text-slate-500 dark:text-slate-500 italic">
                                No players added yet. Select this team and add players above.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {team.players.map((player) => (
                                  <div
                                    key={player._id}
                                    className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 p-3 rounded-lg"
                                  >
                                    <div>
                                      <p className="font-medium">
                                        #{player.jerseyNumber} — {player.name}
                                      </p>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {player.role}
                                      </p>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setDeleteConfirmId(player._id);
                                        setDeleteConfirmType('player');
                                        setDeleteConfirmData({ playerId: player._id, teamId: team._id });
                                      }}
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Select Team Button */}
                          {currentTeamId !== team._id && (
                            <Button
                              onClick={() => setCurrentTeamId(team._id)}
                              className="w-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white"
                            >
                              Select to Add Players
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-white dark:bg-slate-900">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteConfirmType === 'team' ? 'Delete Team' : 'Delete Player'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirmType === 'team'
                ? 'This will remove the team and all its players. This action cannot be undone.'
                : 'This will remove the player from the team. This action cannot be undone.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex items-center gap-3">
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={async () => {
                if (deleteConfirmType === 'team' && deleteConfirmData?.teamId) {
                  await handleDeleteTeam(deleteConfirmData.teamId);
                } else if (deleteConfirmType === 'player' && deleteConfirmData?.playerId && deleteConfirmData?.teamId) {
                  await handleDeletePlayer(deleteConfirmData.playerId, deleteConfirmData.teamId);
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
  );
}
