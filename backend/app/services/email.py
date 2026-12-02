
import logging
import os
import smtplib
import ssl
import html

from email.message import EmailMessage
from email.utils import formataddr
from pathlib import Path
from decimal import Decimal

from dotenv import load_dotenv


logger = logging.getLogger(__name__)

# Load the backend .env file.
BACKEND_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_ROOT / ".env")


def money(value):
    amount = Decimal(str(value or 0))
    return f"R {amount:,.2f}"


def display_value(value):
    if value is None:
        return "Not provided"

    return str(
        getattr(value, "value", value)
    ).replace("_", " ").title()


def send_order_confirmation_email(order, receipt_pdf=None):
    """
    Send a branded order confirmation email.
    Returns True if successfully sent, otherwise False.
    """

    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    from_name = os.getenv("SMTP_FROM_NAME", "NYAMA KU KWANI")
    reply_to = os.getenv("SMTP_REPLY_TO", smtp_username)

    if not smtp_username or not smtp_password:
        logger.error(
            "Order confirmation email not sent: "
            "SMTP_USERNAME or SMTP_PASSWORD is missing."
        )
        return False

    recipient = (order.customer_email or "").strip()

    if not recipient:
        logger.error(
            "Order confirmation email not sent: "
            "customer email is missing for %s",
            order.order_number,
        )
        return False

    order_number = html.escape(str(order.order_number))
    customer_name = html.escape(str(order.customer_name or "Customer"))
    order_type = display_value(order.order_type)
    payment_method = display_value(order.payment_method)
    payment_status = display_value(order.payment_status)
    order_status = display_value(order.status)

    safe_order_type = html.escape(order_type)
    safe_payment_method = html.escape(payment_method)
    safe_payment_status = html.escape(payment_status)
    safe_order_status = html.escape(order_status)

    delivery_address = (
        str(order.delivery_address).strip()
        if order.delivery_address
        else "Collection order"
        if order_type == "Collection"
        else "Not provided"
    )

    safe_address = html.escape(delivery_address)

    # Build product rows from the saved database order items.
    item_rows = []

    text_items = []

    for item in order.items:
        product_name = html.escape(str(item.product_name))
        quantity = int(item.quantity)
        unit_price = money(item.unit_price)
        line_total = money(item.line_total)

        item_rows.append(f"""
            <tr>
                <td style="padding:14px 12px;border-bottom:1px solid #eeeeee;">
                    <div style="font-weight:700;color:#202020;">
                        {product_name}
                    </div>
                    <div style="font-size:12px;color:#888888;margin-top:4px;">
                        {quantity} × {unit_price}
                    </div>
                </td>
                <td style="padding:14px 12px;border-bottom:1px solid #eeeeee;
                           text-align:right;font-weight:700;color:#202020;
                           white-space:nowrap;">
                    {line_total}
                </td>
            </tr>
        """)

        text_items.append(
            f"{item.product_name} | "
            f"{quantity} x {unit_price} = {line_total}"
        )

    items_html = "".join(item_rows)

    subtotal = money(order.subtotal)
    delivery_fee = money(order.delivery_fee)
    total = money(order.total)

    created_at = order.created_at

    order_date = (
        created_at.strftime("%d %B %Y at %H:%M")
        if created_at
        else "Recently"
    )

    safe_order_date = html.escape(order_date)

    # Plain-text fallback for email clients that do not support HTML.
    text_body = f"""
NYAMA KU KWANI
REAL FOOD. REAL FLAVOUR.

YOUR ORDER HAS BEEN RECEIVED!

Hello {order.customer_name},

Thank you for ordering with NYAMA KU KWANI.
We have successfully received your order.

ORDER NUMBER: {order.order_number}
ORDER DATE: {order_date}

ORDER DETAILS
{chr(10).join(text_items)}

Subtotal: {subtotal}
Delivery fee: {delivery_fee}
TOTAL: {total}

Order type: {order_type}
Order status: {order_status}
Payment method: {payment_method}
Payment status: {payment_status}

Address / collection details:
{delivery_address}

Thank you for choosing NYAMA KU KWANI!

REAL FOOD. REAL FLAVOUR.
"""

    # Professional HTML email.
    html_body = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation - NYAMA KU KWANI</title>
