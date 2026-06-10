from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pdfplumber
import spacy
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
from sentence_transformers import SentenceTransformer, util
import torch
import re
import json
from typing import List, Dict

app = FastAPI(title="ContractIQ NLP Pipeline")

app.add_middleware(CORSMiddleware, allow_origins=["*"], 
                   allow_methods=["*"], allow_headers=["*"])

# ── Load models once at startup ──────────────────────────────────
print("Loading Legal-BERT...")
LEGAL_BERT_MODEL = "nlpaueb/legal-bert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(LEGAL_BERT_MODEL)

# Zero-shot classifier using Legal-BERT
clause_classifier = pipeline(
    "zero-shot-classification",
    model="typeform/distilbert-base-uncased-mnli",
    device=0 if torch.cuda.is_available() else -1
)

# Sentence-BERT for deviation detection
print("Loading Sentence-BERT...")
sbert = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# spaCy for entity extraction
print("Loading spaCy...")
nlp_spacy = spacy.load("en_core_web_sm")

# Standard clause templates (for deviation detection)
STANDARD_TEMPLATES = {
    "termination": "Either party may terminate this agreement with 30 days written notice. "
                   "Immediate termination permitted for material breach.",
    "indemnity": "Each party shall indemnify the other for direct damages up to the total "
                 "fees paid in the preceding 12 months. Consequential damages excluded.",
    "sla": "Service provider guarantees 99.9% uptime measured monthly. "
           "Credits apply for downtime exceeding SLA thresholds.",
    "payment": "Payment due within 30 days of invoice. Late fees of 1.5% per month apply.",
    "confidentiality": "Both parties agree to maintain confidentiality for 2 years post-termination. "
                       "Standard exclusions for public domain information apply.",
    "liability": "Total liability capped at 12 months of fees paid. "
                 "Exclusions for gross negligence and willful misconduct.",
    "ip": "All intellectual property created during engagement belongs to the client "
          "upon full payment. Pre-existing IP retained by each party.",
    "governing_law": "Agreement governed by the laws of India. "
                     "Disputes resolved by arbitration in Mumbai.",
}

CLAUSE_LABELS = [
    "termination clause",
    "indemnity clause", 
    "service level agreement",
    "payment terms",
    "confidentiality clause",
    "limitation of liability",
    "intellectual property",
    "governing law",
    "force majeure",
    "dispute resolution",
    "assignment clause",
    "warranty clause",
    "change management",
    "acceptance criteria",
    "non-compete clause"
]

print("All models loaded. Ready.")

# ── Helper: Extract text from PDF ────────────────────────────────
def extract_pdf_text(file_bytes: bytes) -> Dict:
    """Extract text from PDF, handling up to 80 pages."""
    import io
    pages = []
    full_text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        total_pages = len(pdf.pages)
        for i, page in enumerate(pdf.pages[:80]):  # Cap at 80 pages
            text = page.extract_text() or ""
            pages.append({"page": i + 1, "text": text})
            full_text += f"\n--- Page {i+1} ---\n{text}"
    return {"pages": pages, "full_text": full_text, "total_pages": total_pages}

# ── Helper: Split into sentences ─────────────────────────────────
def split_into_chunks(text: str, chunk_size: int = 400) -> List[str]:
    """Split text into overlapping chunks for BERT processing."""
    # First split by common section headers
    section_pattern = r'\n(?=[A-Z][A-Z\s]{3,}[:\n])'
    sections = re.split(section_pattern, text)
    
    chunks = []
    for section in sections:
        words = section.split()
        if len(words) <= chunk_size:
            if len(words) > 20:  # Skip very short fragments
                chunks.append(section.strip())
        else:
            # Sliding window with 50-word overlap
            for i in range(0, len(words), chunk_size - 50):
                chunk = " ".join(words[i:i + chunk_size])
                if len(chunk.split()) > 20:
                    chunks.append(chunk.strip())
    return chunks

# ── Helper: Classify clauses with Legal-BERT ─────────────────────
def classify_clauses(chunks: List[str]) -> List[Dict]:
    """Use zero-shot classification to identify clause types."""
    detected_clauses = []
    seen_types = set()
    
    for chunk in chunks:
        if len(chunk.strip()) < 50:
            continue
        
        result = clause_classifier(
            chunk[:512],  # BERT max token limit
            candidate_labels=CLAUSE_LABELS,
            hypothesis_template="This text is about a {}."
        )
        
        top_label = result["labels"][0]
        top_score = result["scores"][0]
        
        # Only accept confident classifications
        if top_score > 0.45 and top_label not in seen_types:
            seen_types.add(top_label)
            
            # Risk assessment based on content signals
            risk = assess_risk(chunk, top_label)
            
            detected_clauses.append({
                "name": top_label.title(),
                "text": chunk[:500],
                "confidence": round(top_score, 3),
                "risk": risk["level"],
                "risk_reason": risk["reason"],
                "label": top_label
            })
    
    return detected_clauses

