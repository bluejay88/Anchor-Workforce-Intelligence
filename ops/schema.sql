begin;
create schema if not exists anchor_ops;
revoke all on schema anchor_ops from public;
create table if not exists anchor_ops.daily (
 day date primary key, visits integer not null, inquiries integer not null, clients integer not null,
 check (visits >= inquiries and inquiries >= clients and clients >= 0)
);
create table if not exists anchor_ops.editorial (
 slug text primary key check (slug ~ '^[a-z0-9-]+$'),
 title text not null, state text not null default 'draft' check(state in ('draft','review','approved','published')),
 revision integer not null default 1 check(revision>0),
 updated_at timestamptz not null default now()
);
revoke all on all tables in schema anchor_ops from public;
commit;