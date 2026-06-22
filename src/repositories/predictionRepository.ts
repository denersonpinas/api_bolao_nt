import { AppDataSource } from '../config/database';
import { Prediction } from '../entities/Prediction';

class PredictionRepository {
  private get repo() {
    return AppDataSource.getRepository(Prediction);
  }

  async findByUserAndGame(userId: string, gameId: string): Promise<Prediction | null> {
    return this.repo.findOne({ where: { userId, gameId } });
  }

  async findAllByUser(userId: string): Promise<Prediction[]> {
    return this.repo.find({ where: { userId }, relations: ['game'] });
  }

  async upsert(data: {
    userId: string;
    gameId: string;
    homeScore: number;
    awayScore: number;
  }): Promise<Prediction> {
    const existing = await this.findByUserAndGame(data.userId, data.gameId);

    if (existing) {
      existing.homeScore = data.homeScore;
      existing.awayScore = data.awayScore;
      return this.repo.save(existing);
    }

    const prediction = this.repo.create(data);
    return this.repo.save(prediction);
  }

  async findAllWithGamesAndUsers(): Promise<Prediction[]> {
    return this.repo.find({ relations: ['game', 'user'] });
  }

  async findByUserIds(userIds: string[]): Promise<Prediction[]> {
    if (userIds.length === 0) return [];
    return this.repo
      .createQueryBuilder('prediction')
      .leftJoinAndSelect('prediction.game', 'game')
      .leftJoinAndSelect('prediction.user', 'user')
      .where('prediction.userId IN (:...userIds)', { userIds })
      .getMany();
  }

  async findAllGroupedByUser(): Promise<Prediction[]> {
    return this.repo
      .createQueryBuilder('prediction')
      .leftJoinAndSelect('prediction.game', 'game')
      .leftJoinAndSelect('prediction.user', 'user')
      .orderBy('prediction.userId')
      .getMany();
  }
}

export const predictionRepository = new PredictionRepository();
