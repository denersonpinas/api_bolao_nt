import { predictionRepository } from '../repositories/predictionRepository';
import { gameRepository } from '../repositories/gameRepository';
import { Prediction } from '../entities/Prediction';
import { Game } from '../entities/Game';
import { calculateScore, PredictionStatus, ScoringContext } from './scoringService';

export interface PredictionResponse {
  id: string;
  gameId: string;
  homeScore: number;
  awayScore: number;
  status: PredictionStatus;
  points: number;
  createdAt: Date;
  updatedAt: Date;
}

const FINISHED_STATUSES = ['FINISHED', 'AWARDED'];

export class PredictionService {
  async createOrUpdate(data: {
    userId: string;
    gameId: string;
    homeScore: number;
    awayScore: number;
  }): Promise<PredictionResponse> {
    const game = await gameRepository.findById(data.gameId);

    if (!game) {
      throw Object.assign(new Error('Game not found'), { statusCode: 404 });
    }

    if (!game.homeTeamName || !game.awayTeamName) {
      throw Object.assign(
        new Error('Cannot place a prediction: teams are not confirmed yet'),
        { statusCode: 400 },
      );
    }

    if (new Date() >= game.utcDate) {
      throw Object.assign(
        new Error('Cannot place a prediction: the match has already started'),
        { statusCode: 409 },
      );
    }

    const prediction = await predictionRepository.upsert(data);
    return this.formatPrediction(prediction, game);
  }

  private formatPrediction(prediction: Prediction, game: Game): PredictionResponse {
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

    return {
      id: prediction.id,
      gameId: prediction.gameId,
      homeScore: prediction.homeScore,
      awayScore: prediction.awayScore,
      status,
      points,
      createdAt: prediction.createdAt,
      updatedAt: prediction.updatedAt,
    };
  }
}
