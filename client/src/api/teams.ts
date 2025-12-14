import api from './api';

// Description: Get all teams
// Endpoint: GET /api/teams
// Request: {}
// Response: { teams: Array<{ _id: string, name: string, code: string, tournament: string, players: Array }> }
export const getTeams = (tournamentId?: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        teams: [
          {
            _id: 't1',
            name: 'Mumbai Indians',
            code: 'MI',
            tournament: tournamentId || '1',
            players: [
              { _id: 'p1', name: 'Rohit Sharma', jerseyNumber: 45, role: 'Batsman' },
              { _id: 'p2', name: 'Jasprit Bumrah', jerseyNumber: 93, role: 'Bowler' },
              { _id: 'p3', name: 'Suryakumar Yadav', jerseyNumber: 63, role: 'Batsman' },
            ],
          },
          {
            _id: 't2',
            name: 'Chennai Super Kings',
            code: 'CSK',
            tournament: tournamentId || '1',
            players: [
              { _id: 'p4', name: 'MS Dhoni', jerseyNumber: 7, role: 'Wicket-keeper' },
              { _id: 'p5', name: 'Ravindra Jadeja', jerseyNumber: 8, role: 'All-rounder' },
              { _id: 'p6', name: 'Ruturaj Gaikwad', jerseyNumber: 31, role: 'Batsman' },
            ],
          },
          {
            _id: 't3',
            name: 'Royal Challengers',
            code: 'RCB',
            tournament: tournamentId || '1',
            players: [
              { _id: 'p7', name: 'Virat Kohli', jerseyNumber: 18, role: 'Batsman' },
              { _id: 'p8', name: 'Mohammed Siraj', jerseyNumber: 13, role: 'Bowler' },
              { _id: 'p9', name: 'Glenn Maxwell', jerseyNumber: 32, role: 'All-rounder' },
            ],
          },
        ],
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get(`/api/teams${tournamentId ? `?tournament=${tournamentId}` : ''}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Create a new team
// Endpoint: POST /api/teams
// Request: { name: string, code: string, tournament: string, players: Array<string> }
// Response: { success: boolean, team: { _id: string, name: string, code: string, tournament: string, players: Array } }
export const createTeam = (data: {
  name: string;
  code: string;
  tournament: string;
  players: string[];
}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        team: {
          _id: Math.random().toString(36).substr(2, 9),
          ...data,
          players: [],
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/teams', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Get team by ID
// Endpoint: GET /api/teams/:id
// Request: {}
// Response: { team: { _id: string, name: string, code: string, tournament: string, players: Array } }
export const getTeamById = (id: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        team: {
          _id: id,
          name: 'Mumbai Indians',
          code: 'MI',
          tournament: '1',
          players: [
            { _id: 'p1', name: 'Rohit Sharma', jerseyNumber: 45, role: 'Batsman' },
            { _id: 'p2', name: 'Jasprit Bumrah', jerseyNumber: 93, role: 'Bowler' },
            { _id: 'p3', name: 'Suryakumar Yadav', jerseyNumber: 63, role: 'Batsman' },
            { _id: 'p10', name: 'Hardik Pandya', jerseyNumber: 33, role: 'All-rounder' },
            { _id: 'p11', name: 'Ishan Kishan', jerseyNumber: 4, role: 'Wicket-keeper' },
          ],
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get(`/api/teams/${id}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};