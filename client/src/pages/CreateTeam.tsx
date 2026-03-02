import { useState } from 'react';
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
import { createTeam } from '@/api/teams';
import { getTournaments } from '@/api/tournaments';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft } from 'lucide-react';

const teamSchema = z.object({
  name: z.string().min(3, 'Team name must be at least 3 characters'),
  code: z.string().min(2).max(5, 'Team code must be 2-5 characters'),
  tournament: z.string().min(1, 'Please select a tournament'),
});

type TeamFormData = z.infer<typeof teamSchema>;

interface Tournament {
  _id: string;
  name: string;
}

export function CreateTeam() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);

  const form = useForm<TeamFormData>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: '',
      code: '',
      tournament: '',
    },
  });

  // Load tournaments on mount
  useState(() => {
    const loadTournaments = async () => {
      try {
        const response = await getTournaments();
        setTournaments(response.tournaments);
      } catch (error) {
        console.error('Error loading tournaments:', error);
      }
    };
    loadTournaments();
  });

  const onSubmit = async (data: TeamFormData) => {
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
        navigate('/admin/teams');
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

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Create Team" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-2xl mx-auto">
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
                Create Team
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Add a new team to a tournament
              </p>
            </div>
          </div>

          {/* Form Card */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
            <CardHeader>
              <CardTitle>Team Details</CardTitle>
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
                    control={form.control}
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
                        <FormDescription>
                          Enter the full name of the team
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Team Code */}
                  <FormField
                    control={form.control}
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
                        <FormDescription>
                          Short code for the team (2-5 characters)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Submit Button */}
                  <div className="flex gap-4 pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate('/admin/teams')}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800"
                    >
                      {isLoading ? 'Creating...' : 'Create Team'}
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