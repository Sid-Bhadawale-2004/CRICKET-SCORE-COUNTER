import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getMatches } from '@/api/matches';
import { useToast } from '@/hooks/useToast';
import { Calendar, MapPin, Trophy, ArrowRight, PlayCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  date: string;
  venue: string;
  oversPerInnings: number;
  currentInnings?: number;
  innings?: Array<{
    inningsNumber: number;
    totalRuns: number;
    wickets: number;
    overs: number;
  }>;
  winner?: string;
  winType?: string;
  winMargin?: number;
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
        const response = await getMatches();
        const sorted = [...response.matches].sort((a, b) => {
          const ad = new Date(a.date).getTime();
          const bd = new Date(b.date).getTime();
          if (bd !== ad) return bd - ad;
          return String(b._id).localeCompare(String(a._id));
        });
        setMatches(sorted);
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
    const interval = setInterval(loadMatches, 10000); // 10s polling for list
    return () => clearInterval(interval);
  }, [toast]);

  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'scheduled');
  const completedMatches = matches.filter((m) => m.status === 'completed');

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-12 w-48 bg-white/10" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-48 w-full bg-white/10" />
          <Skeleton className="h-48 w-full bg-white/10" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      
      {/* Live Matches Section */}
      {liveMatches.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <h2 className="text-2xl font-bold text-white tracking-wide uppercase">Live Now</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {liveMatches.map((match) => (
              <Card
                key={match._id}
                className="group bg-white/10 border-white/10 text-white backdrop-blur-md overflow-hidden hover:bg-white/15 transition-all cursor-pointer ring-1 ring-red-500/50 hover:ring-red-500"
                onClick={() => navigate(`/viewer/match/${match._id}`)}
              >
                <CardContent className="p-6 relative">
                  <div className="absolute top-0 right-0 p-2 bg-red-600 text-xs font-bold rounded-bl-lg">
                    LIVE
                  </div>
                  
                  <div className="flex justify-between items-center mb-6 mt-2">
                    <div className="text-center w-1/3">
                      <div className="text-3xl font-bold mb-1">{match.teamA.code}</div>
                      <div className="text-sm text-slate-300">{match.teamA.name}</div>
                    </div>
                    
                    <div className="text-center flex-1">
                      <div className="text-xs text-red-300 font-bold mb-1 uppercase tracking-widest">vs</div>
                      <div className="bg-black/30 px-3 py-1 rounded-full text-xs text-slate-300 inline-block">
                        {match.oversPerInnings} Overs
                      </div>
                    </div>

                    <div className="text-center w-1/3">
                      <div className="text-3xl font-bold mb-1">{match.teamB.code}</div>
                      <div className="text-sm text-slate-300">{match.teamB.name}</div>
                    </div>
                  </div>

                  <div className="bg-black/20 rounded-xl p-4 flex justify-between items-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamA._id))?.totalRuns ?? 0}/
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamA._id))?.wickets ?? 0}
                      </div>
                      <div className="text-xs text-slate-400">
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamA._id))?.overs ?? 0} Ov
                      </div>
                    </div>
                    
                    <PlayCircle className="w-8 h-8 text-red-500 group-hover:scale-110 transition-transform" />
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamB._id))?.totalRuns ?? 0}/
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamB._id))?.wickets ?? 0}
                      </div>
                      <div className="text-xs text-slate-400">
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamB._id))?.overs ?? 0} Ov
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Completed Matches Section */}
      {completedMatches.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white tracking-wide uppercase">Recent Results</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedMatches.map((match) => (
              <Card
                key={match._id}
                className="bg-white/5 border-white/10 text-white backdrop-blur-md hover:bg-white/10 transition-all group"
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-lg ${match.winner === match.teamA._id ? 'text-yellow-400' : ''}`}>
                          {match.teamA.code}
                        </span>
                        <span className="text-slate-500 text-xs">vs</span>
                        <span className={`font-bold text-lg ${match.winner === match.teamB._id ? 'text-yellow-400' : ''}`}>
                          {match.teamB.code}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {format(new Date(match.date), 'MMM d, yyyy')}
                      </div>
                    </div>
                    {match.winner && (
                      <Badge variant="outline" className="border-yellow-500/50 text-yellow-400 bg-yellow-500/10">
                        Winner: {match.winner === match.teamA._id ? match.teamA.code : match.teamB.code}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">{match.teamA.name}</span>
                      <span className="font-mono">
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamA._id))?.totalRuns ?? 0}/
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamA._id))?.wickets ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">{match.teamB.name}</span>
                      <span className="font-mono">
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamB._id))?.totalRuns ?? 0}/
                        {match.innings?.find(i => String((i as any).battingTeam?._id ?? (i as any).battingTeam) === String(match.teamB._id))?.wickets ?? 0}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 text-center">
                    <p className="text-xs text-slate-400 mb-3">
                      {match.winType === 'tie' ? 'Match Tied' : `${match.winner === match.teamA._id ? match.teamA.name : match.teamB.name} won by ${match.winMargin} ${match.winType === 'runs' ? 'Runs' : 'Wickets'}`}
                    </p>
                    <Button 
                      className="w-full bg-white/10 hover:bg-white/20 text-white border-white/10"
                      onClick={() => navigate(`/viewer/match/${match._id}/summary`)}
                    >
                      View Summary <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Scheduled Matches */}
      {upcomingMatches.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-bold text-white tracking-wide uppercase">Upcoming</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingMatches.map((match) => (
              <Card
                key={match._id}
                className="bg-white/5 border-white/10 text-white backdrop-blur-md"
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-1">{match.teamA.code}</div>
                      <div className="text-xs text-slate-400">{match.teamA.name}</div>
                    </div>
                    <div className="text-xs font-bold text-slate-500">VS</div>
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-1">{match.teamB.code}</div>
                      <div className="text-xs text-slate-400">{match.teamB.name}</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-slate-300">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      {format(new Date(match.date), 'PPP p')}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-300">
                      <MapPin className="w-4 h-4 text-red-400" />
                      {match.venue}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {matches.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-xl">No matches found</p>
        </div>
      )}
    </div>
  );
}
