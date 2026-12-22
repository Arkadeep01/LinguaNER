"""Multilingual Named Entity Recognition (NER) module.

Supported languages:
- en: English (spaCy en_core_web_sm)
- bn: Bengali (Hugging Face ai4bharat/IndicNER)
- ta: Tamil (Hugging Face ai4bharat/IndicNER)
- hi: Hindi (Hugging Face ai4bharat/IndicNER)
- mr: Marathi (Hugging Face ai4bharat/IndicNER)

Output format matches the frontend EntityPrediction contract:
    {
        "text": str,
        "label": "PERSON" | "LOCATION" | "ORGANIZATION" | "DATE" | "TIME" | "MISC",
        "start": int,       # UTF-16 code-unit offset for JS/TS slice() compatibility
        "end": int,         # UTF-16 code-unit offset for JS/TS slice() compatibility
        "confidence": float # 0.0 to 1.0
    }
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
import os
from typing import Any, Literal

LanguageCode = Literal["en", "bn", "ta", "hi", "mr"]
EntityLabel = Literal[
    "PERSON",
    "LOCATION",
    "ORGANIZATION",
    "DATE",
    "TIME",
    "MISC",
]

SUPPORTED_LANGUAGES: tuple[LanguageCode, ...] = ("en", "bn", "ta", "hi", "mr")
INDIC_NER_MODEL = os.getenv("INDIC_NER_MODEL", "Davlan/xlm-roberta-base-ner-hrl")
SPACY_EN_MODEL = os.getenv("SPACY_EN_MODEL", "en_core_web_sm")


@dataclass(frozen=True)
class EntityPrediction:
    """Normalized entity span returned to the Flask API and React frontend."""

    text: str
    label: EntityLabel
    start: int
    end: int
    confidence: float

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def normalize_label(raw_label: str) -> EntityLabel:
    """Map spaCy / BIO / IndicNER labels into the 6 frontend EntityLabel classes."""
    cleaned = raw_label.upper().strip()
    if cleaned.startswith(("B-", "I-")):
        cleaned = cleaned[2:]

    mapping: dict[str, EntityLabel] = {
        "PER": "PERSON",
        "PERSON": "PERSON",
        "LOC": "LOCATION",
        "LOCATION": "LOCATION",
        "GPE": "LOCATION",
        "FAC": "LOCATION",
        "ORG": "ORGANIZATION",
        "ORGANIZATION": "ORGANIZATION",
        "DATE": "DATE",
        "TIME": "TIME",
    }
    return mapping.get(cleaned, "MISC")


def _build_utf16_offset_table(text: str) -> list[int]:
    """Build a lookup table mapping Python str indices -> JS UTF-16 code units.

    Example: non-BMP characters (such as certain emojis or supplementary planes)
    occupy 1 index in Python `str` but 2 code units in JavaScript `String.prototype.slice`.
    """
    offsets = [0] * (len(text) + 1)
    utf16_pos = 0
    for idx, ch in enumerate(text):
        offsets[idx] = utf16_pos
        code_point = ord(ch)
        utf16_pos += 2 if code_point > 0xFFFF else 1
    offsets[len(text)] = utf16_pos
    return offsets


class MultilingualNEREngine:
    """Lazy-loading NER engine supporting English + 4 Indic languages."""

    def __init__(
        self,
        spacy_model: str = SPACY_EN_MODEL,
        indic_model: str = INDIC_NER_MODEL,
        device: int = -1,
    ) -> None:
        self.spacy_model_name = spacy_model
        self.indic_model_name = indic_model
        self.device = device
        self._spacy_nlp: Any | None = None
        self._indic_pipe: Any | None = None

    def _get_spacy_nlp(self) -> Any:
        if self._spacy_nlp is None:
            import spacy  # Lazy import so module import stays fast

            self._spacy_nlp = spacy.load(self.spacy_model_name)
        return self._spacy_nlp

    def _get_indic_pipeline(self) -> Any:
        if self._indic_pipe is None:
            from transformers import pipeline  # Lazy import

            self._indic_pipe = pipeline(
                task="token-classification",
                model=self.indic_model_name,
                aggregation_strategy="simple",
                device=self.device,
            )
        return self._indic_pipe

    def predict(self, text: str, language: LanguageCode) -> list[EntityPrediction]:
        """Extract normalized, non-overlapping entity spans for `text`."""
        if language not in SUPPORTED_LANGUAGES:
            raise ValueError(
                f"Unsupported language '{language}'. Expected one of {SUPPORTED_LANGUAGES}."
            )
        if not text.strip():
            return []

        utf16_offsets = _build_utf16_offset_table(text)

        if language == "en":
            raw_spans = self._predict_english(text)
        else:
            raw_spans = self._predict_indic(text)

        predictions: list[EntityPrediction] = []
        for span in raw_spans:
            start_py = int(span["start"])
            end_py = int(span["end"])
            if start_py < 0 or end_py <= start_py or end_py > len(text):
                continue

            span_text = text[start_py:end_py]
            if not span_text.strip():
                continue

            predictions.append(
                EntityPrediction(
                    text=span_text,
                    label=normalize_label(str(span["label"])),
                    start=utf16_offsets[start_py],
                    end=utf16_offsets[end_py],
                    confidence=round(float(span["score"]), 4),
                )
            )

        return self._deduplicate_overlapping(predictions)

    def _predict_english(self, text: str) -> list[dict[str, Any]]:
        nlp = self._get_spacy_nlp()
        doc = nlp(text)
        return [
            {
                "start": ent.start_char,
                "end": ent.end_char,
                "label": ent.label_,
                "score": 0.90,  # spaCy statistical NER does not expose per-span token probabilities
            }
            for ent in doc.ents
        ]

    def _predict_indic(self, text: str) -> list[dict[str, Any]]:
        pipe = self._get_indic_pipeline()
        raw_items = pipe(text)
        return [
            {
                "start": item["start"],
                "end": item["end"],
                "label": item["entity_group"],
                "score": item["score"],
            }
            for item in raw_items
        ]

    @staticmethod
    def _deduplicate_overlapping(
        entities: list[EntityPrediction],
    ) -> list[EntityPrediction]:
        """Keep higher-confidence, longer spans when two predictions overlap."""
        ordered = sorted(
            entities,
            key=lambda e: (e.start, -(e.end - e.start), -e.confidence),
        )
        kept: list[EntityPrediction] = []
        for entity in ordered:
            if kept and entity.start < kept[-1].end:
                prev = kept[-1]
                if entity.confidence > prev.confidence:
                    kept[-1] = entity
                continue
            kept.append(entity)
        return kept


if __name__ == "__main__":
    engine = MultilingualNEREngine()
    samples: list[tuple[LanguageCode, str]] = [
        ("en", "Sundar Pichai visited Bengaluru on December 23, 2026."),
        ("hi", "नरेंद्र मोदी नई दिल्ली में बैठक के लिए पहुंचे।"),
        ("mr", "पुणे शहरात आज मोठा कार्यक्रम आयोजित केला आहे."),
        ("bn", "মমতা বন্দ্যোপাধ্যায় কলকাতায় একটি অনুষ্ঠানে যোগ দেন।"),
        ("ta", "சென்னையில் நடைபெற்ற விழாவில் முதல்வர் கலந்து கொண்டார்."),
    ]
    for lang, sample in samples:
        try:
            preds = engine.predict(sample, lang)
            print(f"[{lang}] {[p.to_dict() for p in preds]}")
        except Exception as exc:
            print(f"[{lang}] skipped/error: {exc}")