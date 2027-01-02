import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { getPool } from "@/lib/db";

const scrypt = promisify(scryptCallback);
const SESSION_DAYS = 30;

export type Customer = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  avatar: string | null;
  hasPassword: boolean;
  googleLinked: boolean;
};

type CustomerRow = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
  avatar: string | null;
  password_hash: string | null;
  google_id: string | null;
};

const CUSTOMER_COLUMNS = "id, email, name, phone, address, avatar, password_hash, google_id";

function asCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone?.trim() || "",
    address: row.address?.trim() || "",
    avatar: row.avatar?.trim() || null,
    hasPassword: Boolean(row.password_hash),
    googleLinked: Boolean(row.google_id),
  };
}

export function normalizeAvatar(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("data:image/jpeg;base64,") ||
    trimmed.startsWith("data:image/png;base64,") ||
    trimmed.startsWith("data:image/webp;base64,")
  ) {
    if (trimmed.length > 400_000) throw new Error("That photo is too large.");
    return trimmed;
  }
  if (/^https:\/\/\S+$/i.test(trimmed) && trimmed.length < 2000) return trimmed;
  throw new Error("Use a JPG, PNG, or WebP photo.");
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = (await scrypt(password, salt, 64)) as Buffer;
  const current = Buffer.from(hash, "hex");
  return current.length === next.length && timingSafeEqual(current, next);
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function ensureCustomerTables() {
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT,
      google_id TEXT UNIQUE,
      avatar TEXT,
      phone TEXT,
      address TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("ALTER TABLE customers ADD COLUMN IF NOT EXISTS avatar TEXT");
  await pool.query("ALTER TABLE customers ADD COLUMN IF NOT EXISTS phone TEXT");
  await pool.query("ALTER TABLE customers ADD COLUMN IF NOT EXISTS address TEXT");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_sessions (
      token_hash TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_carts (
      customer_id TEXT PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
      lines JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findCustomerByEmail(email: string) {
  await ensureCustomerTables();
  const pool = getPool();
  const result = await pool.query<CustomerRow>(
    `SELECT ${CUSTOMER_COLUMNS} FROM customers WHERE email = $1`,
    [normalizeEmail(email)],
  );
  return result.rows[0] ?? null;
}

export async function createPasswordCustomer(name: string, email: string, password: string) {
  await ensureCustomerTables();
  const trimmedName = name.trim();
  const trimmedEmail = normalizeEmail(email);
  if (!trimmedName) throw new Error("Enter your name.");
  if (!trimmedEmail || !trimmedEmail.includes("@")) throw new Error("Enter a valid email.");
  if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
  const existing = await findCustomerByEmail(trimmedEmail);
  if (existing) throw new Error("That email already has an account.");
  const pool = getPool();
  const id = `cus-${randomBytes(8).toString("hex")}`;
  await pool.query(
    "INSERT INTO customers (id, email, name, password_hash) VALUES ($1, $2, $3, $4)",
    [id, trimmedEmail, trimmedName, await hashPassword(password)],
  );
  return { id, email: trimmedEmail, name: trimmedName, phone: "", address: "", avatar: null, hasPassword: true, googleLinked: false };
}

export async function loginPasswordCustomer(email: string, password: string) {
  const row = await findCustomerByEmail(email);
  if (!row?.password_hash || !(await verifyPassword(password, row.password_hash))) {
    throw new Error("Email or password is incorrect.");
  }
  return asCustomer(row);
}

export async function upsertGoogleCustomer(input: { googleId: string; email: string; name: string; picture?: string }) {
  await ensureCustomerTables();
  const pool = getPool();
  const email = normalizeEmail(input.email);
  let picture: string | null = null;
  if (input.picture) {
    try {
      picture = normalizeAvatar(input.picture);
    } catch {
      picture = null;
    }
  }
  const byGoogle = await pool.query<CustomerRow>(
    `SELECT ${CUSTOMER_COLUMNS} FROM customers WHERE google_id = $1`,
    [input.googleId],
  );
  if (byGoogle.rows[0]) {
    const current = byGoogle.rows[0];
    if (picture && (!current.avatar || current.avatar.startsWith("https://"))) {
      await pool.query("UPDATE customers SET avatar = $2 WHERE id = $1", [current.id, picture]);
      return asCustomer({ ...current, avatar: picture });
    }
    return asCustomer(current);
  }
  const byEmail = await findCustomerByEmail(email);
  if (byEmail) {
    const avatar = byEmail.avatar && !byEmail.avatar.startsWith("https://") ? byEmail.avatar : picture;
    await pool.query(
      "UPDATE customers SET google_id = $2, name = COALESCE(NULLIF(name, ''), $3), avatar = COALESCE($4, avatar) WHERE id = $1",
      [byEmail.id, input.googleId, input.name.trim() || byEmail.name, avatar],
    );
    return asCustomer({ ...byEmail, google_id: input.googleId, avatar: avatar ?? byEmail.avatar });
  }
  const id = `cus-${randomBytes(8).toString("hex")}`;
  const name = input.name.trim() || email.split("@")[0] || "Customer";
  await pool.query(
    "INSERT INTO customers (id, email, name, google_id, avatar) VALUES ($1, $2, $3, $4, $5)",
    [id, email, name, input.googleId, picture],
  );
  return { id, email, name, phone: "", address: "", avatar: picture, hasPassword: false, googleLinked: true };
}

export async function createCustomerSession(customerId: string) {
  await ensureCustomerTables();
  const token = randomBytes(32).toString("hex");
  const pool = getPool();
  await pool.query(
    "INSERT INTO customer_sessions (token_hash, customer_id, expires_at) VALUES ($1, $2, NOW() + ($3 || ' days')::interval)",
    [hashSessionToken(token), customerId, String(SESSION_DAYS)],
  );
  return token;
}

export async function loadCustomerBySession(token: string | undefined) {
  if (!token) return null;
  await ensureCustomerTables();
  const pool = getPool();
  const result = await pool.query<CustomerRow>(
    `SELECT c.id, c.email, c.name, c.phone, c.address, c.avatar, c.password_hash, c.google_id
     FROM customer_sessions s
     JOIN customers c ON c.id = s.customer_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
    [hashSessionToken(token)],
  );
  return result.rows[0] ? asCustomer(result.rows[0]) : null;
}

export async function deleteCustomerSession(token: string | undefined) {
  if (!token) return;
  await ensureCustomerTables();
  const pool = getPool();
  await pool.query("DELETE FROM customer_sessions WHERE token_hash = $1", [hashSessionToken(token)]);
}

export async function saveCustomerProfile(
  customerId: string,
  input: { name: string; phone: string; address: string },
) {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const address = input.address.trim();
  if (!name) throw new Error("Enter your name.");
  if (phone && !/^[0-9+\-\s()]{6,20}$/.test(phone)) throw new Error("Enter a valid phone number.");
  if (address.length > 400) throw new Error("Use a shorter delivery address.");
  await ensureCustomerTables();
  const pool = getPool();
  await pool.query("UPDATE customers SET name = $2, phone = $3, address = $4 WHERE id = $1", [
    customerId,
    name,
    phone || null,
    address || null,
  ]);
  const result = await pool.query<CustomerRow>(`SELECT ${CUSTOMER_COLUMNS} FROM customers WHERE id = $1`, [customerId]);
  return result.rows[0] ? asCustomer(result.rows[0]) : null;
}

export async function saveCustomerAvatar(customerId: string, avatar: string | null) {
  await ensureCustomerTables();
  const pool = getPool();
  await pool.query("UPDATE customers SET avatar = $2 WHERE id = $1", [customerId, avatar]);
  const result = await pool.query<CustomerRow>(`SELECT ${CUSTOMER_COLUMNS} FROM customers WHERE id = $1`, [customerId]);
  return result.rows[0] ? asCustomer(result.rows[0]) : null;
}

export async function loadCustomerCart(customerId: string) {
  await ensureCustomerTables();
  const pool = getPool();
  const result = await pool.query<{ lines: unknown }>("SELECT lines FROM customer_carts WHERE customer_id = $1", [customerId]);
  return Array.isArray(result.rows[0]?.lines) ? result.rows[0].lines : [];
}

export async function saveCustomerCart(customerId: string, lines: unknown) {
  await ensureCustomerTables();
  const pool = getPool();
  await pool.query(
    `INSERT INTO customer_carts (customer_id, lines, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (customer_id) DO UPDATE SET lines = EXCLUDED.lines, updated_at = NOW()`,
    [customerId, JSON.stringify(lines)],
  );
}

export function googleAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
}

export const CUSTOMER_SESSION_COOKIE = "gw-customer-session";
export const GOOGLE_STATE_COOKIE = "gw-google-oauth-state";
export const SESSION_MAX_AGE = SESSION_DAYS * 24 * 60 * 60;
