import api from './api';

// Description: Update score for a ball
// Endpoint: POST /api/scores/update-ball
// Request: { matchId: string, runs: number, extras: string, wicket: boolean, dismissalMode: string }
// Response: { success: boolean, matchState: { totalRuns: number, wickets: number, overs: number, balls: number } }
export async function updateBall(data: {
  matchId: string;
  runs: number;
  extras?: string;
  wicket?: boolean;
  dismissalMode?: string;
  dismissedBatsman?: string;
  strikerId?: string;
  bowlerId?: string;
  overthrows?: number;
  overthrowOffBat?: boolean;
}) {
  try {
    console.log('updateBall() called with:', data);
    const response = await api.post('/api/scores/update-ball', data);
    console.log('updateBall() response:', response.data);
    return response.data;
  } catch (error) {
    console.error('updateBall() error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Undo last ball
// Endpoint: POST /api/scores/undo-ball
// Request: { matchId: string }
// Response: { success: boolean, matchState: { totalRuns: number, wickets: number, overs: number, balls: number } }
export async function undoBall(matchId: string) {
  try {
    const response = await api.post('/api/scores/undo-ball', { matchId });
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: End innings
// Endpoint: POST /api/scores/end-innings
// Request: { matchId: string }
// Response: { success: boolean, match: { currentInnings: number, status: string } }
export async function endInnings(matchId: string) {
  try {
    const response = await api.post('/api/scores/end-innings', { matchId });
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: End match
// Endpoint: POST /api/scores/end-match
// Request: { matchId: string }
// Response: { success: boolean, match: { status: string, winner: string } }
export async function endMatch(matchId: string) {
  try {
    const response = await api.post('/api/scores/end-match', { matchId });
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

export async function setOpeners(data: { matchId: string; strikerId: string; nonStrikerId: string; bowlerId: string }) {
  try {
    const response = await api.post('/api/scores/set-openers', data);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

export async function newBatsman(data: { matchId: string; outPlayerId: string; newPlayerId: string }) {
  try {
    const response = await api.post('/api/scores/new-batsman', data);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

export async function changeBowler(data: { matchId: string; newBowlerId: string }) {
  try {
    const response = await api.post('/api/scores/change-bowler', data);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

export async function addOverthrow(data: { matchId: string; overthrows: number; overthrowOffBat?: boolean }) {
  try {
    const response = await api.post('/api/scores/add-overthrow', data);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}
