import type { Metadata } from "next";
import { PackageCheck } from "lucide-react";
import PolicyPage from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Returns Policy",
  description: "What to do if there is a problem with a NYAMA KOKWANI order.",
};

export default function ReturnPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Order support"
      title="RETURNS"
      accent="POLICY."
      intro="Our food is made to order. Here is what to do if an item is not what you expected."
      icon={PackageCheck}
      sections={[
        {
          id: "food-orders",
          title: "Food orders",
          content: (
            <>
              <p>
                Because food is prepared to order and is perishable, we cannot
                accept it back as a change-of-mind return after it has been
                handed over.
              </p>
              <p>
                If your order is incorrect, incomplete or has a quality
                concern, contact us as soon as possible with your order
                number and details. We will review the issue and discuss an
                appropriate next step.
              </p>
            </>
          ),
        },
        {
          id: "quality-concerns",
          title: "Quality or safety concerns",
          content: (
            <>
              <p>
                If you are concerned that an item may be unsafe to eat, stop
                eating it and contact us promptly. If it is safe to do so,
                keep the item and packaging available while we review your
                report.
              </p>
              <p>
                Please tell us what happened and include a photo if you can.
                We may ask for more information to help us investigate.
              </p>
            </>
          ),
        },
        {
          id: "consumer-rights",
          title: "Your consumer rights",
          content: (
            <p>
              This policy does not limit any rights you may have under
              applicable South African consumer-protection law.
            </p>
          ),
        },
      ]}
    />
  );
}
