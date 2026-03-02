import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface Bowler {
  player: string;
  name: string;
  jerseyNumber: number;
  overs: number;
  balls?: number;
  maidens: number;
  runs: number;
  wickets: number;
  isCurrent?: boolean;
}

interface FullBowlingScorecardProps {
  bowlers: Bowler[];
  title?: string;
  teamName?: string;
  totalRuns?: number;
  totalWickets?: number;
  oversPerInnings?: number;
}

export function FullBowlingScorecard({
  bowlers,
  title = 'Bowling Scorecard',
  teamName,
  totalRuns,
  totalWickets,
  oversPerInnings = 20,
}: FullBowlingScorecardProps) {
  const calculateEconomy = (runs: number, overs: number) => {
    return overs > 0 ? (runs / overs).toFixed(2) : '0.00';
  };

  const formatOvers = (overs: number, balls?: number): string => {
    const ballCount = balls ?? 0;
    return `${overs}.${ballCount}`;
  };

  // Sort bowlers by overs bowled (descending)
  const sortedBowlers = [...bowlers].sort((a, b) => {
    const aOvers = a.overs + (a.balls ? a.balls / 6 : 0);
    const bOvers = b.overs + (b.balls ? b.balls / 6 : 0);
    return bOvers - aOvers;
  });

  const inningsTotalRuns = totalRuns || 0;
  const inningsWickets = totalWickets || 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            {teamName && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{teamName}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {inningsWickets} wickets for {inningsTotalRuns}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bowler</TableHead>
                <TableHead className="text-right">Overs</TableHead>
                <TableHead className="text-right">Maidens</TableHead>
                <TableHead className="text-right">Runs</TableHead>
                <TableHead className="text-right">Wickets</TableHead>
                <TableHead className="text-right">Economy</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedBowlers.map((bowler) => {
                const economy = calculateEconomy(bowler.runs, bowler.overs, bowler.balls);
                const isCurrentBowler = bowler.isCurrent;

                return (
                  <TableRow
                    key={bowler.player}
                    className={isCurrentBowler ? 'bg-red-50 dark:bg-red-950' : ''}
                  >
                    <TableCell className="font-semibold">
                      <div className="flex items-center gap-2">
                        <span>{bowler.name}</span>
                        <Badge variant="outline">#{bowler.jerseyNumber}</Badge>
                        {isCurrentBowler && (
                          <Badge className="bg-red-500 text-white">●</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatOvers(bowler.overs, bowler.balls)}
                    </TableCell>
                    <TableCell className="text-right">{bowler.maidens}</TableCell>
                    <TableCell className="text-right font-bold text-red-600 dark:text-red-400">
                      {bowler.runs}
                    </TableCell>
                    <TableCell className="text-right font-bold text-purple-600 dark:text-purple-400">
                      {bowler.wickets}
                    </TableCell>
                    <TableCell className="text-right font-semibold">{economy}</TableCell>
                    <TableCell>
                      {isCurrentBowler ? (
                        <Badge className="bg-red-500 text-white">Active</Badge>
                      ) : (
                        <Badge variant="outline">Rested</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Summary statistics */}
        {bowlers.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Total Bowlers</p>
                <p className="text-xl font-bold">{bowlers.length}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Total Overs</p>
                <p className="text-xl font-bold">
                  {bowlers.reduce((sum, b) => sum + b.overs, 0)}.
                  {bowlers.reduce((sum, b) => sum + (b.balls ?? 0), 0) % 6}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Avg Wickets/Bowler</p>
                <p className="text-xl font-bold">
                  {bowlers.length > 0
                    ? (
                      bowlers.reduce((sum, b) => sum + b.wickets, 0) / bowlers.length
                    ).toFixed(2)
                    : '0.00'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Avg Economy</p>
                <p className="text-xl font-bold">
                  {bowlers.length > 0
                    ? calculateEconomy(
                      bowlers.reduce((sum, b) => sum + b.runs, 0),
                      bowlers.reduce((sum, b) => sum + b.overs, 0)
                    )
                    : '0.00'}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
