import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Prediction } from './Prediction';

@Entity('games')
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, type: 'int' })
  externalId!: number;

  @Column({ type: 'timestamp' })
  utcDate!: Date;

  @Column({ type: 'varchar' })
  status!: string;

  @Column({ nullable: true, type: 'varchar' })
  stage!: string;

  @Column({ nullable: true, type: 'varchar' })
  group!: string;

  @Column({ nullable: true, type: 'int' })
  matchday!: number | null;

  @Column({ nullable: true, type: 'varchar' })
  homeTeamName!: string | null;

  @Column({ nullable: true, type: 'varchar' })
  homeTeamFlag!: string | null;

  @Column({ nullable: true, type: 'varchar' })
  awayTeamName!: string | null;

  @Column({ nullable: true, type: 'varchar' })
  awayTeamFlag!: string | null;

  @Column({ nullable: true, type: 'int' })
  homeScore!: number | null;

  @Column({ nullable: true, type: 'int' })
  awayScore!: number | null;

  @Column({ nullable: true, type: 'varchar' })
  duration!: string | null;

  @Column({ nullable: true, type: 'int' })
  penaltyHomeScore!: number | null;

  @Column({ nullable: true, type: 'int' })
  penaltyAwayScore!: number | null;

  @OneToMany(() => Prediction, (prediction) => prediction.game)
  predictions!: Prediction[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
