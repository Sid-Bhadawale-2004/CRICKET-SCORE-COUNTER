import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getMatches } from '@/api/matches';
import { useToast } from '@/hooks/useToast';
import { BarChart3, ArrowRight } from 'lucide-react';

interface Match {
  _id: string;
  teamA: { name: string; code: string };
  teamB: { name: string; code: string };
  status: string;
  date: string;
  venue: string;
}

export function LiveScoreViewer() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMatches = async () => {
      try {
        setLoading(true);
        console.log('Loading matches for viewer...');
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
    // Refresh every 5 seconds
    const interval = setInterval(loadMatches, 5000);
    return () => clearInterval(interval);
  }, [toast]);

  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'scheduled');
  const completedMatches = matches.filter((m) => m.status === 'completed');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Cricket Score Viewer</h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">Live Scores</p>
            </div>
          </div>
          <Button
            onClick={() => navigate('/')}
            variant="outline"
          >
            Back to Home
          </Button>
        </div>
      </header>

      <main className="pt-20 pb-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Live Matches */}
          {liveMatches.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-red-600 dark:text-red-400">
                🔴 Live Matches
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {liveMatches.map((match) => (
                  <Card
                    key={match._id}
                    className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 border-red-200 dark:border-red-800 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigate(`/viewer/match/${match._id}`)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <Badge className="bg-red-500 animate-pulse">LIVE</Badge>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {match.date}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-center flex-1">
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            {match.teamA.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.teamA.name}
                          </p>
                        </div>
                        <div className="px-4">
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                            vs
                          </p>
                        </div>
                        <div className="text-center flex-1">
                          <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                            {match.teamB.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.teamB.name}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                        📍 {match.venue}
                      </p>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/viewer/match/${match._id}`);
                        }}
                        className="w-full bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800"
                      >
                        Watch Live
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Matches */}
          {upcomingMatches.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-blue-600 dark:text-blue-400">
                📅 Upcoming Matches
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingMatches.map((match) => (
                  <Card
                    key={match._id}
                    className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800"
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <Badge className="bg-blue-500">SCHEDULED</Badge>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {match.date}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-center flex-1">
                          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            {match.teamA.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.teamA.name}
                          </p>
                        </div>
                        <div className="px-4">
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                            vs
                          </p>
                        </div>
                        <div className="text-center flex-1">
                          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {match.teamB.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.teamB.name}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        📍 {match.venue}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Completed Matches */}
          {completedMatches.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-slate-600 dark:text-slate-400">
                ✅ Completed Matches
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {completedMatches.map((match) => (
                  <Card
                    key={match._id}
                    className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700"
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <Badge className="bg-slate-500">COMPLETED</Badge>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {match.date}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-center flex-1">
                          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            {match.teamA.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.teamA.name}
                          </p>
                        </div>
                        <div className="px-4">
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                            vs
                          </p>
                        </div>
                        <div className="text-center flex-1">
                          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {match.teamB.code}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {match.teamB.name}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        📍 {match.venue}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* No Matches */}
          {loading === false && matches.length === 0 && (
            <Card>
              <CardContent className="pt-12 text-center">
                <BarChart3 className="w-16 h-16 mx-auto mb-4 text-slate-400 opacity-50" />
                <p className="text-slate-600 dark:text-slate-400">
                  No matches available at the moment
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}