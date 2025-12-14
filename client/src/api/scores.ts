import api from './api';

// Description: Update score for a ball
// Endpoint: POST /api/scores/update-ball
// Request: { matchId: string, runs: number, extras: string, wicket: boolean, dismissalMode: string }
// Response: { success: boolean, matchState: { totalRuns: number, wickets: number, overs: number, balls: number } }
export const updateBall = (data: {
  matchId: string;
  runs: number;
  extras?: string;
  wicket?: boolean;
  dismissalMode?: string;
  dismissedBatsman?: string;
}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        matchState: {
          totalRuns: 48,
          wickets: 2,
          overs: 5,
          balls: 4,
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/scores/update-ball', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Undo last ball
// Endpoint: POST /api/scores/undo-ball
// Request: { matchId: string }
// Response: { success: boolean, matchState: { totalRuns: number, wickets: number, overs: number, balls: number } }
export const undoBall = (matchId: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        matchState: {
          totalRuns: 45,
          wickets: 2,
          overs: 5,
          balls: 2,
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/scores/undo-ball', { matchId });
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: End innings
// Endpoint: POST /api/scores/end-innings
// Request: { matchId: string }
// Response: { success: boolean, match: { currentInnings: number, status: string } }
export const endInnings = (matchId: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        match: {
          currentInnings: 2,
          status: 'live',
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/scores/end-innings', { matchId });
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: End match
// Endpoint: POST /api/scores/end-match
// Request: { matchId: string }
// Response: { success: boolean, match: { status: string, winner: string } }
export const endMatch = (matchId: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        match: {
          status: 'completed',
          winner: 'Mumbai Indians',
        },
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/scores/end-match', { matchId });
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};