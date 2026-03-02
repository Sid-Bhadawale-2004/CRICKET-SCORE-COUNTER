import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { createPlayer } from '@/api/players';
import { getTeams } from '@/api/teams';
import { useToast } from '@/hooks/useToast';
import { useEffect } from 'react';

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

interface CreatePlayerFormProps {
  onSuccess?: () => void;
}

export function CreatePlayerForm({ onSuccess }: CreatePlayerFormProps) {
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

  useEffect(() => {
    const loadTeams = async () => {
      try {
        const response = await getTeams();
        setTeams(response.teams);
      } catch (error) {
        console.error('Error loading teams:', error);
      }
    };
    loadTeams();
  }, []);

  const onSubmit = async (data: PlayerFormData) => {
    try {
      setIsLoading(true);
      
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
        form.reset();
        onSuccess?.();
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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                <SelectContent className="bg-white dark:bg-slate-800 z-[9999]">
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

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800"
        >
          {isLoading ? 'Creating...' : 'Create Player'}
        </Button>
      </form>
    </Form>
  );
}
