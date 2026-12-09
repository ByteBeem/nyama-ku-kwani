import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import PolicyPage from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How to contact NYAMA KOKWANI about a refund or order issue.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Order support"
      title="REFUND"
      accent="POLICY."
      intro="If something is not right with your order or payment, let us know so we can review it."
      icon={CreditCard}
      sections={[
        {
          id: "when-to-contact-us",
          title: "When to contact us",
          content: (
            <>
              <p>
                Contact us as soon as you can if an order is missing an item,
                was prepared incorrectly, arrives with a quality concern, or
                you believe you were charged more than once.
              </p>
              <p>
                Include your order number, the details of the issue and the
                best way to reach you. For a food-quality concern, a photo can
                help us understand what happened.
              </p>
            </>
          ),
        },
        {
          id: "review-and-resolution",
          title: "Review and resolution",
          content: (
            <>
              <p>
                We review each report and follow up with you about the next
                steps. Depending on the circumstances and applicable consumer
                rights, a suitable resolution may include correcting an order
                issue or arranging a refund.
              </p>
              <p>
                A refund is not automatic. We may ask for additional
                information so we can properly review the order.
              </p>
            </>
          ),
        },
        {
          id: "refund-processing",
          title: "Refund processing",
          content: (
            <>
              <p>
                Where a refund is approved, it will generally be returned
                through the original payment method where possible. The time
                for the funds to appear can depend on your bank or payment
                provider.
              </p>
              <p>
                If you have a question about a payment, contact us with your
                order number and payment details. Please do not send full card
                numbers or security codes by email.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
