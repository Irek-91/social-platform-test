import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserRole1710000002000 implements MigrationInterface {
  public name = 'AddUserRole1710000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS role enum('USER','ADMIN') NOT NULL DEFAULT 'USER' AFTER email
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      DROP COLUMN IF EXISTS role
    `);
  }
}
