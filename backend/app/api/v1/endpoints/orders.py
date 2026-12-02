
import secrets
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models.order import (
    Order,
    OrderItem,
    OrderType,
    OrderStatus,
    PaymentStatus,
)

from io import BytesIO
from pathlib import Path

from decimal import Decimal
from xml.sax.saxutils import escape

from fastapi import HTTPException, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session, joinedload

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_RIGHT, TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    Image,
    HRFlowable,
)
from app.models.product import Product
from app.models.category import Category
from app.schemas.order import OrderCreate, OrderResponse
from app.api.deps import get_current_user, get_admin_user
from app.models.user import User
import logging

from app.services.email import send_order_confirmation_email



router = APIRouter(prefix="/orders", tags=["Orders"])

logger = logging.getLogger(__name__)


def generate_order_number():
    return "NKK-" + secrets.token_hex(4).upper()



@router.post("/", response_model=OrderResponse)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    customer_name = current_user.full_name
    customer_email = current_user.email

    subtotal = Decimal("0.00")
    order_items = []

    # Fetch and validate every requested product.
    for requested_item in payload.items:
        product = (
            db.query(Product)
            .join(Category)
            .filter(
                Product.id == requested_item.product_id,
                Product.available.is_(True),
                Category.is_active.is_(True),
            )
            .first()
        )

        if not product:
            raise HTTPException(
                status_code=400,
                detail=f"Product {requested_item.product_id} is unavailable.",
            )

        # Always use the database price, never a frontend-supplied price.
        unit_price = Decimal(str(product.price))

        if unit_price <= Decimal("0.00"):
            raise HTTPException(
                status_code=400,
                detail=f"{product.name} does not have a valid selling price.",
            )

        line_total = unit_price * requested_item.quantity
        subtotal += line_total

        order_items.append({
            "product_id": product.id,
            "product_name": product.name,
            "quantity": requested_item.quantity,
            "unit_price": unit_price,
            "line_total": line_total,
        })

    # Delivery fee.
    delivery_fee = Decimal("0.00")

    if payload.order_type == OrderType.DELIVERY:
        if not payload.delivery_address or not payload.delivery_address.strip():
            raise HTTPException(
                status_code=400,
                detail="Delivery address is required.",
            )

        # Configure your actual delivery fee here when ready.
        delivery_fee = Decimal("0.00")

    total = subtotal + delivery_fee

    order = Order(
        user_id=current_user.id,
        order_number=generate_order_number(),
        customer_name=customer_name,
        customer_email=str(customer_email),
        customer_phone=payload.customer_phone,
        order_type=payload.order_type,
        delivery_address=payload.delivery_address,
        instructions=payload.instructions,
        payment_method=payload.payment_method,
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        total=total,
        status=OrderStatus.PENDING,
        payment_status=PaymentStatus.PENDING,
    )

    try:
        db.add(order)
        db.flush()

        for item in order_items:
            db.add(
                OrderItem(
                    order_id=order.id,
                    **item,
                )
            )

        db.commit()
        db.refresh(order)

    except Exception:
        db.rollback()
        raise

    # Generate the PDF receipt after the order has been saved.
    receipt_pdf = None

    try:
        receipt_pdf = make_order_receipt(order)
    except Exception:
        logger.exception(
            "Could not generate PDF receipt for order %s",
            order.order_number,
        )

    # Send confirmation email. Email failure must not cancel the order.
    send_order_confirmation_email(
        order=order,
        receipt_pdf=receipt_pdf,
    )

    return order




