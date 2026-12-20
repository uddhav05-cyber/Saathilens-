# syntax=docker/dockerfile:1.7

# Stage 1: Build isolated Python runtime dependencies
FROM python:3.11-slim AS builder

ENV PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build
COPY backend/requirements.txt ./requirements.txt
RUN python -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip \
    && /opt/venv/bin/pip install -r requirements.txt

# Stage 2: Minimal, non-root production image
FROM python:3.11-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    PORT=8080 \
    HOME=/home/saathi

WORKDIR /app

# Create unprivileged user and group
RUN groupadd --system --gid 10001 saathi \
    && useradd --system --uid 10001 --gid saathi --create-home --home-dir /home/saathi --shell /usr/sbin/nologin saathi

# Copy virtual environment and application assets (no secrets baked in)
COPY --from=builder /opt/venv /opt/venv
COPY --chown=saathi:saathi backend ./backend
COPY --chown=saathi:saathi frontend ./frontend

USER saathi

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import os, urllib.request; port=os.getenv('PORT','8080'); urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=3)" || exit 1

STOPSIGNAL SIGTERM

CMD ["sh", "-c", "exec uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8080} --timeout-graceful-shutdown 15 --no-server-header"]
