alter table inquiries
  add column if not exists read_at timestamptz;
