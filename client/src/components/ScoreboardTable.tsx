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

interface Batsman {
  player: string;
  name: string;
  jerseyNumber: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  dismissal?: string | null;
}

interface ScoreboardTableProps {
  batsmen: Batsman[];
  title?: string;
}

export function ScoreboardTable({ batsmen = [], title = 'Batting Scorecard' }: ScoreboardTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batsman</TableHead>
                <TableHead className="text-right">Runs</TableHead>
                <TableHead className="text-right">Balls</TableHead>
                <TableHead className="text-right">4s</TableHead>
                <TableHead className="text-right">6s</TableHead>
                <TableHead className="text-right">SR</TableHead>
                <TableHead>Dismissal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(batsmen || []).map((batsman) => {
                const strikeRate =
                  batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(2) : '0.00';
                return (
                  <TableRow key={batsman.player}>
                    <TableCell className="font-semibold">
                      {batsman.name}
                      <Badge variant="outline" className="ml-2">
                        #{batsman.jerseyNumber}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {batsman.runs}
                    </TableCell>
                    <TableCell className="text-right">{batsman.balls}</TableCell>
                    <TableCell className="text-right text-blue-600 dark:text-blue-400">
                      {batsman.fours}
                    </TableCell>
                    <TableCell className="text-right text-red-600 dark:text-red-400">
                      {batsman.sixes}
                    </TableCell>
                    <TableCell className="text-right">{strikeRate}</TableCell>
                    <TableCell>
                      {batsman.dismissal ? (
                        <Badge variant="destructive">{batsman.dismissal}</Badge>
                      ) : (
                        <Badge variant="outline">Not Out</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
