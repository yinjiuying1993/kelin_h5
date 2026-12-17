/**
 * Copy to common/app-config.local.js (gitignored) and fill real values.
 * Keys match iOS AppConfig / Android secrets.properties exactly.
 */
export default {
	SUPABASE_URL: 'https://your-dev-project.supabase.co',
	SUPABASE_ANON_KEY: 'REPLACE_WITH_SUPABASE_ANON_KEY',
	API_BASE_URL: 'https://api-dev.example.invalid',
	APP_ENV: 'dev'
}