</head>

<body style="margin:0;padding:0;background:#f2f2f2;
             font-family:Arial,Helvetica,sans-serif;color:#222222;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0"
       style="background:#f2f2f2;padding:30px 12px;">
<tr>
<td align="center">

<table role="presentation" width="600" cellspacing="0" cellpadding="0"
       style="width:100%;max-width:600px;background:#ffffff;
              border-radius:12px;overflow:hidden;">

    <!-- Brand header -->
    <tr>
        <td style="background:#111111;padding:30px 28px;text-align:center;
                   border-bottom:5px solid #E32932;">

            <div style="font-size:25px;font-weight:900;
                        letter-spacing:1px;color:#ffffff;">
                NYAMA KU KWANI
            </div>

            <div style="font-size:11px;font-weight:bold;
                        letter-spacing:2px;color:#E32932;
                        margin-top:8px;">
                REAL FOOD. REAL FLAVOUR.
            </div>

        </td>
    </tr>

    <!-- Confirmation message -->
    <tr>
        <td style="padding:35px 30px 20px;text-align:center;">

            <div style="width:58px;height:58px;line-height:58px;
                        margin:0 auto 18px;background:#fff0f0;
                        border-radius:50%;color:#E32932;
                        font-size:30px;font-weight:bold;">
                &#10003;
            </div>

            <h1 style="margin:0;color:#171717;font-size:25px;
                       line-height:32px;">
                Your order is confirmed!
            </h1>

            <p style="margin:12px 0 0;color:#777777;
                      font-size:14px;line-height:23px;">
                Hello {customer_name}, thank you for choosing
                NYAMA KU KWANI. We have successfully received your order.
            </p>

        </td>
    </tr>

    <!-- Order number -->
    <tr>
        <td style="padding:8px 30px 22px;">

            <table role="presentation" width="100%" cellspacing="0"
                   cellpadding="0"
                   style="background:#fff5f5;border:1px solid #f5d5d5;
                          border-radius:8px;">
                <tr>
                    <td style="padding:18px;text-align:center;">

                        <div style="font-size:10px;font-weight:bold;
                                    letter-spacing:1.5px;color:#888888;">
                            YOUR ORDER NUMBER
                        </div>

                        <div style="font-size:24px;font-weight:900;
                                    color:#E32932;margin-top:7px;">
                            {order_number}
                        </div>

                        <div style="font-size:11px;color:#888888;
                                    margin-top:7px;">
                            {safe_order_date}
                        </div>

                    </td>
                </tr>
            </table>

        </td>
    </tr>

    <!-- Order information -->
    <tr>
        <td style="padding:0 30px 22px;">

            <h2 style="font-size:14px;color:#171717;
                       margin:0 0 13px;padding-bottom:10px;
                       border-bottom:1px solid #eeeeee;">
                ORDER INFORMATION
            </h2>

            <table role="presentation" width="100%" cellspacing="0"
                   cellpadding="0" style="font-size:13px;">

                <tr>
                    <td style="padding:7px 0;color:#888888;">
                        Order type
                    </td>
                    <td style="padding:7px 0;text-align:right;
                               font-weight:bold;color:#222222;">
                        {safe_order_type}
                    </td>
                </tr>

                <tr>
                    <td style="padding:7px 0;color:#888888;">
                        Order status
                    </td>
                    <td style="padding:7px 0;text-align:right;
                               font-weight:bold;color:#222222;">
                        {safe_order_status}
                    </td>
                </tr>

                <tr>
                    <td style="padding:7px 0;color:#888888;">
                        Payment method
                    </td>
                    <td style="padding:7px 0;text-align:right;
                               font-weight:bold;color:#222222;">
                        {safe_payment_method}
                    </td>
                </tr>

                <tr>
                    <td style="padding:7px 0;color:#888888;">
                        Payment status
                    </td>
                    <td style="padding:7px 0;text-align:right;
                               font-weight:bold;color:#E32932;">
                        {safe_payment_status}
                    </td>
                </tr>

                <tr>
                    <td style="padding:7px 0;color:#888888;">
                        {safe_order_type} details
                    </td>
                    <td style="padding:7px 0;text-align:right;
                               font-weight:bold;color:#222222;">
                        {safe_address}
                    </td>
                </tr>

            </table>

        </td>
    </tr>

    <!-- Items -->
    <tr>
        <td style="padding:0 30px 22px;">

            <h2 style="font-size:14px;color:#171717;
                       margin:0 0 13px;padding-bottom:10px;
                       border-bottom:1px solid #eeeeee;">
                YOUR ORDER
            </h2>

            <table role="presentation" width="100%" cellspacing="0"
                   cellpadding="0" style="border-collapse:collapse;">

                <thead>
                    <tr style="background:#171717;color:#ffffff;">
                        <th align="left" style="padding:12px;
                            font-size:10px;letter-spacing:1px;">
                            ITEM
                        </th>
                        <th align="right" style="padding:12px;
                            font-size:10px;letter-spacing:1px;">
                            TOTAL
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {items_html}
                </tbody>

            </table>

        </td>
    </tr>

    <!-- Totals -->
    <tr>
        <td style="padding:0 30px 28px;">

            <table role="presentation" width="100%" cellspacing="0"
                   cellpadding="0"
                   style="background:#f7f7f7;border-radius:8px;">

                <tr>
                    <td style="padding:11px 15px;color:#777777;
                               font-size:13px;">
                        Subtotal
                    </td>
                    <td align="right" style="padding:11px 15px;
                                             font-size:13px;
                                             font-weight:bold;">
                        {subtotal}
                    </td>
                </tr>

                <tr>
                    <td style="padding:5px 15px 13px;color:#777777;
                               font-size:13px;">
                        Delivery fee
                    </td>
                    <td align="right" style="padding:5px 15px 13px;
                                             font-size:13px;
                                             font-weight:bold;">
                        {delivery_fee}
                    </td>
                </tr>

                <tr>
                    <td colspan="2" style="padding:0 15px;">
                        <div style="height:1px;background:#dddddd;"></div>
                    </td>
                </tr>

                <tr>
                    <td style="padding:16px 15px;font-size:15px;
                               font-weight:bold;color:#171717;">
                        TOTAL
                    </td>
                    <td align="right" style="padding:16px 15px;
                                             font-size:21px;
                                             font-weight:900;
                                             color:#E32932;">
                        {total}
                    </td>
                </tr>

            </table>

        </td>
    </tr>

    <!-- Closing -->
    <tr>
        <td style="background:#111111;padding:26px 25px;
                   text-align:center;">

            <div style="font-size:15px;font-weight:bold;color:#ffffff;">
                THANK YOU FOR YOUR ORDER!
            </div>

            <p style="font-size:12px;color:#bbbbbb;
                      line-height:20px;margin:10px 0;">
                We appreciate your support and look forward to serving you.
            </p>

            <div style="font-size:11px;font-weight:bold;
                        letter-spacing:1.5px;color:#E32932;
                        margin-top:12px;">
                REAL FOOD. REAL FLAVOUR.
            </div>

        </td>
    </tr>

