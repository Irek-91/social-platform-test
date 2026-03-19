import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { USER_ROLE, USER_ROLES, type UserRole } from '../../../domain/user/user-role';
import { PostOrmEntity } from './post.orm-entity';

@Entity({ name: 'users' })
@Index('uq_users_email', ['email'], { unique: true })
export class UserOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  public id!: string;

  @Column({ type: 'varchar', length: 254 })
  public email!: string;

  @Column({ type: 'enum', enum: USER_ROLES, default: USER_ROLE.USER })
  public role!: UserRole;

  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  public passwordHash!: string;

  @CreateDateColumn({ name: 'created_at' })
  public createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  public updatedAt!: Date;

  @OneToMany(() => PostOrmEntity, (post) => post.author)
  public posts!: PostOrmEntity[];
}
