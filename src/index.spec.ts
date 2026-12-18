import { setContext, pgStackContext } from "./index";

const originalQuery = jest.fn((sql: any, _values?: any, _clbk?: any) => sql);

class FakeClient {
  query(sql: any, values?: any, clbk?: any) {
    return originalQuery(sql, values, clbk);
  }
}

const dataSource: any = { driver: { postgres: { Client: FakeClient } } };
const client = new FakeClient();

const withContext = (context: any, fn: () => void) =>
  setContext(dataSource, () => context)({} as any, {} as any, fn);

describe("PgStack context for TypeORM", () => {
  it("rejects non-PostgreSQL data sources", () => {
    expect(() => {
      jest.isolateModules(() => {
        require("./index").setContext({ driver: {} }, () => ({}));
      });
    }).toThrow("PgStack currently supports only PostgreSQL databases");
  });

  it("appends the context comment to write queries", () => {
    const sqls: string[] = [];
    withContext({ userId: 1, apiEndpoint: "/todo" }, () => {
      sqls.push(client.query('INSERT INTO "todo"("task") VALUES ($1)'));
      sqls.push(client.query('update "todo" set "task" = $1'));
      sqls.push(client.query('DELETE FROM "todo" WHERE "id" = $1'));
    });

    const comment = '/*PgStack {"userId":1,"apiEndpoint":"/todo"} PgStack*/';
    expect(sqls[0]).toBe(`INSERT INTO "todo"("task") VALUES ($1) ${comment}`);
    expect(sqls[1]).toBe(`update "todo" set "task" = $1 ${comment}`);
    expect(sqls[2]).toBe(`DELETE FROM "todo" WHERE "id" = $1 ${comment}`);
  });

  it("leaves read queries untouched and forwards values and callback", () => {
    const clbk = jest.fn();
    withContext({ userId: 1 }, () => {
      client.query('SELECT * FROM "todo" WHERE "id" = $1', [1], clbk);
    });

    expect(originalQuery).toHaveBeenLastCalledWith('SELECT * FROM "todo" WHERE "id" = $1', [1], clbk);
  });

  it("does not attach contexts larger than 1MB", () => {
    withContext({ blob: "x".repeat(1000001) }, () => {
      expect(client.query("INSERT INTO todo DEFAULT VALUES")).toBe("INSERT INTO todo DEFAULT VALUES");
    });
  });

  it("pgStackContext sets the context for the current async flow", async () => {
    await Promise.resolve().then(() => {
      pgStackContext({ userId: 7 });
      expect(client.query("UPDATE todo SET task = 'a'")).toBe(
        'UPDATE todo SET task = \'a\' /*PgStack {"userId":7} PgStack*/'
      );
    });
  });
});
