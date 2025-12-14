import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getMatches } from '@/api/matches';
import { useToast } from '@/hooks/useToast';
import { Plus, Gamepad2 } from 'lucide-react';

interface Match {
  _id: string;
  teamA: { name: string; code: string };
  teamB: { name: string; code: string };
  status: string;
  date: string;
  venue: string;
}

export function MatchesList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMatches = async () => {
      try {
        setLoading(true);
        console.log('Loading matches...');
        const response = await getMatches();
        setMatches(response.matches);
      } catch (error) {
        console.error('Error loading matches:', error);
        toast({
          title: 'Error',
          description: 'Failed to load matches',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, [toast]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live':
        return 'bg-red-500 animate-pulse';
      case 'completed':
        return 'bg-slate-500';
      case 'scheduled':
        return 'bg-blue-500';
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Matches
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Manage all cricket matches
              </p>
            </div>
            <Button
              onClick={() => navigate('/admin/matches/create')}
              className="bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Match
            </Button>
          </div>

          {/* Matches Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">Loading matches...</p>
            </div>
          ) : matches.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center">
                <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-slate-400 opacity-50" />
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No matches yet. Create one to get started!
                </p>
                <Button
                  onClick={() => navigate('/admin/matches/create')}
                  className="bg-gradient-to-r from-purple-500 to-purple-700"
                >
                  Create First Match
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <Card
                  key={match._id}
                  className="hover:shadow-lg transition-shadow bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700 cursor-pointer"
                  onClick={() => navigate(`/admin/matches/${match._id}`)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="text-center">
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                              Team A
                            </p>
                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                              {match.teamA.code}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {match.teamA.name}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                              vs
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                              Team B
                            </p>
                            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                              {match.teamB.code}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {match.teamB.name}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          📍 {match.venue} • 📅 {match.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(match.status)}>
                          {match.status.toUpperCase()}
                        </Badge>
                        {match.status === 'live' && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/admin/score-counter/${match._id}`);
                            }}
                            className="mt-2 bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800"
                            size="sm"
                          >
                            Update Score
                          </Button>
                        )}
                      </div>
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