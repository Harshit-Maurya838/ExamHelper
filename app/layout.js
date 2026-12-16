import "./globals.css";
import { fontVars } from "./fonts";

export const metadata = {
  title: "ExamHelper",
  description: "Practice exam questions offline. Bring your own AI-generated question sets.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