@router.get("/my", response_model=list[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    return orders


def receipt_value(value):
    """Convert enums and optional values into printable text."""
    if value is None:
        return "Not provided"
    return str(getattr(value, "value", value)).replace("_", " ").title()


def receipt_money(value):
    """Format monetary values in South African Rand."""
    amount = Decimal(str(value or 0))
    return f"R {amount:,.2f}"



def make_order_receipt(order):
    """Generate a compact, professionally branded A4 order receipt."""

    buffer = BytesIO()

    page_width, page_height = A4

    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=9 * mm,
        leftMargin=9 * mm,
        topMargin=8 * mm,
        bottomMargin=17 * mm,
        title=f"NYAMA KU KWANI - {order.order_number}",
        author="NYAMA KU KWANI",
    )

    # Brand colours
    black = colors.HexColor("#111111")
    dark = colors.HexColor("#202020")
    red = colors.HexColor("#E32932")
    light = colors.HexColor("#F5F5F5")
    muted = colors.HexColor("#777777")
    border = colors.HexColor("#E3E3E3")
    white = colors.white

    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(
        name="Brand",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=19,
        leading=21,
        textColor=black,
    ))

    styles.add(ParagraphStyle(
        name="Tagline",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=7.5,
        leading=10,
        textColor=red,
        tracking=0.5,
    ))

    styles.add(ParagraphStyle(
        name="ReceiptTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=19,
        leading=22,
        textColor=black,
    ))

    styles.add(ParagraphStyle(
        name="SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10,
        textColor=red,
        spaceBefore=2,
        spaceAfter=4,
    ))

    styles.add(ParagraphStyle(
        name="BodySmall",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=10,
        textColor=dark,
    ))

    styles.add(ParagraphStyle(
        name="LabelSmall",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=6.5,
        leading=8,
        textColor=muted,
    ))

    styles.add(ParagraphStyle(
        name="ValueSmall",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=10,
        textColor=dark,
    ))

    styles.add(ParagraphStyle(
        name="TableHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=7,
        leading=9,
        textColor=white,
    ))

    styles.add(ParagraphStyle(
        name="TableCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=9,
        textColor=dark,
    ))

    styles.add(ParagraphStyle(
        name="TotalLabel",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10,
        textColor=dark,
    ))

    styles.add(ParagraphStyle(
        name="GrandTotal",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=15,
        textColor=red,
    ))

    styles.add(ParagraphStyle(
        name="FooterText",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7,
        leading=9,
        textColor=muted,
        alignment=TA_CENTER,
    ))

    # Safely escape database/user content.
    def P(value, style="BodySmall"):
        value = escape(str(value or "")).replace("\n", "<br/>")
        return Paragraph(value, styles[style])

    # Only use this helper with hardcoded markup and escaped dynamic values.
    def R(markup, style="BodySmall"):
        return Paragraph(markup, styles[style])

    def money(value):
        amount = Decimal(str(value or 0))
        return f"R {amount:,.2f}"

    def section(title):
        return P(title.upper(), "SectionHeading")

    story = []

    # --------------------------------------------------
    # HEADER
    # --------------------------------------------------

    logo_path = (
        Path(__file__).resolve().parents[4]
        / "assets"
        / "nyama-ku-kwani-logo.png"
    )

    brand_content = [
        P("NYAMA KU KWANI", "Brand"),
        P("REAL FOOD. REAL FLAVOUR.", "Tagline"),
    ]

    if logo_path.exists():
        logo = Image(
            str(logo_path),
            width=21 * mm,
            height=21 * mm,
        )
        logo.hAlign = "LEFT"

        header = Table(
            [[logo, brand_content]],
            colWidths=[27 * mm, 165 * mm],
        )
    else:
        header = Table([[brand_content]])

    header.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))

    story.append(header)

    story.append(HRFlowable(
        width="100%",
        thickness=2,
        color=red,
        spaceBefore=2,
        spaceAfter=8,
    ))

    # --------------------------------------------------
    # RECEIPT TITLE
    # --------------------------------------------------

    order_number = escape(str(order.order_number))

    receipt_header = Table(
        [[
            P("ORDER RECEIPT", "ReceiptTitle"),
            R(
                f'<font color="#777777" size="6">'
                f'<b>ORDER NUMBER</b></font><br/>'
                f'<font color="#E32932" size="10">'
                f'<b>{order_number}</b></font>',
                "BodySmall",
            ),
        ]],
        colWidths=[120 * mm, 72 * mm],
    )

    receipt_header.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))

    story.append(receipt_header)

    # --------------------------------------------------
    # ORDER INFORMATION
    # --------------------------------------------------

    created_at = order.created_at

    order_date = (
        created_at.strftime("%d %B %Y, %H:%M")
        if created_at
        else "Not available"
    )

    story.append(section("Order information"))

    info_data = [
        [
            P("ORDER DATE", "LabelSmall"),
            P(order_date, "ValueSmall"),
            P("ORDER STATUS", "LabelSmall"),
            P(receipt_value(order.status), "ValueSmall"),
        ],
        [
            P("ORDER TYPE", "LabelSmall"),
            P(receipt_value(order.order_type), "ValueSmall"),
            P("PAYMENT METHOD", "LabelSmall"),
            P(receipt_value(order.payment_method), "ValueSmall"),
        ],
        [
            P("PAYMENT STATUS", "LabelSmall"),
            P(receipt_value(order.payment_status), "ValueSmall"),
            P("REFERENCE", "LabelSmall"),
            P(order.order_number, "ValueSmall"),
        ],
    ]

    info_table = Table(
        info_data,
        colWidths=[27 * mm, 69 * mm, 27 * mm, 69 * mm],
    )

    info_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), light),
        ("BOX", (0, 0), (-1, -1), 0.5, border),
        ("INNERGRID", (0, 0), (-1, -1), 0.3, border),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))

    story.append(info_table)
    story.append(Spacer(1, 3 * mm))

    # --------------------------------------------------
    # CUSTOMER INFORMATION
    # --------------------------------------------------

    story.append(section("Customer details"))

    customer_name = escape(str(order.customer_name or "Not provided"))
    customer_email = escape(str(order.customer_email or "Not provided"))
    customer_phone = escape(str(order.customer_phone or "Not provided"))

    if order.delivery_address:
        address = escape(str(order.delivery_address))
    elif receipt_value(order.order_type) == "Collection":
        address = "Collection order"
    else:
        address = "Not provided"

    customer_data = [[
        R(
            f'<b>Customer name</b><br/>{customer_name}'
            f'<br/><br/><b>Email address</b><br/>{customer_email}'
        ),
        R(
            f'<b>Phone number</b><br/>{customer_phone}'
            f'<br/><br/><b>Delivery address</b><br/>{address}'
        ),
    ]]

    customer_table = Table(
        customer_data,
        colWidths=[96 * mm, 96 * mm],
    )

    customer_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), light),
        ("BOX", (0, 0), (-1, -1), 0.5, border),
        ("INNERGRID", (0, 0), (-1, -1), 0.3, border),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))

    story.append(customer_table)
    story.append(Spacer(1, 3 * mm))

    # --------------------------------------------------
    # ORDER ITEMS
    # --------------------------------------------------

    story.append(section("Order summary"))

    item_rows = [[
        P("ITEM", "TableHeader"),
        P("QTY", "TableHeader"),
        P("UNIT PRICE", "TableHeader"),
        P("TOTAL", "TableHeader"),
    ]]

    for item in order.items:
        item_rows.append([
            P(item.product_name, "TableCell"),
            P(str(item.quantity), "TableCell"),
            P(money(item.unit_price), "TableCell"),
            P(money(item.line_total), "TableCell"),
        ])

    item_table = Table(
        item_rows,
        colWidths=[92 * mm, 18 * mm, 40 * mm, 42 * mm],
        repeatRows=1,
    )

    item_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), black),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, light]),
        ("BOX", (0, 0), (-1, -1), 0.5, border),
        ("INNERGRID", (0, 0), (-1, -1), 0.3, border),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))

    story.append(item_table)
    story.append(Spacer(1, 3 * mm))

    # --------------------------------------------------
    # TOTALS
    # --------------------------------------------------

    totals_data = [
        [
            P("Subtotal", "TotalLabel"),
            P(money(order.subtotal), "BodySmall"),
        ],
        [
            P("Delivery fee", "TotalLabel"),
            P(money(order.delivery_fee), "BodySmall"),
        ],
        [
            P("TOTAL", "TotalLabel"),
            P(money(order.total), "GrandTotal"),
        ],
    ]

    totals_table = Table(
        totals_data,
        colWidths=[37 * mm, 37 * mm],
        hAlign="RIGHT",
    )

    totals_table.setStyle(TableStyle([
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("LINEABOVE", (0, 2), (-1, 2), 1.2, red),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))

    story.append(totals_table)

    # --------------------------------------------------
    # SPECIAL INSTRUCTIONS
    # --------------------------------------------------

    if order.instructions and order.instructions.strip():
        story.append(Spacer(1, 2 * mm))
        story.append(section("Special instructions"))

        instructions_table = Table(
            [[P(order.instructions, "BodySmall")]],
            colWidths=[192 * mm],
        )

        instructions_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), light),
            ("BOX", (0, 0), (-1, -1), 0.5, border),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))

        story.append(instructions_table)

    # --------------------------------------------------
    # CLOSING MESSAGE
    # --------------------------------------------------

    story.append(Spacer(1, 4 * mm))

    story.append(HRFlowable(
        width="100%",
        thickness=0.7,
        color=border,
        spaceBefore=2,
        spaceAfter=5,
    ))

    story.append(R(
        '<font color="#E32932"><b>THANK YOU FOR CHOOSING '
        'NYAMA KU KWANI!</b></font>',
        "BodySmall",
    ))

    story.append(Spacer(1, 2 * mm))

    story.append(P(
        "We appreciate your support. We look forward to serving you.",
        "FooterText",
    ))

    # --------------------------------------------------
    # FIXED FOOTER
    # --------------------------------------------------

    def draw_footer(canvas, document):
        canvas.saveState()

        canvas.setStrokeColor(red)
        canvas.setLineWidth(1.2)

        canvas.line(
            9 * mm,
            13 * mm,
            page_width - 9 * mm,
            13 * mm,
        )

        canvas.setFont("Helvetica-Bold", 7)
        canvas.setFillColor(black)

        canvas.drawString(
            9 * mm,
            8 * mm,
            "NYAMA KU KWANI",
        )

        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(red)

        canvas.drawCentredString(
            page_width / 2,
            8 * mm,
            "REAL FOOD. REAL FLAVOUR.",
        )

        canvas.setFillColor(muted)

        canvas.drawRightString(
            page_width - 9 * mm,
            8 * mm,
            f"Page {document.page}",
        )

        canvas.restoreState()

    doc.build(
        story,
        onFirstPage=draw_footer,
        onLaterPages=draw_footer,
    )

    buffer.seek(0)
    return buffer.getvalue()



