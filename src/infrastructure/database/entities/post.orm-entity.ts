import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { UserOrmEntity } from './user.orm-entity';

@Entity({ name: 'posts' })
@Index('idx_posts_created_at_id', ['createdAt', 'id'])
@Index('idx_posts_author_id_created_at', ['authorId', 'createdAt'])
export class PostOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  public id!: string;

  @Column({ type: 'uuid', name: 'author_id' })
  public authorId!: string;

  @Column({ type: 'varchar', length: 300 })
  public title!: string;

  @Column({ type: 'text' })
  public content!: string;

  @CreateDateColumn({ name: 'created_at' })
  public createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  public updatedAt!: Date;

  @ManyToOne(() => UserOrmEntity, (user) => user.posts, {
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'author_id' })
  public author!: UserOrmEntity;
}
