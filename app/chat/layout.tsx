import ChatAccessGate from "../../components/ChatAccessGate";
import { getDictionary, getLocale } from "../../lib/i18n";

export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return { title: `${dict.navChat} — AI-Mizan`, robots: { index: false, follow: false } };
}

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <ChatAccessGate>{children}</ChatAccessGate>;
}
