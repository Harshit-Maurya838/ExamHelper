// Public URL of the deployed site, used for absolute links in metadata, sitemap and robots.
// Set NEXT_PUBLIC_SITE_URL for a custom domain; on Vercel the production domain is picked up automatically.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const SITE_NAME = "ExamHelper";
export const SITE_DESCRIPTION =
  "Practise multiple-choice questions for any subject, with every answer explained. Turn any syllabus into a quiz with one AI prompt. Featured: AWS Cloud Practitioner (CLF-C02). Free, no login.";
