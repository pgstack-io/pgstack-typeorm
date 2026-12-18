import { pgStackUpSQL, pgStackDownSQL } from "./migration-helpers";

describe("migration helpers", () => {
  it("pgStackUpSQL installs the PgStack context triggers", () => {
    const sql = pgStackUpSQL();

    expect(sql).toContain("$pgstack_install$");
    expect(sql).toContain("_pgstack_row_trigger_func");
    expect(sql).toContain("_pgstack_orm_create_triggers");
    expect(sql).toContain("_pgstack_orm_create_table_trigger");
    expect(sql).toContain("_bemi_row_trigger_func");
  });

  it("pgStackDownSQL removes the PgStack triggers and setup objects", () => {
    const sql = pgStackDownSQL();

    expect(sql).toContain("DROP EVENT TRIGGER IF EXISTS _pgstack_orm_create_table_trigger");
    expect(sql).toContain("DROP FUNCTION IF EXISTS public._pgstack_orm_create_table_trigger_func()");
    expect(sql).not.toMatch(/DROP[^;]*_bemi_/);
  });
});
