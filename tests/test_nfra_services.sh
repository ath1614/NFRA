#!/bin/bash

echo "=========================================="
echo "NFRA Services Status Report"
echo "=========================================="
echo ""

# Test OCR Service
echo "[1/2] Testing OCR Service (34.47.203.146:8000)"
echo "----------------------------------------------"
OCR_HEALTH=$(curl -s http://34.47.203.146:8000/api/health)
if echo "$OCR_HEALTH" | jq . > /dev/null 2>&1; then
    echo "✓ OCR Service: HEALTHY"
    echo "  GPU: $(echo $OCR_HEALTH | jq -r '.gpu_name // "N/A"')"
    echo "  GPU Memory: $(echo $OCR_HEALTH | jq -r '.gpu_memory.utilization_pct // "N/A"')% utilized"
    echo "  Requests Processed: $(echo $OCR_HEALTH | jq -r '.requests_processed // 0')"
else
    echo "✗ OCR Service: FAILED"
fi
echo ""

# Test LLM Service with extraction
echo "[2/2] Testing LLM Service (34.180.45.142:8000)"
echo "----------------------------------------------"
LLM_TEST=$(curl -s -X POST http://34.180.45.142:8000/api/extract \
  -H "Content-Type: application/json" \
  -d '{"text":"Revenue of 1000 crore in FY2026","schema":"financial_metrics"}' \
  --max-time 30)

if echo "$LLM_TEST" | jq . > /dev/null 2>&1; then
    echo "✓ LLM Service: HEALTHY"
    echo "  Input Tokens: $(echo $LLM_TEST | jq -r '.usage.input_tokens // "N/A"')"
    echo "  Output Tokens: $(echo $LLM_TEST | jq -r '.usage.output_tokens // "N/A"')"
    RESULT=$(echo $LLM_TEST | jq -r '.result')
    echo "  Sample Output: ${RESULT:0:100}..."
else
    echo "✗ LLM Service: FAILED"
fi
echo ""

echo "=========================================="
echo "Services Ready!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "  1. Run NFRA pipeline:"
echo "     python nfra/nfra_pipeline.py --check"
echo ""
echo "  2. Process a PDF:"
echo "     python nfra/nfra_pipeline.py sample.pdf --type 'Annual Report'"
echo ""
