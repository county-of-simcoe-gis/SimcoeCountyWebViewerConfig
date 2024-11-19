import { Pool } from "pg";

interface Config {
  user?: string;
  host?: string;
  database?: string;
  password?: string;
  port?: number;
}

interface QueryResultRow {
  [column: string]: any;
}

interface Callback<T> {
  (result: T): void;
}

export default class PostgresClient {
  private pool: Pool;

  constructor() {
    let conInfo: Config | null = null;
    conInfo = {
      user: process.env.PG_TABULAR_USER,
      host: process.env.PG_SERVER,
      database: process.env.PG_TABULAR_DB,
      password: process.env.PG_TABULAR_PASS,
      port: process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432,
    };

    if (!conInfo) {
      throw new Error("Connection info is not defined for the given database.");
    }
    this.pool = new Pool({
      user: conInfo.user,
      host: conInfo.host,
      database: conInfo.database,
      password: conInfo.password,
      port: conInfo.port,
    });
  }

  // INSERT RECORD
  public executeSqlWithValues(sql: string, values: any[], callback?: Callback<{ result?: string }>) {
    this.pool.query(sql, values, (err, res) => {
      const result = err ? { result: err.stack } : { result: "OK" };
      if (callback) callback(result);
    });
  }

  // INSERT RECORD AND RETURN ID OF NEW RECORD
  public insertWithReturnId(sql: string, values: any[], callback: Callback<number>) {
    this.pool.query(sql, values, (err, res) => {
      if (err || !res.rows || res.rows.length === 0) {
        throw new Error("No ID returned or query failed.");
      }
      const id = res.rows[0].id;
      callback(id);
    });
  }

  // RETURN FIRST RECORD
  public selectFirst(sql: string, callback: Callback<QueryResultRow | { error: string }>) {
    this.pool.query(sql, (err, res) => {
      if (res === undefined || res.rows.length === 0) {
        callback({ error: "Query returned ZERO records." });
        return;
      }

      const row = res.rows[0];
      callback(row);
    });
  }

  // RETURN FIRST RECORD USING VALUES
  public selectFirstWithValues(sql: string, values: any[], callback: Callback<QueryResultRow | { error: string }>) {
    this.pool.query(sql, values, (err, res) => {
      if (res === undefined || res.rows.length === 0) {
        callback({ error: "Query returned ZERO records." });
        return;
      }

      const row = res.rows[0];
      callback(row);
    });
  }

  // RETURN MULTIPLE RECORDS ASYNC
  public async selectFirstWithValuesWait(sql: string, values: any[]): Promise<QueryResultRow[]> {
    const client = await this.pool.connect();
    try {
      const res = await client.query(sql, values);
      return res.rows[0];
    } catch (err) {
      throw err;
    } finally {
      client.release();
    }
  }
  // RETURN MULTIPLE RECORDS
  public selectAll(sql: string, callback: Callback<QueryResultRow[] | { error: string }>) {
    this.pool.query(sql, (err, res) => {
      if (res === undefined || res.rows.length === 0) {
        callback({ error: "Query returned ZERO records." });
        return;
      }

      callback(res.rows);
    });
  }

  // RETURN MULTIPLE RECORDS
  public selectAllWithValues(sql: string, values: any[], callback: Callback<QueryResultRow[] | { error: string }>) {
    this.pool.query(sql, values, (err, res) => {
      if (res === undefined || res.rows.length === 0) {
        callback({ error: "Query returned ZERO records." });
        return;
      }

      callback(res.rows);
    });
  }

  // RETURN MULTIPLE RECORDS ASYNC
  public async selectAllWithValuesWait(sql: string, values: any[]): Promise<QueryResultRow[]> {
    const client = await this.pool.connect();
    try {
      const res = await client.query(sql, values);
      return res.rows;
    } catch (err) {
      throw err;
    } finally {
      client.release();
    }
  }

  // Add this new method
  public async insertOneWait(sql: string, values: any[]): Promise<QueryResultRow> {
    const client = await this.pool.connect();
    try {
      // Validate required values
      if (!values || values.some((v) => v === undefined)) {
        throw new Error("Missing required values for insert");
      }

      const res = await client.query(sql, values);
      if (!res.rows || res.rows.length === 0) {
        throw new Error("Insert failed - no rows returned");
      }
      return res.rows[0];
    } catch (err) {
      console.error("insertOneWait error:", {
        sql,
        values,
        error: err instanceof Error ? err.message : err,
      });
      throw err;
    } finally {
      client.release();
    }
  }

  public async updateOneWait(sql: string, values: any[]): Promise<QueryResultRow> {
    const client = await this.pool.connect();
    try {
      const res = await client.query(sql, values);
      return res.rows[0];
    } catch (err) {
      throw err;
    } finally {
      client.release();
    }
  }

  public async deleteOneWait(sql: string, values: any[]): Promise<QueryResultRow> {
    const client = await this.pool.connect();
    try {
      const res = await client.query(sql, values);
      return res.rows[0];
    } catch (err) {
      throw err;
    } finally {
      client.release();
    }
  }
}
