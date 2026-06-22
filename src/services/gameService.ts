import { gameRepository } from '../repositories/gameRepository';
import { predictionRepository } from '../repositories/predictionRepository';
import { WorldCupService } from './worldCupService';
import { calculateScore, PredictionStatus, ScoringContext } from './scoringService';
import { Game } from '../entities/Game';
import { Prediction } from '../entities/Prediction';

const FINISHED_STATUSES = ['FINISHED', 'AWARDED'];

interface TeamInfo {
  name: string | null;
  flag: string | null;
}

interface GameResult {
  home: number;
  away: number;
}

interface GamePrediction {
  homeScore: number;
  awayScore: number;
  status: PredictionStatus;
  points: number;
}

export interface GameResponse {
  id: string;
  date: Date;
  stage: string;
  group: string | null;
  matchday: number | null;
  homeTeam: TeamInfo;
  awayTeam: TeamInfo;
  teamsConfirmed: boolean;
  finished: boolean;
  result: GameResult | null;
  prediction: GamePrediction | null;
}

export interface GamesSummaryResponse {
  games: GameResponse[];
  summary: {
    total: number;
    played: number;
    remaining: number;
  };
}

export class GameService {
  private readonly worldCupService = new WorldCupService();

  async syncGames(): Promise<void> {
    const matches = await this.worldCupService.fetchMatches();
    await gameRepository.upsertMany(matches as Partial<Game>[]);
  }

  async getAllGames(userId: string): Promise<GamesSummaryResponse> {
    const [games, userPredictions] = await Promise.all([
      gameRepository.findAllOrderedByDate(),
      predictionRepository.findAllByUser(userId),
    ]);

    const predictionByGameId = new Map<string, Prediction>(
      userPredictions.map((p) => [p.gameId, p]),
    );

    const formatted = games.map((game) =>
      this.formatGame(game, predictionByGameId.get(game.id) ?? null),
    );

    const played = formatted.filter((g) => g.finished).length;

    return {
      games: formatted,
      summary: {
        total: games.length,
        played,
        remaining: games.length - played,
      },
    };
  }

  private formatGame(game: Game, prediction: Prediction | null): GameResponse {
    const finished = FINISHED_STATUSES.includes(game.status);
    const teamsConfirmed = !!game.homeTeamName && !!game.awayTeamName;

    const result =
      finished && game.homeScore !== null && game.awayScore !== null
        ? { home: game.homeScore, away: game.awayScore }
        : null;

    let gamePrediction: GamePrediction | null = null;
    if (prediction) {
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
      gamePrediction = {
        homeScore: prediction.homeScore,
        awayScore: prediction.awayScore,
        status,
        points,
      };
    }

    return {
      id: game.id,
      date: game.utcDate,
      stage: game.stage,
      group: game.group,
      matchday: game.matchday,
      homeTeam: { name: game.homeTeamName, flag: game.homeTeamFlag },
      awayTeam: { name: game.awayTeamName, flag: game.awayTeamFlag },
      teamsConfirmed,
      finished,
      result,
      prediction: gamePrediction,
    };
  }
}
