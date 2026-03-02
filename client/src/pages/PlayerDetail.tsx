import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getPlayerStats } from '@/api/players';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, Award, Activity, Target } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminHeader } from '@/components/AdminHeader';
import { AdminSidebar } from '@/components/AdminSidebar';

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

export function PlayerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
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
        toast({
          title: 'Error',
          description: 'Failed to load player statistics',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [id, toast]);

  const Content = () => {
    if (loading) {
        return (
          <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-8 w-48" />
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          </div>
        );
      }
    
      if (!data) {
        return (
          <div className="p-8 text-center">
            <h2 className="text-2xl font-bold">Player not found</h2>
            <Button onClick={() => navigate(-1)} className="mt-4">Go Back</Button>
          </div>
        );
      }
    
      const { player, stats } = data;
    
      return (
        <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{player.name}</h1>
              <div className="flex gap-2 text-slate-500 mt-1">
                <Badge variant="secondary">{player.team}</Badge>
                <Badge variant="outline">{player.role}</Badge>
                <Badge variant="outline">#{player.jerseyNumber}</Badge>
              </div>
            </div>
          </div>
    
          <div className="grid gap-6 md:grid-cols-2">
            {/* Batting Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Batting Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Matches</p>
                    <p className="text-2xl font-bold">{stats.matches}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Innings</p>
                    <p className="text-2xl font-bold">{stats.batting.innings}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Runs</p>
                    <p className="text-2xl font-bold text-primary">{stats.batting.runs}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Average</p>
                    <p className="text-2xl font-bold">{stats.batting.average}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Strike Rate</p>
                    <p className="text-2xl font-bold">{stats.batting.strikeRate}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Best Score</p>
                    <p className="text-2xl font-bold">{stats.batting.bestScore}</p>
                  </div>
                  <div className="col-span-2 grid grid-cols-4 gap-2 pt-4 border-t">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">100s</p>
                      <p className="font-bold">{stats.batting.centuries}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">50s</p>
                      <p className="font-bold">{stats.batting.fifties}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">4s</p>
                      <p className="font-bold">{stats.batting.fours}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">6s</p>
                      <p className="font-bold">{stats.batting.sixes}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
    
            {/* Bowling Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Bowling Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Innings</p>
                    <p className="text-2xl font-bold">{stats.bowling.innings}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Wickets</p>
                    <p className="text-2xl font-bold text-primary">{stats.bowling.wickets}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Economy</p>
                    <p className="text-2xl font-bold">{stats.bowling.economy}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Average</p>
                    <p className="text-2xl font-bold">{stats.bowling.average}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Best Bowling</p>
                    <p className="text-2xl font-bold">{stats.bowling.bestBowling}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Overs</p>
                    <p className="text-2xl font-bold">{stats.bowling.overs}</p>
                  </div>
                  <div className="col-span-2 grid grid-cols-2 gap-2 pt-4 border-t">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Maidens</p>
                      <p className="font-bold">{stats.bowling.maidens}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Runs Conceded</p>
                      <p className="font-bold">{stats.bowling.runs}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <AdminHeader />
      <div className="flex h-[calc(100vh-4rem)] pt-16">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto">
          <Content />
        </main>
      </div>
    </div>
  );
}
