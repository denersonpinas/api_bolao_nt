import { AppDataSource } from '../config/database';
import { Game } from '../entities/Game';

class GameRepository {
  private get repo() {
    return AppDataSource.getRepository(Game);
  }

  async findAllOrderedByDate(): Promise<Game[]> {
    return this.repo.find({ order: { utcDate: 'ASC' } });
  }

  async findById(id: string): Promise<Game | null> {
    return this.repo.findOne({ where: { id } });
  }

  async upsertMany(games: Partial<Game>[]): Promise<void> {
    if (games.length === 0) return;

    await this.repo
      .createQueryBuilder()
      .insert()
      .into(Game)
      .values(games)
      .orUpdate(
        [
          'utcDate',
          'status',
          'stage',
          'group',
          'matchday',
          'homeTeamName',
          'homeTeamFlag',
          'awayTeamName',
          'awayTeamFlag',
          'homeScore',
          'awayScore',
          'duration',
          'penaltyHomeScore',
          'penaltyAwayScore',
        ],
        ['externalId'],
      )
      .execute();
  }
}

export const gameRepository = new GameRepository();
