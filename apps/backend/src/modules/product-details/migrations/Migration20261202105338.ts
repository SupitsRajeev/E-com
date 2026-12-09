import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261202105338 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "size_chart" ("id" text not null, "name" text not null, "unit" text check ("unit" in ('cm', 'in')) not null default 'cm', "table" jsonb not null, "notes" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "size_chart_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_size_chart_deleted_at" ON "size_chart" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "product_details" ("id" text not null, "fabric_composition" text null, "fabric_weight_gsm" integer null, "care_instructions" text null, "fit" text check ("fit" in ('slim', 'regular', 'relaxed', 'oversized')) null, "fit_notes" text null, "model_measurements" text null, "country_of_origin" text null, "size_chart_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "product_details_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_details_size_chart_id" ON "product_details" ("size_chart_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_details_deleted_at" ON "product_details" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "product_details" add constraint "product_details_size_chart_id_foreign" foreign key ("size_chart_id") references "size_chart" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "product_details" drop constraint if exists "product_details_size_chart_id_foreign";`);

    this.addSql(`drop table if exists "size_chart" cascade;`);

    this.addSql(`drop table if exists "product_details" cascade;`);
  }

}
