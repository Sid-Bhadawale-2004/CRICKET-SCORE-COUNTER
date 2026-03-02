import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getMatchById } from '@/api/matches';
import { getTeamById } from '@/api/teams';
import { useToast } from '@/hooks/useToast';
import { Trophy, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { FullBattingScorecard } from '@/components/FullBattingScorecard';
import { FullBowlingScorecard } from '@/components/FullBowlingScorecard';
import { BattingCard } from '@/components/BattingCard';
import { BowlingCard } from '@/components/BowlingCard';
import { Skeleton } from '@/components/ui/skeleton';

interface Player {
  _id: string;
  name: string;
  jerseyNumber: number;
}

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  date: string;
  venue: string;
  oversPerInnings: number;
  currentInnings?: number;
  innings?: any[];
  winner?: string;
  winType?: string;
  winMargin?: number;
}

export function ViewerMatch() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [teamAPlayers, setTeamAPlayers] = useState<Player[]>([]);
  const [teamBPlayers, setTeamBPlayers] = useState<Player[]>([]);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({
    scorecard: true,
    batting: true,
    bowling: true
  });

  const toggleCard = (card: string) => {
    setExpandedCards(prev => ({ ...prev, [card]: !prev[card] }));
  };

  useEffect(() => {
    const loadMatch = async () => {
      if (!id) return;
      try {
        const data = await getMatchById(id);
        setMatch(data.match);
        
        // Redirect if completed
        if (data.match.status === 'completed') {
            navigate(`/viewer/match/${id}/summary`);
        }

        if (data.match.teamA?._id) {
          const ta = await getTeamById(data.match.teamA._id);
          setTeamAPlayers(ta.team?.players || []);
        }
        if (data.match.teamB?._id) {
          const tb = await getTeamById(data.match.teamB._id);
          setTeamBPlayers(tb.team?.players || []);
        }
      } catch (error) {
        console.error('Error loading match:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMatch();
    const interval = setInterval(loadMatch, 5000);
    return () => clearInterval(interval);
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full bg-white/10" />
        <Skeleton className="h-64 w-full bg-white/10" />
      </div>
    );
  }

  if (!match) return <div className="text-white text-center">Match not found</div>;

  const currentInningsIndex = (match.currentInnings || 1) - 1;
  const currentInningsData = match.innings?.[currentInningsIndex];
  const battingTeamId = currentInningsData?.battingTeam
    ? (typeof currentInningsData.battingTeam === 'object'
        ? currentInningsData.battingTeam._id
        : currentInningsData.battingTeam)
    : undefined;
  const bowlingTeamId = currentInningsData?.bowlingTeam
    ? (typeof currentInningsData.bowlingTeam === 'object'
        ? currentInningsData.bowlingTeam._id
        : currentInningsData.bowlingTeam)
    : undefined;

  const battingTeamName = battingTeamId === match.teamA._id ? match.teamA.name : match.teamB.name;
  const bowlingTeamName = bowlingTeamId === match.teamA._id ? match.teamA.name : match.teamB.name;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {match.currentInnings === 2 && (
        <Card className="bg-yellow-500/10 border-yellow-400/30 text-yellow-200 backdrop-blur-md">
          <CardContent className="p-4 text-center font-bold">
            Needs {Math.max(0, ((match.innings?.[0]?.totalRuns || 0) + 1) - (match.innings?.[1]?.totalRuns || 0))} off {Math.max(0, (match.oversPerInnings * 6) - (((match.innings?.[1]?.overs || 0) * 6) + (match.innings?.[1]?.balls || 0)))} balls
          </CardContent>
        </Card>
      )}
      
      {/* Live Score Header */}
      <Card className="bg-white/10 border-white/10 text-white backdrop-blur-md">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              <span className="font-bold text-red-400 uppercase tracking-widest text-sm">Live Match</span>
            </div>
            <div className="text-slate-400 text-sm">
              {match.venue}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
             {/* Team A */}
            <div className={`text-center flex-1 ${battingTeamId === match.teamA._id ? 'scale-110 transition-transform' : 'opacity-70'}`}>
              <h2 className="text-3xl font-bold mb-1">{match.teamA.code}</h2>
              <p className="text-sm text-slate-300">{match.teamA.name}</p>
              {battingTeamId === match.teamA._id && <p className="text-xs text-green-400 mt-1">Batting</p>}
            </div>

            {/* Score */}
            <div className="bg-black/30 px-8 py-4 rounded-2xl text-center min-w-[200px] border border-white/5">
               <div className="text-5xl font-black tracking-tighter mb-1">
                 {currentInningsData?.totalRuns ?? 0}/{currentInningsData?.wickets ?? 0}
               </div>
               <div className="text-slate-300 text-lg">
                 Overs: {currentInningsData?.overs ?? 0}
               </div>
               <div className="text-xs text-slate-400 mt-2">
                 Target: {match.currentInnings === 2 ? (match.innings?.[0].totalRuns || 0) + 1 : '-'}
               </div>
            </div>

            {/* Team B */}
            <div className={`text-center flex-1 ${battingTeamId === match.teamB._id ? 'scale-110 transition-transform' : 'opacity-70'}`}>
              <h2 className="text-3xl font-bold mb-1">{match.teamB.code}</h2>
              <p className="text-sm text-slate-300">{match.teamB.name}</p>
              {battingTeamId === match.teamB._id && <p className="text-xs text-green-400 mt-1">Batting</p>}
            </div>
          </div>
          
          <div className="mt-6 text-center text-sm text-slate-300 border-t border-white/10 pt-4">
            Innings {match.currentInnings} of 2 • {match.oversPerInnings} Overs Match
          </div>
        </CardContent>
      </Card>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Batting Card */}
        <div className="space-y-4">
          <div 
            className="flex items-center justify-between bg-white/10 p-4 rounded-lg cursor-pointer hover:bg-white/20 transition-colors"
            onClick={() => toggleCard('batting')}
          >
            <h3 className="font-bold text-white flex items-center gap-2">
              Batting <span className="text-xs font-normal text-slate-300">({battingTeamName})</span>
            </h3>
            {expandedCards.batting ? <ChevronUp className="h-4 w-4 text-white" /> : <ChevronDown className="h-4 w-4 text-white" />}
          </div>
          
          {expandedCards.batting && (
            <div className="animate-in slide-in-from-top-2">
               <BattingCard 
                  batsmen={currentInningsData?.batsmen || []} 
                  teamPlayers={battingTeamId === match.teamA._id ? teamAPlayers : teamBPlayers}
                />
            </div>
          )}
        </div>

        {/* Bowling Card */}
        <div className="space-y-4">
          <div 
            className="flex items-center justify-between bg-white/10 p-4 rounded-lg cursor-pointer hover:bg-white/20 transition-colors"
            onClick={() => toggleCard('bowling')}
          >
            <h3 className="font-bold text-white flex items-center gap-2">
              Bowling <span className="text-xs font-normal text-slate-300">({bowlingTeamName})</span>
            </h3>
            {expandedCards.bowling ? <ChevronUp className="h-4 w-4 text-white" /> : <ChevronDown className="h-4 w-4 text-white" />}
          </div>
          
          {expandedCards.bowling && (
             <div className="animate-in slide-in-from-top-2">
                <BowlingCard 
                  bowlers={currentInningsData?.bowlers || []}
                  teamPlayers={bowlingTeamId === match.teamA._id ? teamAPlayers : teamBPlayers}
                />
             </div>
          )}
        </div>
      </div>
      
          {/* Full Scoreboard Toggle */}
          <div className="space-y-4">
              <div 
                className="flex items-center justify-between bg-white/10 p-4 rounded-lg cursor-pointer hover:bg-white/20 transition-colors"
                onClick={() => toggleCard('scorecard')}
              >
                <h3 className="font-bold text-white">Full Scorecard</h3>
                 {expandedCards.scorecard ? <ChevronUp className="h-4 w-4 text-white" /> : <ChevronDown className="h-4 w-4 text-white" />}
              </div>
              
              {expandedCards.scorecard && (
                 <div className="space-y-6">
                   <div className="animate-in slide-in-from-top-2 bg-white rounded-lg overflow-hidden">
                     <FullBattingScorecard 
                       batsmen={currentInningsData?.batsmen || []} 
                       title={`${battingTeamName} Batting`}
                       teamName={battingTeamName}
                       totalRuns={currentInningsData?.totalRuns}
                       totalWickets={currentInningsData?.wickets}
                       fullTeamPlayers={battingTeamId === match.teamA._id ? teamAPlayers : teamBPlayers}
                     />
                   </div>
                   <div className="animate-in slide-in-from-top-2 bg-white rounded-lg overflow-hidden">
                     <FullBowlingScorecard 
                       bowlers={currentInningsData?.bowlers || []}
                       title={`${bowlingTeamName} Bowling`}
                       teamName={bowlingTeamName}
                       totalRuns={currentInningsData?.totalRuns}
                       totalWickets={currentInningsData?.wickets}
                       oversPerInnings={match.oversPerInnings}
                     />
                   </div>
                   
                   {match.currentInnings === 2 && match.innings?.[0] && (
                     <div className="space-y-4">
                       <div className="bg-white/10 p-4 rounded-lg">
                         <h3 className="font-bold text-white mb-2">Previous Innings Scorecard</h3>
                         <div className="space-y-6">
                           <FullBattingScorecard
                             batsmen={match.innings?.[0]?.batsmen || []}
                             title={`${match.teamA.name} Batting`}
                             teamName={match.teamA.name}
                             totalRuns={match.innings?.[0]?.totalRuns}
                             totalWickets={match.innings?.[0]?.wickets}
                             fullTeamPlayers={teamAPlayers}
                           />
                           <FullBowlingScorecard
                             bowlers={match.innings?.[0]?.bowlers || []}
                             title={`${match.teamB.name} Bowling`}
                             teamName={match.teamB.name}
                             totalRuns={match.innings?.[0]?.totalRuns}
                             totalWickets={match.innings?.[0]?.wickets}
                             oversPerInnings={match.oversPerInnings}
                           />
                         </div>
                       </div>
                     </div>
                   )}
                 </div>
              )}
          </div>

      {/* Chase Requirements (Innings 2) */}
      {match.currentInnings === 2 && match.innings?.[1] && (
        <Card className="bg-white/10 border-white/10 text-white backdrop-blur-md">
          <CardContent className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-xs text-slate-400">Target</p>
              <p className="text-2xl font-bold">{(match.innings?.[0]?.totalRuns || 0) + 1}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Current</p>
              <p className="text-2xl font-bold">{match.innings?.[1]?.totalRuns || 0}/{match.innings?.[1]?.wickets || 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Runs Needed</p>
              <p className="text-2xl font-bold">
                {Math.max(0, ((match.innings?.[0]?.totalRuns || 0) + 1) - (match.innings?.[1]?.totalRuns || 0))}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Balls Remaining</p>
              <p className="text-2xl font-bold">
                {Math.max(0, (match.oversPerInnings * 6) - (((match.innings?.[1]?.overs || 0) * 6) + (match.innings?.[1]?.balls || 0)))}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
