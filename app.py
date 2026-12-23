"""Flask backend for LinguaNER (Step 3).

Exposes:
- GET  /health       -> Readiness / supported-languages check
- POST /api/analyze  -> {"text": str, "language": "en"|"bn"|"ta"|"hi"|"mr"}
                        returns {"language": str, "entities": [...]}
"""

from __future__ import annotations

import os
from flask import Flask, jsonify, request
from flask_cors import CORS

from NER.ner_engine import MultilingualNEREngine, SUPPORTED_LANGUAGES


def create_app() -> Flask:
    app = Flask(__name__)

    # Restrict JSON serialization to preserve non-ASCII scripts cleanly
    app.config["JSON_AS_ASCII"] = False
    # Cap request payload size (e.g., 1 MB) to avoid accidental huge uploads
    app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024

    allowed_origins = [
            o.strip().rstrip("/")
            for o in os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173",
            ).split(",")
            if o.strip()
        ]

    CORS(
        app,
        resources={
            r"/api/*": {"origins": allowed_origins},
            r"/health": {"origins": "*"},
            r"/": {"origins": "*"},
        },
    )

    engine = MultilingualNEREngine(
        spacy_model=os.getenv("SPACY_EN_MODEL", "en_core_web_sm"),
        indic_model=os.getenv("INDIC_NER_MODEL", "Davlan/xlm-roberta-base-ner-hrl"),
        device=int(os.getenv("NER_DEVICE", "-1")),
    )

    @app.get("/")
    def index():
        return jsonify({"service": "LinguaNER API", "status": "ok"}), 200

    @app.get("/health")
    def health():
        return jsonify(
            {
                "status": "ok",
                "supported_languages": list(SUPPORTED_LANGUAGES),
                "indic_model": engine.indic_model_name,
                "spacy_model": engine.spacy_model_name,
            }
        ), 200

    @app.post("/api/analyze")
    def analyze():
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"error": "Request body must be valid JSON."}), 400

        text = payload.get("text")
        language = payload.get("language")

        if not isinstance(text, str) or not text.strip():
            return jsonify({"error": "Field 'text' must be a non-empty string."}), 400

        if language not in SUPPORTED_LANGUAGES:
            return jsonify(
                {
                    "error": f"Unsupported language '{language}'. "
                    f"Expected one of {list(SUPPORTED_LANGUAGES)}."
                }
            ), 400

        try:
            predictions = engine.predict(text=text, language=language)
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400
        except Exception as exc:
            app.logger.exception("NER inference failed")
            return jsonify({"error": f"Inference error: {exc}"}), 500

        return jsonify(
            {
                "language": language,
                "entities": [item.to_dict() for item in predictions],
            }
        ), 200

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)