</table>

<p style="font-size:10px;color:#999999;text-align:center;
          line-height:18px;margin:18px 0;">
    This is an automated order confirmation from NYAMA KU KWANI.
    Please keep your order number for reference.
</p>

</td>
</tr>
</table>

</body>
</html>
"""

    message = EmailMessage()
    message["Subject"] = (
        f"Order received: {order.order_number} | NYAMA KU KWANI"
    )
    message["From"] = formataddr((from_name, smtp_username))
    message["To"] = recipient

    if reply_to:
        message["Reply-To"] = reply_to

    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")

    # Attach the generated PDF receipt when available.
    if receipt_pdf:
        message.add_attachment(
            receipt_pdf,
            maintype="application",
            subtype="pdf",
            filename=f"NYAMA-KU-KWANI-{order.order_number}-Receipt.pdf",
        )

    try:
        context = ssl.create_default_context()

        with smtplib.SMTP(
            smtp_host,
            smtp_port,
            timeout=20,
        ) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()

            server.login(smtp_username, smtp_password)
            server.send_message(message)

        logger.info(
            "Order confirmation email sent to %s for order %s",
            recipient,
            order.order_number,
        )

        return True

    except Exception:
        logger.exception(
            "Failed to send order confirmation email for %s",
            order.order_number,
        )
        return False
