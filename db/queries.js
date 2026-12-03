import pool from "./pool.js";

async function createTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      text VARCHAR(255) NOT NULL,
      user_name VARCHAR(100) NOT NULL,
      added TIMESTAMPTZ NOT NULL
    );
  `);
}

async function createUserTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      fullname VARCHAR(255) NOT NULL,
      username VARCHAR(100) UNIQUE NOT NULL,
      member BOOLEAN NOT NULL DEFAULT FALSE,
      is_admin BOOLEAN NOT NULL DEFAULT FALSE,
      hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function alterMessageTable() {
  await pool.query(`
    ALTER TABLE messages 
    ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(user_id);
  `);
}

export async function createUser({ fullname, username, hash, created_at }) {
  await ensureSchema();
  const { rows } = await pool.query(
    `
    INSERT INTO users (fullname, username, hash, created_at)
    VALUES ($1, $2, $3, $4)
    RETURNING user_id, fullname, username, member, is_admin;
  `,
    [fullname, username, hash, created_at],
  );
  return rows[0];
}

export async function getUserByUsername(username) {
  await ensureSchema();
  const { rows } = await pool.query(
    `
    SELECT fullname, username FROM users
    WHERE username = $1;
    `,
    [username],
  );
  return rows[0];
}
export async function getMessages() {
  await ensureSchema();
  const { rows } = await pool.query(`
        SELECT messages.id, messages.text, messages.user_name as user, messages.added,
        users.fullname, users.member as member, users.is_admin as admin
        FROM messages
        LEFT JOIN users ON messages.user_id = users.user_id
        ORDER BY messages.added DESC;
    `);
  return rows;
}

export async function insertMessagesPost({ text, user, added, userId = null }) {
  await ensureSchema();
  await pool.query(
    `INSERT INTO messages (text, user_name, added, user_id)
     VALUES ($1, $2, $3, $4)`,
    [text, user, added, userId],
  );
}

export async function deleteMessage(id) {
  await ensureSchema();
  await pool.query("DELETE FROM messages WHERE id = $1", [id]);
}

let schemaPromise = null;

function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await createTable();
      await createUserTable();
      await alterMessageTable();
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}
