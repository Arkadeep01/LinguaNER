FROM python:3.11-slim

WORKDIR /app
COPY NER/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt \
    && python -m spacy download en_core_web_sm \
    && python -c "from transformers import pipeline; pipeline('token-classification', model='Davlan/xlm-roberta-base-ner-hrl', aggregation_strategy='simple')"

COPY . .
ENV PORT=10000
CMD ["sh", "-c", "gunicorn -w 1 --threads 4 --timeout 120 -b 0.0.0.0:${PORT} app:app"]