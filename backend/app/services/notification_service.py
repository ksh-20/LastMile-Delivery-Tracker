import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional, Tuple
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.models import (
    Order, OrderStatus, NotificationLog, NotificationChannel, NotificationStatus, User
)

logger = logging.getLogger("notifications")

def generate_email_template(order: Order, status: OrderStatus, reschedule_url: Optional[str] = None) -> Tuple[str, str, str]:
    status_titles = {
        OrderStatus.CREATED: ("Order Confirmed & Created", "Your delivery order has been successfully booked."),
        OrderStatus.ASSIGNED: ("Delivery Agent Assigned", "A delivery agent has been assigned to your shipment."),
        OrderStatus.PICKED_UP: ("Package Picked Up", "Your package has been picked up from the origin."),
        OrderStatus.IN_TRANSIT: ("Shipment In Transit", "Your package is currently on the move to the destination hub."),
        OrderStatus.OUT_FOR_DELIVERY: ("Out for Delivery Today!", "Your package is out for delivery with our delivery partner."),
        OrderStatus.DELIVERED: ("Package Delivered Successfully!", "Your package has been safely delivered to your address."),
        OrderStatus.FAILED: ("Delivery Attempt Unsuccessful", "We were unable to deliver your package today."),
        OrderStatus.RESCHEDULED: ("Delivery Rescheduled", "Your delivery attempt has been rescheduled as requested."),
        OrderStatus.CANCELLED: ("Order Cancelled", "Your order has been cancelled.")
    }

    title, headline = status_titles.get(status, (f"Order Status Update: {status.value}", "Status update on your order."))
    tracking_link = f"{settings.FRONTEND_URL}/track/{order.tracking_number}"
    reschedule_link = reschedule_url or f"{settings.FRONTEND_URL}/reschedule/{order.tracking_number}"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {{ font-family: 'Segoe UI', Helvetica, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; }}
        .card {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }}
        .header {{ background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: #ffffff; padding: 30px 25px; text-align: center; }}
        .header h1 {{ margin: 0 0 8px; font-size: 24px; font-weight: 700; }}
        .header p {{ margin: 0; color: #94a3b8; font-size: 14px; }}
        .badge {{ display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-top: 12px; }}
        .badge-success {{ background: #10b981; color: white; }}
        .badge-warning {{ background: #f59e0b; color: white; }}
        .badge-info {{ background: #3b82f6; color: white; }}
        .badge-danger {{ background: #ef4444; color: white; }}
        .content {{ padding: 30px 25px; color: #334155; }}
        .info-grid {{ background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; }}
        .info-row {{ display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }}
        .info-row:last-child {{ margin-bottom: 0; }}
        .info-label {{ color: #64748b; font-weight: 500; }}
        .info-val {{ font-weight: 600; color: #0f172a; }}
        .btn {{ display: inline-block; padding: 12px 28px; background: #2563eb; color: #ffffff !important; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 15px; font-size: 14px; }}
        .btn-warning {{ background: #d97706; }}
        .footer {{ background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }}
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>{title}</h1>
          <p>{headline}</p>
          <div class="badge {'badge-danger' if status == OrderStatus.FAILED else 'badge-success' if status == OrderStatus.DELIVERED else 'badge-info'}">
            Status: {status.value}
          </div>
        </div>
        <div class="content">
          <p>Hello <strong>{order.pickup_name if status == OrderStatus.CREATED else order.drop_name}</strong>,</p>
          <p>Here is the latest update regarding your shipment <strong>#{order.tracking_number}</strong>.</p>
          
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">Tracking Number (AWB):</span>
              <span class="info-val">{order.tracking_number}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Order Type:</span>
              <span class="info-val">{order.order_type.value}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Payment Mode:</span>
              <span class="info-val">{order.payment_type.value} (₹{order.total_amount:.2f})</span>
            </div>
            <div class="info-row">
              <span class="info-label">Destination Address:</span>
              <span class="info-val">{order.drop_address}, {order.drop_pincode}</span>
            </div>
            {"<div class='info-row'><span class='info-label' style='color:#ef4444;'>Reason for Failure:</span><span class='info-val' style='color:#ef4444;'>" + (order.failure_reason or 'Customer unavailable') + "</span></div>" if status == OrderStatus.FAILED else ""}
          </div>

          <div style="text-align: center;">
            <a href="{tracking_link}" class="btn">Track Shipment Live</a>
            {"<br><a href='" + reschedule_link + "' class='btn btn-warning' style='margin-top:10px;'>Reschedule Delivery Attempt</a>" if status == OrderStatus.FAILED else ""}
          </div>
        </div>
        <div class="footer">
          <p>This is an automated notification from Last-Mile Delivery Express. You are receiving this because you placed or are receiving a delivery.</p>
        </div>
      </div>
    </body>
    </html>
    """
    
    text_content = f"""
    {title}
    Tracking Number: {order.tracking_number}
    Status: {status.value}
    Amount: ₹{order.total_amount:.2f} ({order.payment_type.value})
    Destination: {order.drop_address}, {order.drop_pincode}

    Track your order: {tracking_link}
    """
    return title, html_content, text_content

class Tuple_Email:
    pass

def send_status_notification(db: Session, order: Order, new_status: OrderStatus):
    customer_email = order.customer.email if order.customer else None
    customer_phone = order.drop_phone or (order.customer.phone if order.customer else None)

    if not customer_email:
        logger.warning(f"No recipient email found for order #{order.id}")
        return

    title, html_body, text_body = generate_email_template(order, new_status)

    notification_status = NotificationStatus.SIMULATED
    error_msg = None

    if settings.ENABLE_EMAIL_NOTIFICATIONS and settings.SMTP_USER and settings.SMTP_PASSWORD:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = f"[{settings.SMTP_FROM_NAME}] {title} - #{order.tracking_number}"
            msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
            msg["To"] = customer_email

            part1 = MIMEText(text_body, "plain")
            part2 = MIMEText(html_body, "html")
            msg.attach(part1)
            msg.attach(part2)

            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.sendmail(settings.SMTP_USER, customer_email, msg.as_string())

            notification_status = NotificationStatus.SENT
        except Exception as e:
            logger.error(f"Failed to send email via SMTP: {str(e)}")
            error_msg = str(e)
            notification_status = NotificationStatus.FAILED
    else:
        logger.info(f"[SIMULATED EMAIL] To: {customer_email} | Subject: {title} | Status: {new_status.value}")

    email_log = NotificationLog(
        order_id=order.id,
        recipient_email=customer_email,
        recipient_phone=customer_phone,
        channel=NotificationChannel.EMAIL,
        title=title,
        message=text_body,
        status=notification_status,
        error_detail=error_msg
    )
    db.add(email_log)

    sms_text = f"LastMile: Order {order.tracking_number} is now {new_status.value}. Track at {settings.FRONTEND_URL}/track/{order.tracking_number}"
    sms_log = NotificationLog(
        order_id=order.id,
        recipient_email=customer_email,
        recipient_phone=customer_phone,
        channel=NotificationChannel.SMS,
        title=f"SMS: {new_status.value}",
        message=sms_text,
        status=NotificationStatus.SIMULATED
    )
    db.add(sms_log)
    db.commit()