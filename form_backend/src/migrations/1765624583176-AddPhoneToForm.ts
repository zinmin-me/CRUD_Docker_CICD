import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPhoneToForm1765624583176 implements MigrationInterface {
    name = 'AddPhoneToForm1765624583176'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "forms" ADD "phone" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "forms" DROP COLUMN "phone"`);
    }

}
