import { AppDataSource } from '../config/database';
import { User } from '../entities/User';

class UserRepository {
  private get repo() {
    return AppDataSource.getRepository(User);
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    return this.repo.findOne({ where: { googleId } });
  }

  async upsertFromGoogle(data: {
    googleId: string;
    name: string;
    email: string;
    picture: string;
  }): Promise<User> {
    let user = await this.findByGoogleId(data.googleId);

    if (!user) {
      user = this.repo.create(data);
    } else {
      user.name = data.name;
      user.picture = data.picture;
    }

    return this.repo.save(user);
  }
}

export const userRepository = new UserRepository();
