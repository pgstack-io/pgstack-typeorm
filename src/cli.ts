#!/usr/bin/env node

import { Command } from "commander";
import { generateMigrationFile } from "./commands/generateMigrateFile";

const program = new Command();

program.name("pgstack-typeorm").description("CLI to PgStack utilities").version("1.4.0");

program
  .command("migration:create <path-to-destination-dir>")
  .description("Create a new TypeORM migration file with PgStack DB triggers")
  .action((pathToMigrationsDir: string) => {
    generateMigrationFile(pathToMigrationsDir);
  });

program.parseAsync(process.argv);
