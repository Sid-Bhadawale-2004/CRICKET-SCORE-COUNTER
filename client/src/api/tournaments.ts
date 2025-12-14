import api from './api';

// Description: Get all tournaments
// Endpoint: GET /api/tournaments
// Request: {}
// Response: { tournaments: Array<{ _id: string, name: string, format: string, oversPerInnings: number, status: string, createdAt: string }> }
export const getTournaments = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        tournaments: [
          {
            _id: '1',
            name: 'IPL 2024',
            format: 'Group Stage',
            oversPerInnings: 20,
            status: 'active',
            createdAt: '2024-01-15',
            teamsCount: 8,
            matchesCount: 5,
          },
          {
            _id: '2',
            name: 'T20 World Cup',
            format: 'Knockout',
            oversPerInnings: 20,
            status: 'active',
            createdAt: '2024-02-01',
            teamsCount: 16,
            matchesCount: 3,
          },
          {
            _id: '3',
            name: 'Domestic League',
            format: 'Group Stage',
            oversPerInnings: 50,
            status: 'completed',
            createdAt: '2023-12-01',
            teamsCount: 6,
            matchesCount: 15,
          },
        ],
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/tournaments');
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Create a new tournament
// Endpoint: POST /api/tournaments
// Request: { name: string, format: string, oversPerInnings: number }
// Response: { success: boolean, tournament: { _id: string, name: string, format: string, oversPerInnings: number } }
export const createTournament = (data: {
  name: string;
  format: string;
  oversPerInnings: number;
}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        tournament: {
          _id: Math.random().toString(36).substr(2, 9),
          ...data,
          status: 'active',
          createdAt: new Date().toISOString(),
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/tournaments', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Get tournament by ID
// Endpoint: GET /api/tournaments/:id
// Request: {}
// Response: { tournament: { _id: string, name: string, format: string, oversPerInnings: number, teams: Array, matches: Array } }
export const getTournamentById = (id: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        tournament: {
          _id: id,
          name: 'IPL 2024',
          format: 'Group Stage',
          oversPerInnings: 20,
          status: 'active',
          createdAt: '2024-01-15',
          teams: [
            { _id: 't1', name: 'Mumbai Indians', code: 'MI', playersCount: 11 },
            { _id: 't2', name: 'Chennai Super Kings', code: 'CSK', playersCount: 11 },
            { _id: 't3', name: 'Royal Challengers', code: 'RCB', playersCount: 11 },
          ],
          matches: [
            {
              _id: 'm1',
              teamA: 'MI',
              teamB: 'CSK',
              status: 'live',
              date: '2024-03-15',
            },
          ],
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get(`/api/tournaments/${id}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};