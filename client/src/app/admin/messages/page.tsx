import type { Metadata } from "next";
import { apiGet } from "@/lib/server-api";
import { InboxList, type InboxMessage } from "@/components/admin/inbox-list";
import { hint } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Inbox", robots: { index: false } };

export default async function MessagesPage() {
  const { data } = await apiGet<{ messages: InboxMessage[] }>("/api/admin/messages");
  const messages = data?.messages ?? [];
  const unread = messages.filter((m) => !m.read).length;
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Inbox</h1>
        <p className={hint}>{messages.length} messages · {unread} unread</p>
      </header>
      <InboxList messages={messages} />
    </div>
  );
}
