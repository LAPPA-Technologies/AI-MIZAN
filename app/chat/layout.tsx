import ChatAccessGate from "../../components/ChatAccessGate";

export const metadata = { title: "Chat | AI-Mizan", robots: { index: false, follow: false } };

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <ChatAccessGate>{children}</ChatAccessGate>;
}
