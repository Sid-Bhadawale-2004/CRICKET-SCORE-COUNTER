import api from './api';

// Description: Get all players
// Endpoint: GET /api/players
// Request: {}
// Response: { players: Array<{ _id: string, name: string, jerseyNumber: number, role: string, team: string }> }
export const getPlayers = (teamId?: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        players: [
          { _id: 'p1', name: 'Rohit Sharma', jerseyNumber: 45, role: 'Batsman', team: 't1' },
          { _id: 'p2', name: 'Jasprit Bumrah', jerseyNumber: 93, role: 'Bowler', team: 't1' },
          { _id: 'p3', name: 'Suryakumar Yadav', jerseyNumber: 63, role: 'Batsman', team: 't1' },
          { _id: 'p4', name: 'MS Dhoni', jerseyNumber: 7, role: 'Wicket-keeper', team: 't2' },
          { _id: 'p5', name: 'Ravindra Jadeja', jerseyNumber: 8, role: 'All-rounder', team: 't2' },
          { _id: 'p6', name: 'Ruturaj Gaikwad', jerseyNumber: 31, role: 'Batsman', team: 't2' },
          { _id: 'p7', name: 'Virat Kohli', jerseyNumber: 18, role: 'Batsman', team: 't3' },
          { _id: 'p8', name: 'Mohammed Siraj', jerseyNumber: 13, role: 'Bowler', team: 't3' },
          { _id: 'p9', name: 'Glenn Maxwell', jerseyNumber: 32, role: 'All-rounder', team: 't3' },
        ],
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get(`/api/players${teamId ? `?team=${teamId}` : ''}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Create a new player
// Endpoint: POST /api/players
// Request: { name: string, jerseyNumber: number, role: string, team: string }
// Response: { success: boolean, player: { _id: string, name: string, jerseyNumber: number, role: string, team: string } }
export const createPlayer = (data: {
  name: string;
  jerseyNumber: number;
  role: string;
  team: string;
}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        player: {
          _id: Math.random().toString(36).substr(2, 9),
          ...data,
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/players', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Delete a player
// Endpoint: DELETE /api/players/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deletePlayer = (id: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'Player deleted successfully',
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.delete(`/api/players/${id}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};