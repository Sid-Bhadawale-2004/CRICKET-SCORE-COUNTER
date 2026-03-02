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
import { createPlayer } from '@/api/players';
import { getTeams } from '@/api/teams';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft } from 'lucide-react';

const playerSchema = z.object({
  name: z.string().min(3, 'Player name must be at least 3 characters'),
  jerseyNumber: z.string().min(1, 'Jersey number is required'),
  role: z.string().min(1, 'Please select a role'),
  team: z.string().min(1, 'Please select a team'),
});

type PlayerFormData = z.infer<typeof playerSchema>;

interface Team {
  _id: string;
  name: string;
  code: string;
}

const playerRoles = ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'];

export function CreatePlayer() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);

  const form = useForm<PlayerFormData>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      name: '',
      jerseyNumber: '',
      role: '',
      team: '',
    },
  });

  // Load teams on mount
  useState(() => {
    const loadTeams = async () => {
      try {
        const response = await getTeams();
        setTeams(response.teams);
      } catch (error) {
        console.error('Error loading teams:', error);
      }
    };
    loadTeams();
  });

  const onSubmit = async (data: PlayerFormData) => {
    try {
      setIsLoading(true);
      console.log('Creating player with data:', data);
      
      const response = await createPlayer({
        name: data.name,
        jerseyNumber: parseInt(data.jerseyNumber),
        role: data.role,
        team: data.team,
      });

      if (response.success) {
        toast({
          title: 'Success',
          description: 'Player created successfully',
        });
        navigate('/admin/players');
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

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <aside className="hidden md:block w-64 fixed h-full border-r bg-card z-40 pt-16">
        <AdminSidebar />
      </aside>
      <AdminHeader title="Create Player" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/players')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Create Player
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Add a new player to a team
              </p>
            </div>
          </div>

          {/* Form Card */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
            <CardHeader>
              <CardTitle>Player Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Team */}
                  <FormField
                    control={form.control}
                    name="team"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                              <SelectValue placeholder="Select team" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white dark:bg-slate-800">
                            {teams.map((team) => (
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

                  {/* Player Name */}
                  <FormField
                    control={form.control}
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
                        <FormDescription>
                          Enter the full name of the player
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Jersey Number */}
                  <FormField
                    control={form.control}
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
                        <FormDescription>
                          Player's jersey number
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Role */}
                  <FormField
                    control={form.control}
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
                          <SelectContent className="bg-white dark:bg-slate-800">
                            {playerRoles.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Select the player's primary role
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
                      onClick={() => navigate('/admin/players')}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800"
                    >
                      {isLoading ? 'Creating...' : 'Create Player'}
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