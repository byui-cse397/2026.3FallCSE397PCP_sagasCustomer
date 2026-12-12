-- Audio records: one row per audio file, shaped like `mediaRef` in
-- packages/contracts/src/model.ts.
--
-- 001 created `audio_records` with the record id as its key and only a content
-- type and a filename. A record can arrive in several files (the contract says
-- so), so the key moves to the row's own UUID, and the record id stays as a
-- foreign key. Column names are snake_case: 002 created unquoted camelCase
-- columns on `image_records`, which Postgres folded to lowercase.
--
-- `processing` follows the contract (`uploaded | processing | ready | failed`).
-- The `processing_state` enum from 002 uses other words and is left alone,
-- because `image_records` still depends on it.

-- A record id no longer identifies one audio row.
alter table audio_records drop constraint if exists audio_records_pkey;

alter table audio_records add column if not exists id uuid not null default gen_random_uuid();
alter table audio_records add primary key (id);

-- `audio_record_type` only knew wav and mp3. The accepted types are a rule the
-- API enforces, so the column becomes plain text with a check that mirrors it.
alter table audio_records alter column content_type type text using content_type::text;
alter table audio_records add constraint audio_records_content_type_check
  check (content_type in ('audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg'));

alter table audio_records add column if not exists kind media_kind not null default 'audio';
-- A key in object storage, never a URL: `records/<recordId>/<mediaId>/<filename>`.
-- Null until the bytes have arrived.
alter table audio_records add column if not exists storage_key text;
alter table audio_records add column if not exists byte_size bigint;
alter table audio_records add column if not exists checksum text;
alter table audio_records add column if not exists processing text not null default 'uploaded'
  check (processing in ('uploaded', 'processing', 'ready', 'failed'));
alter table audio_records add column if not exists processing_error text;
alter table audio_records add column if not exists duration_seconds double precision;
alter table audio_records add column if not exists created_at timestamptz not null default now();

create index if not exists audio_records_record_id_idx on audio_records (record_id);
