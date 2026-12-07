export type PaymentInstructions = {
  provider: string;
  method: "GET" | "POST";
  action_url: string;
  fields: Record<string, string>;
};

/**
 * Send the browser to the payment page.
 * - mock (dev): a normal redirect to our fake pay page
 * - PayFast: an auto-submitted form POST with the signed fields
 */
export function startPayment(payment: PaymentInstructions) {
  if (payment.method === "GET") {
    window.location.assign(payment.action_url);
    return;
  }

  const form = document.createElement("form");
  form.method = "POST";
  form.action = payment.action_url;
  form.style.display = "none";

  for (const [name, value] of Object.entries(payment.fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}
