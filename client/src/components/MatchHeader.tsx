import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';

interface MatchHeaderProps {
  teamA: { name: string; code: string };
  teamB: { name: string; code: string };
  currentInnings: number;
  totalInnings: number;
  overs: number;
  balls: number;
  totalRuns: number;
  wickets: number;
  oversPerInnings: number;
}

export function MatchHeader({
  teamA,
  teamB,
  currentInnings,
  totalInnings,
  overs,
  balls,
  totalRuns,
  wickets,
  oversPerInnings,
}: MatchHeaderProps) {
  const battingTeam = currentInnings === 1 ? teamA : teamB;
  const bowlingTeam = currentInnings === 1 ? teamB : teamA;

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Match Info */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="text-center flex-1">
                <p className="text-sm text-slate-600 dark:text-slate-400">Batting</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {battingTeam.code}
                </p>
              </div>
              <div className="px-4">
                <Badge className="bg-gradient-to-r from-blue-500 to-indigo-600">
                  Innings {currentInnings}/{totalInnings}
                </Badge>
              </div>
              <div className="text-center flex-1">
                <p className="text-sm text-slate-600 dark:text-slate-400">Bowling</p>
                <p className="text-2xl font-bold text-slate-600 dark:text-slate-400">
                  {bowlingTeam.code}
                </p>
              </div>
            </div>
          </div>

          {/* Score Info */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Score</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {totalRuns}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Wickets</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{wickets}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Overs</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {overs}.{balls}/{oversPerInnings}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
