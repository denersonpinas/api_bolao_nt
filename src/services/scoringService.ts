export type PredictionStatus =
  | 'pending'
  | 'correct_exact'
  | 'correct_winner_and_diff'
  | 'correct_winner'
  | 'correct_penalty_winner'
  | 'wrong';

export interface ScoreResult {
  points: number;
  status: PredictionStatus;
}

interface Score {
  home: number;
  away: number;
}

type Outcome = 'home' | 'away' | 'draw';

const KNOCKOUT_STAGES = new Set([
  'LAST_16',
  'ROUND_OF_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'THIRD_PLACE',
  'FINAL',
]);

function getOutcome(score: Score): Outcome {
  if (score.home > score.away) return 'home';
  if (score.away > score.home) return 'away';
  return 'draw';
}

export interface ScoringContext {
  prediction: Score;
  result: Score | null;
  stage: string;
  duration?: string | null;
  penaltyResult?: Score | null;
}

export function calculateScore(ctx: ScoringContext): ScoreResult {
  const { prediction, result, stage, duration, penaltyResult } = ctx;

  if (result === null) {
    return { points: 0, status: 'pending' };
  }

  // 1. Placar exato — 25 pontos
  if (prediction.home === result.home && prediction.away === result.away) {
    return { points: 25, status: 'correct_exact' };
  }

  const predOutcome = getOutcome(prediction);
  const resOutcome = getOutcome(result);
  const predDiff = prediction.home - prediction.away;
  const resDiff = result.home - result.away;

  // 2. Vencedor certo + saldo de gols certo — 15 pontos
  if (predOutcome === resOutcome && predDiff === resDiff) {
    return { points: 15, status: 'correct_winner_and_diff' };
  }

  // 3. Vencedor ou empate acertado — 10 pontos
  if (predOutcome === resOutcome) {
    return { points: 10, status: 'correct_winner' };
  }

  // 4. Pênaltis — 5 pontos (apenas mata-mata)
  if (
    KNOCKOUT_STAGES.has(stage) &&
    duration === 'PENALTY_SHOOTOUT' &&
    penaltyResult
  ) {
    const penaltyWinner = getOutcome(penaltyResult); // sempre 'home' ou 'away'

    // Usuário previu empate → acertou que iria para pênaltis
    if (predOutcome === 'draw') {
      return { points: 5, status: 'correct_penalty_winner' };
    }

    // Usuário previu vencedor que ganhou nos pênaltis
    if (predOutcome === penaltyWinner) {
      return { points: 5, status: 'correct_penalty_winner' };
    }
  }

  return { points: 0, status: 'wrong' };
}
