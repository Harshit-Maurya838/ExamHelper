import "./globals.css";
import { fontVars } from "./fonts";
import RegisterSW from "./RegisterSW";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/site";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} · Practice questions for any exam`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["exam practice", "MCQ", "quiz", "AWS Cloud Practitioner", "CLF-C02", "CSE3015", "practice questions", "AI quiz generator"],
  authors: [{ name: "Harshit Maurya", url: "https://github.com/Harshit-Maurya838" }],
  creator: "Harshit Maurya",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/", locale: "en_IN", title: `${SITE_NAME} · Notes that quiz you back`, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", creator: "@HarshitOnLinux", title: `${SITE_NAME} · Notes that quiz you back`, description: SITE_DESCRIPTION },
};

export const viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