@router.get("/{order_number}/receipt")
def download_order_receipt(
    order_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Download a PDF receipt for an order owned by the logged-in customer."""

    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.order_number == order_number)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found",
        )

    # Verify that the authenticated customer owns this order.
    if order.user_id is not None:
        if order.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Order not found")
    elif (
        (order.customer_email or "").strip().lower()
        != (current_user.email or "").strip().lower()
    ):
        raise HTTPException(status_code=404, detail="Order not found")

    pdf_content = make_order_receipt(order)

    filename = f"NYAMA-KU-KWANI-{order.order_number}-Receipt.pdf"

    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "private, no-store",
        },
    )



@router.get("/track/{order_number}")
def track_order(
    order_number: str,
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(
        Order.order_number == order_number
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    return {
        "order_number": order.order_number,
        "status": order.status.value,
        "payment_status": order.payment_status.value,
        "order_type": order.order_type.value,
        "created_at": order.created_at,
    }


@router.get("/", response_model=list[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    return db.query(Order).options(
        joinedload(Order.items)
    ).order_by(Order.created_at.desc()).all()


@router.patch("/{order_id}/status")
def update_order_status(
    order_id: int,
    status: OrderStatus,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    order.status = status

    db.commit()

    return {
        "message": "Order status updated",
        "order_number": order.order_number,
        "status": order.status.value,
    }


@router.patch("/{order_id}/payment")
def update_payment_status(
    order_id: int,
    payment_status: PaymentStatus,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    order.payment_status = payment_status

    db.commit()

    return {
        "message": "Payment status updated",
        "order_number": order.order_number,
        "payment_status": order.payment_status.value,
    }
