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
import { createTournament } from '@/api/tournaments';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft } from 'lucide-react';

const tournamentSchema = z.object({
  name: z.string().min(3, 'Tournament name must be at least 3 characters'),
  format: z.string().min(1, 'Please select a format'),
  oversPerInnings: z.string().min(1, 'Please select overs per innings'),
});

type TournamentFormData = z.infer<typeof tournamentSchema>;

export function CreateTournament() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<TournamentFormData>({
    resolver: zodResolver(tournamentSchema),
    defaultValues: {
      name: '',
      format: '',
      oversPerInnings: '',
    },
  });

  const onSubmit = async (data: TournamentFormData) => {
    try {
      setIsLoading(true);
      console.log('Creating tournament with data:', data);
      
      const response = await createTournament({
        name: data.name,
        format: data.format,
        oversPerInnings: parseInt(data.oversPerInnings),
      });

      if (response.success) {
        toast({
          title: 'Success',
          description: 'Tournament created successfully',
        });
        navigate('/admin/tournaments');
      }
    } catch (error) {
      console.error('Error creating tournament:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create tournament',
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
      <AdminHeader title="Create Tournament" />
      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8 mt-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/tournaments')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Create Tournament
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Set up a new cricket tournament
              </p>
            </div>
          </div>

          {/* Form Card */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
            <CardHeader>
              <CardTitle>Tournament Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Tournament Name */}
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tournament Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., IPL 2024, T20 World Cup"
                            {...field}
                            className="bg-slate-50 dark:bg-slate-800"
                          />
                        </FormControl>
                        <FormDescription>
                          Enter a unique name for your tournament
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Format */}
                  <FormField
                    control={form.control}
                    name="format"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tournament Format</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white dark:bg-slate-800">
                            <SelectItem value="Group Stage">Group Stage</SelectItem>
                            <SelectItem value="Knockout">Knockout</SelectItem>
                            <SelectItem value="Round Robin">Round Robin</SelectItem>
                            <SelectItem value="League">League</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Choose the tournament format
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Overs Per Innings */}
                  <FormField
                    control={form.control}
                    name="oversPerInnings"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Overs Per Innings</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-slate-50 dark:bg-slate-800">
                              <SelectValue placeholder="Select overs" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white dark:bg-slate-800">
                            <SelectItem value="5">5 Overs</SelectItem>
                            <SelectItem value="10">10 Overs</SelectItem>
                            <SelectItem value="20">20 Overs (T20)</SelectItem>
                            <SelectItem value="50">50 Overs (ODI)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Set the number of overs for each innings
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
                      onClick={() => navigate('/admin/tournaments')}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800"
                    >
                      {isLoading ? 'Creating...' : 'Create Tournament'}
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