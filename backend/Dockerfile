FROM python:3.11-slim

WORKDIR /app

# Install system dependencies (needed for some ML / numerical packages)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Generate the ML model during build if not exists
# RUN python -m app.ml.train_model

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
