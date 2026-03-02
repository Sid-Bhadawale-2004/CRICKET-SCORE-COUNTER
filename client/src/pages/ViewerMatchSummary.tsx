import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Medal, Calendar, MapPin } from 'lucide-react';
import { getMatchById } from '@/api/matches';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { FullBattingScorecard } from '@/components/FullBattingScorecard';
import { FullBowlingScorecard } from '@/components/FullBowlingScorecard';

interface Match {
  _id: string;
  teamA: { _id: string; name: string; code: string };
  teamB: { _id: string; name: string; code: string };
  status: string;
  date: string;
  venue?: string;
  winner?: string;
  winType?: string;
  winMargin?: number;
  innings: Array<{
    inningsNumber: number;
    totalRuns: number;
    wickets: number;
    overs: number;
    balls?: number;
    batsmen?: Array<{ player: string; name: string; jerseyNumber: number; runs: number; balls: number; fours: number; sixes: number; dismissal?: string | null }>;
    bowlers?: Array<{ player: string; name: string; jerseyNumber: number; overs: number; balls?: number; maidens: number; runs: number; wickets: number }>;
  }>;
}

export function ViewerMatchSummary() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMatch = async () => {
      if (!id) return;
      try {
        const data = await getMatchById(id);
        setMatch(data.match);
      } catch (error) {
        console.error('Error loading match:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMatch();
  }, [id]);

  if (loading) return <div className="p-8 text-white">Loading summary...</div>;
  if (!match) return <div className="p-8 text-white">Match not found</div>;

  const winnerName = match.winner === match.teamA._id ? match.teamA.name : match.teamB.name;
  const isTie = match.winType === 'tie';

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-12">
        <div className="inline-block p-4 rounded-full bg-yellow-500/20 backdrop-blur-md border border-yellow-500/30 mb-4 animate-bounce">
          <Trophy className="w-16 h-16 text-yellow-400" />
        </div>
        
        <h1 className="text-5xl font-black text-white drop-shadow-2xl">
          MATCH COMPLETED
        </h1>
        
        <div className="inline-block px-8 py-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl">
          {isTie ? (
            <span className="text-3xl font-bold text-white">Match Tied!</span>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-lg text-yellow-200 uppercase tracking-wider mb-2">Winner</span>
              <span className="text-4xl font-bold text-yellow-400">{winnerName}</span>
              <span className="text-white mt-2">
                Won by {match.winMargin} {match.winType === 'runs' ? 'Runs' : 'Wickets'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Team A */}
        <Card className={`bg-white/10 border-white/10 text-white backdrop-blur-md overflow-hidden ${match.winner === match.teamA._id ? 'ring-2 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.3)]' : ''}`}>
          <div className={`h-2 ${match.winner === match.teamA._id ? 'bg-yellow-400' : 'bg-slate-600'}`} />
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">{match.teamA.name}</h3>
            <div className="text-5xl font-black mb-2">
              {match.innings[0]?.totalRuns ?? 0}/{match.innings[0]?.wickets ?? 0}
            </div>
            <p className="text-slate-400 text-lg">
              ({match.innings[0]?.overs ?? 0} Overs)
            </p>
            {match.winner === match.teamA._id && (
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-yellow-500/20 rounded-full text-yellow-300 text-sm">
                <Medal className="w-4 h-4" /> Winner
              </div>
            )}
          </CardContent>
        </Card>

        {/* Team B */}
        <Card className={`bg-white/10 border-white/10 text-white backdrop-blur-md overflow-hidden ${match.winner === match.teamB._id ? 'ring-2 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.3)]' : ''}`}>
          <div className={`h-2 ${match.winner === match.teamB._id ? 'bg-yellow-400' : 'bg-slate-600'}`} />
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">{match.teamB.name}</h3>
            <div className="text-5xl font-black mb-2">
              {match.innings[1]?.totalRuns ?? 0}/{match.innings[1]?.wickets ?? 0}
            </div>
            <p className="text-slate-400 text-lg">
              ({match.innings[1]?.overs ?? 0} Overs)
            </p>
            {match.winner === match.teamB._id && (
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-yellow-500/20 rounded-full text-yellow-300 text-sm">
                <Medal className="w-4 h-4" /> Winner
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Scorecards */}
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Innings 1: Team A batting vs Team B bowling */}
        {match.innings[0] && (
          <>
            {match.innings[0].batsmen && match.innings[0].batsmen.length > 0 && (
              <FullBattingScorecard
                batsmen={match.innings[0].batsmen}
                title={`${match.teamA.name} Batting`}
                teamName={match.teamA.name}
                totalRuns={match.innings[0].totalRuns}
                totalWickets={match.innings[0].wickets}
              />
            )}
            {match.innings[0].bowlers && match.innings[0].bowlers.length > 0 && (
              <FullBowlingScorecard
                bowlers={match.innings[0].bowlers}
                title={`${match.teamB.name} Bowling`}
                teamName={match.teamB.name}
                totalRuns={match.innings[0].totalRuns}
                totalWickets={match.innings[0].wickets}
                oversPerInnings={match.oversPerInnings || 20}
              />
            )}
          </>
        )}

        {/* Innings 2: Team B batting vs Team A bowling */}
        {match.innings[1] && (
          <>
            {match.innings[1].batsmen && match.innings[1].batsmen.length > 0 && (
              <FullBattingScorecard
                batsmen={match.innings[1].batsmen}
                title={`${match.teamB.name} Batting`}
                teamName={match.teamB.name}
                totalRuns={match.innings[1].totalRuns}
                totalWickets={match.innings[1].wickets}
              />
            )}
            {match.innings[1].bowlers && match.innings[1].bowlers.length > 0 && (
              <FullBowlingScorecard
                bowlers={match.innings[1].bowlers}
                title={`${match.teamA.name} Bowling`}
                teamName={match.teamA.name}
                totalRuns={match.innings[1].totalRuns}
                totalWickets={match.innings[1].wickets}
                oversPerInnings={match.oversPerInnings || 20}
              />
            )}
          </>
        )}
      </div>

      {/* Match Details */}
      <div className="flex flex-wrap justify-center gap-4 text-slate-300 pt-8">
        <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm">
          <Calendar className="w-4 h-4" />
          <span>{format(new Date(match.date), 'PPP')}</span>
        </div>
        {match.venue && (
          <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm">
            <MapPin className="w-4 h-4" />
            <span>{match.venue}</span>
          </div>
        )}
      </div>
    </div>
  );
}
