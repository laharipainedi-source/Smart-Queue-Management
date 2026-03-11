import qrcode
import base64
from io import BytesIO
from datetime import date

def generate_token_number(service_id: int, institution_id: int, booking_date: date, sequence_num: int) -> str:
    """
    Format: SVC-INST-YYYYMMDD-XXXX
    Example: 001-001-20260311-0042
    """
    svc_str = f"{service_id:03d}"
    inst_str = f"{institution_id:03d}"
    date_str = booking_date.strftime("%Y%m%d")
    seq_str = f"{sequence_num:04d}"
    
    return f"SVC{svc_str}-INST{inst_str}-{date_str}-{seq_str}"

def generate_qr_code_base64(data: str) -> str:
    """
    Generate QR code and return as base64 encoded string
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    return f"data:image/png;base64,{img_str}"
