import type { Metadata } from "next";
import { VOICE_NAME } from "@/data/assistants";
import { AssistantsBody } from "@/components/pages/AssistantsBody";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, assistantsSchema, breadcrumbSchema, faqSchema, graph, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/ai-assistants",
  title: "AI Assistants · AI Receptionist for Calls, Chats & Bookings",
  description:
    `Meet Zuri, Maya and ${VOICE_NAME}, Imsuya Global's AI receptionists in Malaysia. They answer every call, day and night, book appointments and log it all in one dashboard. Maya and ${VOICE_NAME} also answer WhatsApp, Instagram, Messenger and website chat.`,
});

export default function AssistantsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "AI assistants", path: "/ai-assistants" },
          ]),
          { "@type": "WebPage", url: absoluteUrl("/ai-assistants"), name: "AI assistants" },
          ...assistantsSchema(),
          faqSchema("assistants"),
        ])}
      />
      <AssistantsBody />
    </>
  );
}
