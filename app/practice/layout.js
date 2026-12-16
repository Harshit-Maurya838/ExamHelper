// The practice page is a client component, so its metadata lives here.
export const metadata = {
  title: "Practice",
  description: "Practise your question sets: in order, shuffled, a 65-question mock exam, or one section at a time. Add your own set from any syllabus.",
  alternates: { canonical: "/practice" },
};

export default function PracticeLayout({ children }) {
  return children;
}
