import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1796004464302 implements MigrationInterface {
    name = 'InitSchema1796004464302'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(255) NOT NULL, "description" text NOT NULL, "price" integer NOT NULL, "stock" integer NOT NULL DEFAULT '0', "imageUrl" character varying(500), "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "customers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fullName" character varying(255) NOT NULL, "email" character varying(255) NOT NULL, "phone" character varying(20), "address" character varying(500) NOT NULL, "city" character varying(100) NOT NULL, "department" character varying(100), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8536b8b85c06969f84f0c098b03" UNIQUE ("email"), CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "idx_customers_email" ON "customers" ("email") `);
        await queryRunner.query(`CREATE TABLE "transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "customer_id" uuid NOT NULL, "product_id" uuid NOT NULL, "quantity" integer NOT NULL DEFAULT '1', "unit_price" integer NOT NULL, "base_fee" integer NOT NULL, "delivery_fee" integer NOT NULL, "total_amount" integer NOT NULL, "currency" character varying(3) NOT NULL DEFAULT 'COP', "status" character varying(20) NOT NULL DEFAULT 'PENDING', "payment_provider_transaction_id" character varying(100), "payment_reference" character varying(100) NOT NULL, "payment_method_type" character varying(50) NOT NULL DEFAULT 'CARD', "card_last_four" character varying(4), "card_brand" character varying(20), "error_reason" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_706281e91c77293b5eb85a8de8d" UNIQUE ("payment_reference"), CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "idx_transactions_reference" ON "transactions" ("payment_reference") `);
        await queryRunner.query(`CREATE INDEX "idx_transactions_customer_id" ON "transactions" ("customer_id") `);
        await queryRunner.query(`CREATE INDEX "idx_transactions_status" ON "transactions" ("status") `);
        await queryRunner.query(`CREATE TABLE "deliveries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "transaction_id" uuid NOT NULL, "customer_id" uuid NOT NULL, "product_id" uuid NOT NULL, "quantity" integer NOT NULL, "full_name" character varying(255) NOT NULL, "address" character varying(500) NOT NULL, "city" character varying(100) NOT NULL, "phone" character varying(20), "status" character varying(20) NOT NULL DEFAULT 'PENDING', "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_e7b05ec8e2e60b4c3fea6cbc0bc" UNIQUE ("transaction_id"), CONSTRAINT "REL_e7b05ec8e2e60b4c3fea6cbc0b" UNIQUE ("transaction_id"), CONSTRAINT "PK_a6ef225c5c5f0974e503bfb731f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_deliveries_transaction_id" ON "deliveries" ("transaction_id") `);
        await queryRunner.query(`ALTER TABLE "transactions" ADD CONSTRAINT "FK_6f09843c214f21a462b54b11e8d" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "transactions" ADD CONSTRAINT "FK_8d5b2e87f2129081ebacc894f8f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "deliveries" ADD CONSTRAINT "FK_e7b05ec8e2e60b4c3fea6cbc0bc" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "deliveries" ADD CONSTRAINT "FK_89c5783be020ff65d2d8dd0da85" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "deliveries" ADD CONSTRAINT "FK_69f52617f54c744d172592e74ae" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "deliveries" DROP CONSTRAINT "FK_69f52617f54c744d172592e74ae"`);
        await queryRunner.query(`ALTER TABLE "deliveries" DROP CONSTRAINT "FK_89c5783be020ff65d2d8dd0da85"`);
        await queryRunner.query(`ALTER TABLE "deliveries" DROP CONSTRAINT "FK_e7b05ec8e2e60b4c3fea6cbc0bc"`);
        await queryRunner.query(`ALTER TABLE "transactions" DROP CONSTRAINT "FK_8d5b2e87f2129081ebacc894f8f"`);
        await queryRunner.query(`ALTER TABLE "transactions" DROP CONSTRAINT "FK_6f09843c214f21a462b54b11e8d"`);
        await queryRunner.query(`DROP INDEX "public"."idx_deliveries_transaction_id"`);
        await queryRunner.query(`DROP TABLE "deliveries"`);
        await queryRunner.query(`DROP INDEX "public"."idx_transactions_status"`);
        await queryRunner.query(`DROP INDEX "public"."idx_transactions_customer_id"`);
        await queryRunner.query(`DROP INDEX "public"."idx_transactions_reference"`);
        await queryRunner.query(`DROP TABLE "transactions"`);
        await queryRunner.query(`DROP INDEX "public"."idx_customers_email"`);
        await queryRunner.query(`DROP TABLE "customers"`);
        await queryRunner.query(`DROP TABLE "products"`);
    }

}
