import api from './api';

// Description: Get all matches
// Endpoint: GET /api/matches
// Request: {}
// Response: { matches: Array<{ _id: string, tournament: string, teamA: string, teamB: string, status: string, date: string, venue: string }> }
export const getMatches = (tournamentId?: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        matches: [
          {
            _id: 'm1',
            tournament: tournamentId || '1',
            teamA: { _id: 't1', name: 'Mumbai Indians', code: 'MI' },
            teamB: { _id: 't2', name: 'Chennai Super Kings', code: 'CSK' },
            status: 'live',
            date: '2024-03-15',
            venue: 'Wankhede Stadium',
            oversPerInnings: 20,
          },
          {
            _id: 'm2',
            tournament: tournamentId || '1',
            teamA: { _id: 't3', name: 'Royal Challengers', code: 'RCB' },
            teamB: { _id: 't1', name: 'Mumbai Indians', code: 'MI' },
            status: 'scheduled',
            date: '2024-03-16',
            venue: 'M. Chinnaswamy Stadium',
            oversPerInnings: 20,
          },
          {
            _id: 'm3',
            tournament: tournamentId || '1',
            teamA: { _id: 't2', name: 'Chennai Super Kings', code: 'CSK' },
            teamB: { _id: 't3', name: 'Royal Challengers', code: 'RCB' },
            status: 'completed',
            date: '2024-03-14',
            venue: 'MA Chidambaram Stadium',
            oversPerInnings: 20,
          },
        ],
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get(`/api/matches${tournamentId ? `?tournament=${tournamentId}` : ''}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Create a new match
// Endpoint: POST /api/matches
// Request: { tournament: string, teamA: string, teamB: string, date: string, venue: string, oversPerInnings: number }
// Response: { success: boolean, match: { _id: string, tournament: string, teamA: string, teamB: string, status: string, date: string, venue: string } }
export const createMatch = (data: {
  tournament: string;
  teamA: string;
  teamB: string;
  date: string;
  venue: string;
  oversPerInnings: number;
}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        match: {
          _id: Math.random().toString(36).substr(2, 9),
          ...data,
          status: 'scheduled',
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/matches', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Get match by ID
// Endpoint: GET /api/matches/:id
// Request: {}
// Response: { match: { _id: string, tournament: string, teamA: string, teamB: string, status: string, date: string, venue: string, innings: Array } }
export const getMatchById = (id: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        match: {
          _id: id,
          tournament: '1',
          teamA: { _id: 't1', name: 'Mumbai Indians', code: 'MI' },
          teamB: { _id: 't2', name: 'Chennai Super Kings', code: 'CSK' },
          status: 'live',
          date: '2024-03-15',
          venue: 'Wankhede Stadium',
          oversPerInnings: 20,
          currentInnings: 1,
          innings: [
            {
              inningsNumber: 1,
              battingTeam: { _id: 't1', name: 'Mumbai Indians', code: 'MI' },
              bowlingTeam: { _id: 't2', name: 'Chennai Super Kings', code: 'CSK' },
              totalRuns: 45,
              wickets: 2,
              overs: 5,
              balls: 3,
              batsmen: [
                {
                  _id: 'p1',
                  name: 'Rohit Sharma',
                  jerseyNumber: 45,
                  runs: 28,
                  balls: 18,
                  fours: 3,
                  sixes: 1,
                  isStriker: true,
                  dismissal: null,
                },
                {
                  _id: 'p3',
                  name: 'Suryakumar Yadav',
                  jerseyNumber: 63,
                  runs: 12,
                  balls: 8,
                  fours: 1,
                  sixes: 0,
                  isStriker: false,
                  dismissal: null,
                },
              ],
              bowlers: [
                {
                  _id: 'p5',
                  name: 'Ravindra Jadeja',
                  jerseyNumber: 8,
                  overs: 2,
                  maidens: 0,
                  runs: 15,
                  wickets: 1,
                  isCurrent: true,
                },
              ],
              extras: {
                wides: 2,
                noBalls: 1,
                byes: 0,
                legByes: 1,
              },
            },
          ],
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get(`/api/matches/${id}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Start a match
// Endpoint: POST /api/matches/:id/start
// Request: {}
// Response: { success: boolean, match: { _id: string, status: string } }
export const startMatch = (id: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        match: {
          _id: id,
          status: 'live',
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post(`/api/matches/${id}/start`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};