CREATE TABLE IF NOT EXISTS accounts (id text primary key, hash text not null);
CREATE TABLE IF NOT EXISTS sessions (token text primary key, uid text references accounts, expires timestamptz not null);
CREATE TABLE IF NOT EXISTS attempts (uid text, at_time timestamptz default now());
CREATE TABLE IF NOT EXISTS branches (id text primary key, state jsonb not null);
CREATE TABLE IF NOT EXISTS audit (id bigint generated always as identity, actor text, action text, subject text, at_time timestamptz default now());
