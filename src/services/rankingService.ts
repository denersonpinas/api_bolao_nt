import { predictionRepository } from '../repositories/predictionRepository';
import { calculateScore, PredictionStatus, ScoringContext } from './scoringService';

const FINISHED_STATUSES = ['FINISHED', 'AWARDED'];

interface UserStats {
  exactScores: number;
  winnerAndDiff: number;
  correctWinners: number;
  penaltyWinners: number;
  wrong: number;
  pending: number;
}

export interface RankingEntry {
  position: number;
  user: {
    id: string;
    name: string;
    picture: string;
  };
  points: number;
  stats: UserStats;
}

export class RankingService {
  async getRanking(): Promise<RankingEntry[]> {
    const predictions = await predictionRepository.findAllGroupedByUser();

    const userMap = new Map<
      string,
      { user: { id: string; name: string; picture: string }; points: number; stats: UserStats }
    >();

    for (const prediction of predictions) {
      const { game, user } = prediction;
      const finished = FINISHED_STATUSES.includes(game.status);

      const result =
        finished && game.homeScore !== null && game.awayScore !== null
          ? { home: game.homeScore, away: game.awayScore }
          : null;

      const ctx: ScoringContext = {
        prediction: { home: prediction.homeScore, away: prediction.awayScore },
        result,
        stage: game.stage,
        duration: game.duration,
        penaltyResult:
          game.penaltyHomeScore !== null && game.penaltyAwayScore !== null
            ? { home: game.penaltyHomeScore, away: game.penaltyAwayScore }
            : null,
      };

      const { points, status } = calculateScore(ctx);

      if (!userMap.has(user.id)) {
        userMap.set(user.id, {
          user: { id: user.id, name: user.name, picture: user.picture },
          points: 0,
          stats: { exactScores: 0, winnerAndDiff: 0, correctWinners: 0, penaltyWinners: 0, wrong: 0, pending: 0 },
        });
      }

      const entry = userMap.get(user.id)!;
      entry.points += points;
      entry.stats[this.statKey(status)] += 1;
    }

    const sorted = Array.from(userMap.values()).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.stats.exactScores - a.stats.exactScores;
    });

    return sorted.map((entry, index) => ({
      position: index + 1,
      ...entry,
    }));
  }

  private statKey(status: PredictionStatus): keyof UserStats {
    const map: Record<PredictionStatus, keyof UserStats> = {
      correct_exact: 'exactScores',
      correct_winner_and_diff: 'winnerAndDiff',
      correct_winner: 'correctWinners',
      correct_penalty_winner: 'penaltyWinners',
      wrong: 'wrong',
      pending: 'pending',
    };
    return map[status];
  }
}
