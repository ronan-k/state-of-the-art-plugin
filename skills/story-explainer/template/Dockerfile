# Story explainer. Build context: this folder (the site).
# Only the site files and the server go into the image (see .gcloudignore).
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 EXPLAINER_SITE_DIR=/app/site
WORKDIR /app
COPY server/requirements.txt /app/server/requirements.txt
RUN pip install --no-cache-dir -r /app/server/requirements.txt
COPY server/__init__.py server/access.py server/app.py server/denied.py /app/server/
COPY index.html engine.js story.js i18n.js site.json /app/site/
COPY assets/ /app/site/assets/
RUN useradd --uid 10001 --no-create-home app
USER app
CMD ["python", "-m", "server.app"]
