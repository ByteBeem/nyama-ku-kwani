import type { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import PolicyPage from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description: "Delivery information for NYAMA KOKWANI orders in Midrand.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Delivery information"
      title="DELIVERY"
      accent="POLICY."
      intro="The details you need to place and receive a delivery order from NYAMA KOKWANI."
      icon={Truck}
      sections={[
        {
          id: "availability",
          title: "Delivery availability and fees",
          content: (
            <>
              <p>
                Delivery availability depends on your address and current
                service conditions. Select delivery at checkout to confirm
                whether it is available for your order.
              </p>
              <p>
                Any delivery fee and order minimum will be shown at checkout
                before you place your order. Please check the order summary
                before confirming.
              </p>
            </>
          ),
        },
        {
          id: "placing-an-order",
          title: "Placing your order",
          content: (
            <>
              <p>
                Enter a complete and accurate delivery address and a phone
                number where we can reach you. Include useful directions or
                access information in the order instructions.
              </p>
              <p>
                Delivery and collection options are shown during checkout.
                Review your order confirmation for the details submitted.
              </p>
            </>
          ),
        },
        {
          id: "delivery-updates",
          title: "Delivery updates",
          content: (
            <>
              <p>
                Preparation and delivery times can vary with order volume,
                traffic, weather and other local conditions. We do not display
                a guaranteed delivery time here; check your order confirmation
                or use{" "}
                <Link
                  href="/orders"
                  className="font-semibold text-white underline decoration-[#E32932] underline-offset-4 hover:text-[#E32932] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E32932]"
                >
                  Track Order
                </Link>{" "}
                for available updates.
              </p>
              <p>
                If you need help with a delivery, please{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-white underline decoration-[#E32932] underline-offset-4 hover:text-[#E32932] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E32932]"
                >
                  contact our team
                </Link>{" "}
                and include your order number.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
