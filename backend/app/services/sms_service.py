import logging

logger = logging.getLogger(__name__)

def send_booking_confirmation(mobile: str, token_info: dict):
    """
    Mock SMS sending function.
    In production, this would use Twilio or Fast2SMS.
    """
    token_str = token_info.get("token_number", "")
    inst_name = token_info.get("institution", "")
    date_str = token_info.get("date", "")
    time_str = token_info.get("time", "")
    wait_mins = token_info.get("wait", 0)
    
    msg = f"Your token {token_str} is confirmed at {inst_name} on {date_str} at {time_str}. Expected wait: {wait_mins} mins."
    
    logger.info(f"Mock SMS sent to {mobile}: {msg}")
    print(f"[SMS MOCK] To {mobile}: {msg}")
    
    return True

def schedule_reminders(booking_id: int, mobile: str, token_info: dict, appointment_datetime):
    """
    Mock scheduled reminders.
    In real app, use APScheduler or Celery to run tasks at T-60m, T-30m, T-15m.
    """
    logger.info(f"Successfully scheduled reminders for booking {booking_id}")
    return True
