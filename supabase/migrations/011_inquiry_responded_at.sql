alter table inquiries
  add column if not exists responded_at timestamptz;
