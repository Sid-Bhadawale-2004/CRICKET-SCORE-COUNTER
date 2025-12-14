import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getMatches } from '@/api/matches';
import { useToast } from '@/hooks/useToast';
import { Plus, Gamepad2, Activity, Play } from 'lucide-react';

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
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 pt-20 pb-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gradient-primary mb-2">
                Cricket Matches
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Manage matches and track live scores
              </p>
            </div>
            <Button
              onClick={() => navigate('/admin/matches/create')}
              className="btn-gradient-primary"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Match
            </Button>
          </div>

          {/* Matches Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-slate-600 dark:text-slate-400 text-lg">Loading matches...</p>
            </div>
          ) : matches.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="pt-12 pb-12 text-center">
                <Gamepad2 className="w-20 h-20 mx-auto mb-6 text-indigo-400 opacity-70" />
                <h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">
                  No matches yet
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
                  Create your first match to start tracking scores!
                </p>
                <Button
                  onClick={() => navigate('/admin/matches/create')}
                  className="btn-gradient-primary text-lg px-8 py-6"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create First Match
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-5">
              {matches.map((match) => (
                <Card
                  key={match._id}
                  className="glass-card hover:shadow-2xl transition-all duration-300 hover:scale-[1.01] cursor-pointer overflow-hidden"
                >
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-8 mb-4">
                          <div className="text-center flex-1">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                              Team A
                            </p>
                            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                              {match.teamA.code}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                              {match.teamA.name}
                            </p>
                          </div>
                          <div className="text-center px-4">
                            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold text-lg px-4 py-2 rounded-full shadow-lg">
                              VS
                            </div>
                          </div>
                          <div className="text-center flex-1">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                              Team B
                            </p>
                            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                              {match.teamB.code}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                              {match.teamB.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
                          <span className="flex items-center gap-1">
                            📍 {match.venue}
                          </span>
                          <span className="flex items-center gap-1">
                            📅 {match.date}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <Badge className={`${getStatusColor(match.status)} text-sm px-4 py-1 font-semibold`}>
                          {match.status === 'live' && <Activity className="w-4 h-4 mr-1 inline" />}
                          {match.status.toUpperCase()}
                        </Badge>
                        {(match.status === 'live' || match.status === 'scheduled') && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              console.log('Navigating to score counter for match:', match._id);
                              navigate(`/admin/score-counter/${match._id}`);
                            }}
                            className={
                              match.status === 'live'
                                ? 'btn-gradient-danger text-base px-6 py-5 font-bold'
                                : 'btn-gradient-success text-base px-6 py-5 font-bold'
                            }
                            size="lg"
                          >
                            {match.status === 'live' ? (
                              <>
                                <Activity className="w-5 h-5 mr-2 animate-pulse" />
                                Update Score
                              </>
                            ) : (
                              <>
                                <Play className="w-5 h-5 mr-2" />
                                Start Match
                              </>
                            )}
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