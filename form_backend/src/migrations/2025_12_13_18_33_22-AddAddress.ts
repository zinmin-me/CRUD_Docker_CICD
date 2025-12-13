import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAddress20251213183322 implements MigrationInterface {
    name = 'AddAddress20251213183322'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "forms" ADD "address" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "forms" DROP COLUMN "address"`);
    }

}
