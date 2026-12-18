import type { Metadata } from "next";
import { FreeAuditBody } from "@/components/pages/FreeAuditBody";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, breadcrumbSchema, graph, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/free-audit",
  title: "Free Website Audit · Your Site's Score in 5 Minutes",
  description:
    "A free website audit from Imsuya Global: how you show up on Google, speed on phones, contact and trust, compared with up to 3 competitors. Your report arrives by email in under 10 minutes.",
});

export default function FreeAuditPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Free website audit", path: "/free-audit" },
          ]),
          {
            "@type": "WebPage",
            url: absoluteUrl("/free-audit"),
            name: "Free website audit",
            description:
              "Check how a business website does on Google, on phones, for contact and for trust, with a report by email in under 10 minutes.",
          },
        ])}
      />
      <FreeAuditBody />
    </>
  );
}
