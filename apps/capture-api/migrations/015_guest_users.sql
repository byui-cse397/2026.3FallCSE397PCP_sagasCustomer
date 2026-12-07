-- Guest user profiles modeled after `contributor` in packages/contracts/src/model.ts.
-- Unfinished profiles (`completed_at is null`) are auto-deleted after 24 hours.

create table if not exists guest_users (
  id                     uuid primary key default gen_random_uuid(),
  display_name           text,
  institution            text,
  joined_at              timestamptz not null default now(),
  fictional              boolean not null default false,
  verification           text not null default 'guest' check (verification in ('guest', 'verified')),
  terms_accepted_version text,

  -- Login token & lifecycle tracking
  login_token            text not null unique,
  token_created_at       timestamptz not null default now(),
  completed_at           timestamptz
);

create index if not exists guest_users_login_token_idx on guest_users (login_token);
create index if not exists guest_users_pending_cleanup_idx on guest_users (joined_at) where completed_at is null;
