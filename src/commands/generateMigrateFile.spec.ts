import fs from "fs";
import path from "path";
import { generateMigrationFile } from "./generateMigrateFile";

describe("generateMigrationFile", () => {
  const tmpRoot = path.join(__dirname, "..", "..", ".tmp-test-migrations");

  beforeEach(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    fs.mkdirSync(tmpRoot);
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("writes a timestamped migration that uses the PgStack helpers", async () => {
    await generateMigrationFile(path.relative(process.cwd(), tmpRoot));

    const files = fs.readdirSync(tmpRoot);
    expect(files).toHaveLength(1);
    const match = files[0].match(/^(\d+)-PgStack\.ts$/);
    expect(match).not.toBeNull();

    const content = fs.readFileSync(path.join(tmpRoot, files[0]), "utf8");
    expect(content).toContain(`export class PgStack${match![1]} implements MigrationInterface`);
    expect(content).toContain('} from "@pgstack-io/typeorm";');
    expect(content).toContain("queryRunner.query(pgStackUpSQL())");
    expect(content).toContain("queryRunner.query(pgStackDownSQL())");
  });
});
