import type { Metadata } from "next";
import { PrivacyBody } from "@/components/pages/PrivacyBody";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, graph, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Notice",
  description:
    "How Imsuya Global collects, uses, stores and protects personal data from its website and free website audit, in line with Malaysia's Personal Data Protection Act 2010.",
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Privacy notice", path: "/privacy" },
          ]),
        ])}
      />
      <PrivacyBody />
    </>
  );
}
