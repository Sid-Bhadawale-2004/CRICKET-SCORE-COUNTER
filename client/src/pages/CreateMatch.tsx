import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { AdminSidebar } from '@/components/AdminSidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { createMatch } from '@/api/matches';
import { getTournaments } from '@/api/tournaments';
import { getTeams } from '@/api/teams';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft } from 'lucide-react';

const matchSchema = z.object({
  tournament: z.string().min(1, 'Please select a tournament'),
  teamA: z.string().min(1, 'Please select team A'),
  teamB: z.string().min(1, 'Please select team B'),
  date: z.string().min(1, 'Please select a date'),
  venue: z.string().min(3, 'Venue must be at least 3 characters'),
  oversPerInnings: z.number().min(1, 'Overs must be at least 1'),
  useCustomOvers: z.boolean().default(false),
});

type MatchFormData = z.infer<typeof matchSchema>;

interface Tournament {
  _id: string;
  name: string;
  oversPerInnings: number;
}

interface Team {
  _id: string;
  name: string;
  code: string;
}

export function CreateMatch() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  const form = useForm<MatchFormData>({
    resolver: zodResolver(matchSchema),
    defaultValues: {
      tournament: '',
      teamA: '',
      teamB: '',
      date: '',
      venue: '',
      oversPerInnings: 20,
      useCustomOvers: false,
    },
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const tournamentsRes = await getTournaments();
        setTournaments(tournamentsRes.tournaments);
      } catch (error) {
        console.error('Error loading tournaments:', error);
      }
    };
    loadData();
  }, []);

  const fetchTeamsForTournament = async (tId: string) => {
    try {
      if (!tId) {
        setTeams([]);
        return;
      }
      const teamsRes = await getTeams(tId);
      setTeams(teamsRes.teams);
      form.setValue('teamA', '');
      form.setValue('teamB', '');
    } catch (error) {
      console.error('Error loading teams:', error);
    }
  };

  const onSubmit = async (data: MatchFormData) => {
    try {
      setIsLoading(true);
      console.log('Creating match with data:', data);
      
      const tournament = tournaments.find((t) => t._id === data.tournament);
      
      // Use custom overs if provided, otherwise use tournament default
      const oversPerInnings = data.useCustomOvers ? data.oversPerInnings : (tournament?.oversPerInnings || 20);
      
      const response = await createMatch({
        tournament: data.tournament,
        teamA: data.teamA,
        teamB: data.teamB,
        date: data.date,
        venue: data.venue,
        oversPerInnings,
      });

      if (response.success) {
        toast({
          title: 'Success',
          description: 'Match created successfully',
        });
        navigate('/admin/matches');
      }
    } catch (error) {
      console.error('Error creating match:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create match',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Create Match" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/matches')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Create Match
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Set up a new cricket match
              </p>
            </div>
          </div>

          {/* Form Card */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
            <CardHeader>
              <CardTitle>Match Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Tournament */}
                  <FormField
                    control={form.control}
                    name="tournament"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tournament</FormLabel>
                        <Select
                          onValueChange={async (value) => {
                            field.onChange(value);
                            const tournament = tournaments.find((t) => t._id === value);
                            setSelectedTournament(tournament || null);
                            await fetchTeamsForTournament(value);
                          }}
                          defaultValue={field.value}
                        >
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

                  {/* Team A */}
                  <FormField
                    control={form.control}
                    name="teamA"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team A</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                              <SelectValue placeholder="Select team A" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white dark:bg-slate-800">
                            {Array.from(new Map(teams.map(t => [t.name, t])).values())
                              .filter(t => t._id !== form.watch('teamB'))
                              .map((team) => (
                              <SelectItem key={team._id} value={team._id}>
                                {team.name} ({team.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Team B */}
                  <FormField
                    control={form.control}
                    name="teamB"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team B</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                              <SelectValue placeholder="Select team B" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white dark:bg-slate-800">
                            {Array.from(new Map(teams.map(t => [t.name, t])).values())
                              .filter(t => t._id !== form.watch('teamA'))
                              .map((team) => (
                              <SelectItem key={team._id} value={team._id}>
                                {team.name} ({team.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Date */}
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Match Date</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            min={new Date().toISOString().split('T')[0]}
                            {...field}
                            className="bg-slate-50 dark:bg-slate-800"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Custom Overs Toggle */}
                  <FormField
                    control={form.control}
                    name="useCustomOvers"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between">
                        <FormLabel>Use Custom Overs</FormLabel>
                        <FormControl>
                          <input
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            className="w-4 h-4 accent-purple-600"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Custom Overs Input */}
                  {form.watch('useCustomOvers') && (
                    <FormField
                      control={form.control}
                      name="oversPerInnings"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Overs per Innings</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              max="50"
                              placeholder="e.g., 1 for T5, 2 for T10, 20 for ODI"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              className="bg-slate-50 dark:bg-slate-800"
                            />
                          </FormControl>
                          <FormDescription>
                            Enter number of overs (1-50). Examples: 1 = T5, 2 = T10, 5 = T20, 20 = ODI
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Submit Button */}
                  <FormField
                    control={form.control}
                    name="venue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Venue</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Wankhede Stadium"
                            {...field}
                            className="bg-slate-50 dark:bg-slate-800"
                          />
                        </FormControl>
                        <FormDescription>
                          Enter the match venue
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Overs Info */}
                  {selectedTournament && (
                    <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold">Overs per Innings:</span>{' '}
                        {selectedTournament.oversPerInnings}
                      </p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="flex gap-4 pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate('/admin/matches')}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800"
                    >
                      {isLoading ? 'Creating...' : 'Create Match'}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
