function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export const env = {
  supabaseUrl: () => required('SUPABASE_URL'),
  supabaseServiceKey: () => required('SUPABASE_SERVICE_ROLE_KEY'),
  appTimezone: () => process.env.APP_TIMEZONE ?? 'America/New_York',
  appPassphrase: () => required('APP_PASSPHRASE'),
  reportModel: () => process.env.REPORT_MODEL ?? 'anthropic/claude-sonnet-4-6',
  cronSecret: () => required('CRON_SECRET'),
};
