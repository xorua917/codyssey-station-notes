import { isPublicConfiguration } from "../src/lib/publicConfig.js";

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
  process.env;
if (
  !isPublicConfiguration(url?.trim(), key?.trim()) ||
  !url.startsWith("https://")
) {
  console.error(
    "배포 설정에서 HTTPS Supabase URL과 브라우저용 publishable key를 확인해 주세요.",
  );
  process.exitCode = 1;
}
