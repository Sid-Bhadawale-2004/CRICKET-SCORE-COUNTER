import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getPlayerStats } from '@/api/players';
import { Skeleton } from '@/components/ui/skeleton';
import { Award, Target, Activity, Zap, TrendingUp } from 'lucide-react';

// Reusing interfaces from PlayerDetail
interface PlayerStats {
  matches: number;
  batting: {
    innings: number;
    runs: number;
    balls: number;
    fours: number;
    sixes: number;
    average: string;
    strikeRate: string;
    bestScore: string;
    centuries: number;
    fifties: number;
    notOuts: number;
  };
  bowling: {
    innings: number;
    overs: number;
    runs: number;
    wickets: number;
    maidens: number;
    average: string;
    economy: string;
    bestBowling: string;
  };
}

interface Player {
  _id: string;
  name: string;
  jerseyNumber: number;
  role: string;
  team: string;
}

export function ViewerPlayerDetail() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ player: Player; stats: PlayerStats } | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await getPlayerStats(id);
        setData(res);
      } catch (error) {
        console.error('Error loading player stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full bg-white/10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 bg-white/10" />
            <Skeleton className="h-4 w-32 bg-white/10" />
          </div>
        </div>
        <Skeleton className="h-64 w-full bg-white/10" />
      </div>
    );
  }

  if (!data) return <div className="text-white text-center text-xl mt-10">Player not found</div>;

  const { player, stats } = data;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-xl">
        <div className="h-24 w-24 md:h-32 md:w-32 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-3xl md:text-5xl font-bold text-white shadow-2xl ring-4 ring-white/20">
          {player.name.charAt(0)}
        </div>
        <div className="text-center md:text-left flex-1">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{player.name}</h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            
            <span className="px-3 py-1 bg-purple-500/20 text-purple-200 rounded-full text-sm border border-purple-500/30 backdrop-blur-sm">
              {player.role}
            </span>
            <span className="px-3 py-1 bg-slate-500/20 text-slate-200 rounded-full text-sm border border-slate-500/30 backdrop-blur-sm">
              Jersey #{player.jerseyNumber}
            </span>
          </div>
          <div className="mt-6 flex gap-8 justify-center md:justify-start">
            <div className="text-center">
              <p className="text-sm text-slate-400">Matches</p>
              <p className="text-2xl font-bold text-white">{stats.matches}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-400">Runs</p>
              <p className="text-2xl font-bold text-white">{stats.batting.runs}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-400">Wickets</p>
              <p className="text-2xl font-bold text-white">{stats.bowling.wickets}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Batting Stats */}
        <Card className="bg-white/10 border-white/10 text-white backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Activity className="h-6 w-6 text-green-400" />
              Batting Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Innings</p>
                <p className="text-xl font-bold">{stats.batting.innings}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Runs</p>
                <p className="text-xl font-bold text-green-400">{stats.batting.runs}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Average</p>
                <p className="text-xl font-bold">{stats.batting.average}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Strike Rate</p>
                <p className="text-xl font-bold">{stats.batting.strikeRate}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Best Score</p>
                <p className="text-xl font-bold text-yellow-400">{stats.batting.bestScore}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Balls Faced</p>
                <p className="text-xl font-bold">{stats.batting.balls}</p>
              </div>
            </div>
            
            <div className="flex gap-4 pt-4 border-t border-white/10">
              <div className="flex-1 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-center">
                <p className="text-xs text-yellow-200">Centuries</p>
                <p className="text-lg font-bold text-yellow-400">{stats.batting.centuries}</p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-slate-500/10 border border-slate-500/20 text-center">
                <p className="text-xs text-slate-200">Fifties</p>
                <p className="text-lg font-bold text-slate-300">{stats.batting.fifties}</p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-center">
                <p className="text-xs text-blue-200">Fours</p>
                <p className="text-lg font-bold text-blue-400">{stats.batting.fours}</p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-center">
                <p className="text-xs text-purple-200">Sixes</p>
                <p className="text-lg font-bold text-purple-400">{stats.batting.sixes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bowling Stats */}
        <Card className="bg-white/10 border-white/10 text-white backdrop-blur-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Target className="h-6 w-6 text-red-400" />
              Bowling Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Innings</p>
                <p className="text-xl font-bold">{stats.bowling.innings}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Wickets</p>
                <p className="text-xl font-bold text-red-400">{stats.bowling.wickets}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Economy</p>
                <p className="text-xl font-bold">{stats.bowling.economy}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Average</p>
                <p className="text-xl font-bold">{stats.bowling.average}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Best Bowling</p>
                <p className="text-xl font-bold text-yellow-400">{stats.bowling.bestBowling}</p>
              </div>
              <div className="p-4 rounded-xl bg-black/20 text-center">
                <p className="text-sm text-slate-400 mb-1">Overs</p>
                <p className="text-xl font-bold">{stats.bowling.overs}</p>
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t border-white/10">
              <div className="flex-1 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                <p className="text-xs text-green-200">Maidens</p>
                <p className="text-lg font-bold text-green-400">{stats.bowling.maidens}</p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
                <p className="text-xs text-red-200">Runs Conceded</p>
                <p className="text-lg font-bold text-red-400">{stats.bowling.runs}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
