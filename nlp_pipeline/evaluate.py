from sklearn.metrics import f1_score, precision_score, recall_score
import json
import requests

# Ground truth: manually label 10 sample contracts
# This is a template, real paths and labels should be added
GROUND_TRUTH = [
    {"contract": "sample1.pdf", "expected_clauses": 
     ["Termination Clause", "Indemnity Clause", "Service Level Agreement", "Payment Terms"]},
    {"contract": "sample2.pdf", "expected_clauses": 
     ["Termination Clause", "Confidentiality Clause", "Intellectual Property"]},
    # Add 8 more...
]

ALL_CLAUSE_TYPES = [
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

def call_pipeline(file_content):
    # Assuming the pipeline is running locally on port 10000
    response = requests.post(
        "http://localhost:10000/analyze",
        files={"file": ("contract.pdf", file_content, "application/pdf")}
    )
    return response.json()

def evaluate_pipeline():
    all_true = []
    all_pred = []
    
    for sample in GROUND_TRUTH:
        try:
            # Run pipeline on sample
            with open(f"test_data/{sample['contract']}", 'rb') as f:
                predicted = call_pipeline(f.read())
            
            predicted_names = [c['name'].lower() for c in predicted['clauses']]
            
            for clause_type in ALL_CLAUSE_TYPES:
                all_true.append(1 if clause_type in [c.lower() for c in sample['expected_clauses']] else 0)
                all_pred.append(1 if any(clause_type in p for p in predicted_names) else 0)
        except Exception as e:
            print(f"Error evaluating {sample['contract']}: {e}")
            continue
    
    if not all_true:
        print("No evaluation data processed.")
        return 0

    f1 = f1_score(all_true, all_pred, zero_division=0)
    precision = precision_score(all_true, all_pred, zero_division=0)
    recall = recall_score(all_true, all_pred, zero_division=0)
    
    print(f"F1 Score:  {f1:.3f}")      # Target: >0.90
    print(f"Precision: {precision:.3f}")
    print(f"Recall:    {recall:.3f}")
    return f1

if __name__ == "__main__":
    score = evaluate_pipeline()
    print(f"{'PASS' if score > 0.9 else 'FAIL'}: F1 = {score:.3f}")
