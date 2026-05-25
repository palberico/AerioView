alter table inquiries
  add column if not exists converted_at timestamptz;