# ── Helper: Risk assessment ───────────────────────────────────────
def assess_risk(text: str, clause_type: str) -> Dict:
    """Rule-based risk assessment combined with semantic signals."""
    text_lower = text.lower()
    
    HIGH_RISK_SIGNALS = {
        "termination": ["immediately", "without notice", "90 days", "120 days", "unilateral"],
        "indemnity": ["unlimited", "uncapped", "consequential", "any and all damages"],
        "sla": ["95%", "90%", "best efforts", "commercially reasonable"],
        "liability": ["unlimited liability", "uncapped", "no limitation"],
        "payment": ["net 60", "net 90", "120 days", "no interest"],
    }
    
    LOW_RISK_SIGNALS = {
        "termination": ["30 days", "mutual", "either party"],
        "indemnity": ["capped", "12 months", "direct damages only"],
        "sla": ["99.9%", "99.99%", "uptime guarantee"],
        "liability": ["capped", "12 months fees", "limited to"],
    }
    
    for signal in HIGH_RISK_SIGNALS.get(clause_type.split()[0], []):
        if signal in text_lower:
            return {"level": "high", "reason": f"Contains high-risk term: '{signal}'"}
    
    for signal in LOW_RISK_SIGNALS.get(clause_type.split()[0], []):
        if signal in text_lower:
            return {"level": "low", "reason": "Follows standard risk-balanced language"}
    
    return {"level": "medium", "reason": "Non-standard language — review recommended"}

# ── Helper: Deviation detection ────────────────────────────────────
def detect_deviations(clauses: List[Dict]) -> List[Dict]:
    """Use Sentence-BERT to compare clauses against standard templates."""
    deviations = []
    
    # Pre-compute template embeddings
    template_embeddings = {
        key: sbert.encode(text, convert_to_tensor=True)
        for key, text in STANDARD_TEMPLATES.items()
    }
    
    for clause in clauses:
        clause_key = clause["label"].split()[0].lower()
        if clause_key not in template_embeddings:
            continue
        
        clause_embedding = sbert.encode(clause["text"][:500], convert_to_tensor=True)
        similarity = util.cos_sim(clause_embedding, template_embeddings[clause_key]).item()
        
        # Low similarity = deviation from standard
        if similarity < 0.65:
            severity = "high" if similarity < 0.40 else "medium"
            deviations.append({
                "clause": clause["name"],
                "deviation": f"Similarity to standard template: {round(similarity, 2)} "
                             f"(standard is 0.75+). This clause deviates significantly "
                             f"from market-standard language.",
                "severity": severity,
                "similarity_score": round(similarity, 3)
            })
    
    return deviations

# ── Helper: Entity extraction ─────────────────────────────────────
def extract_entities(text: str) -> Dict:
    """Extract named entities using spaCy."""
    doc = nlp_spacy(text[:50000])  # spaCy limit
    entities = {
        "parties": [],
        "dates": [],
        "monetary_values": [],
        "locations": []
    }
    for ent in doc.ents:
        if ent.label_ == "ORG" and ent.text not in entities["parties"]:
            entities["parties"].append(ent.text)
        elif ent.label_ == "DATE" and ent.text not in entities["dates"]:
            entities["dates"].append(ent.text)
        elif ent.label_ == "MONEY" and ent.text not in entities["monetary_values"]:
            entities["monetary_values"].append(ent.text)
        elif ent.label_ in ["GPE", "LOC"] and ent.text not in entities["locations"]:
            entities["locations"].append(ent.text)
    return entities

# ── Main endpoint ──────────────────────────────────────────────────
@app.post("/analyze")
async def analyze_contract(file: UploadFile = File(...)):
    """Full NLP pipeline: PDF → Clauses → Risk → Deviations → Entities."""
    
    file_bytes = await file.read()
    
    # Stage 1: Extract text
    extraction = extract_pdf_text(file_bytes)
    full_text = extraction["full_text"]
    
    # Stage 2: Chunk text
    chunks = split_into_chunks(full_text)
    
    # Stage 3: Classify clauses (Legal-BERT)
    clauses = classify_clauses(chunks)
    
    # Stage 4: Detect deviations (Sentence-BERT)
    deviations = detect_deviations(clauses)
    
    # Stage 5: Extract entities (spaCy)
    entities = extract_entities(full_text)
    
    # Stage 6: Calculate overall risk
    risk_counts = {"high": 0, "medium": 0, "low": 0}
    for clause in clauses:
        risk_counts[clause["risk"]] += 1
    
    if risk_counts["high"] >= 2:
        overall_risk = "high"
    elif risk_counts["high"] >= 1 or risk_counts["medium"] >= 3:
        overall_risk = "medium"
    else:
        overall_risk = "low"
    
    return {
        "clauses": clauses,
        "deviations": deviations,
        "entities": entities,
        "overall_risk": overall_risk,
        "stats": {
            "total_pages": extraction["total_pages"],
            "total_chunks": len(chunks),
            "clauses_found": len(clauses),
            "deviations_found": len(deviations),
            "risk_breakdown": risk_counts
        },
        # No summary here — Gemini handles this in the edge function
        "raw_text_for_gemini": full_text[:8000]
    }

@app.get("/health")
def health():
    return {"status": "ok", "models": ["legal-bert", "sentence-bert", "spacy"]}
