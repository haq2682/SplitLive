FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Tesseract engine + English language data; libglib2.0-0 is needed by OpenCV on slim images
RUN apt-get update \
    && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-eng libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Same UID as the api container so both can read and write the shared /media volume
RUN adduser --disabled-password --gecos "" --uid 1000 appuser \
    && mkdir -p /media && chown appuser:appuser /media
COPY --chown=appuser:appuser . .
USER appuser

CMD ["python", "worker.py"]
