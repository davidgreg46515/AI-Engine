
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

/** Simple semantic search table schema expected:
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS docs (id serial primary key, content text, embedding vector(1536));
*/
export async function pgSearch({ query, topK = 5 }: { query: string; topK?: number; }) {
  // This is a placeholder. In production you'd embed `query` then use <-> distance in SQL.
  // For MVP, we just return mock rows.
  return [{ id: 1, content: `Result for: ${query}` }];
}
