#!/bin/bash

# NFRA Services Deployment Script
# Deploys OCR and LLM services to new NFRA VMs

set -e

# Load environment variables
ENV_FILE="$(dirname "$0")/../.env"
if [ -f "$ENV_FILE" ]; then
    export $(grep -v '^#' "$ENV_FILE" | xargs)
fi

# NFRA VM IPs
NFRA_OCR_IP="${NFRA_OCR_VM_IP:-34.47.203.146}"
NFRA_LLM_IP="${NFRA_LLM_VM_IP:-34.180.45.142}"
USER="tech"

echo "=========================================="
echo "NFRA Services Deployment"
echo "=========================================="
echo "OCR VM: $NFRA_OCR_IP"
echo "LLM VM: $NFRA_LLM_IP"
echo "=========================================="

# Function to deploy OCR service
deploy_ocr_service() {
    echo ""
    echo "[1/2] Deploying OCR Service to $NFRA_OCR_IP..."
    
    # Copy files to OCR VM
    echo "  - Copying files..."
    scp -i ~/.ssh/id_rsa src/ocr_service.py $USER@$NFRA_OCR_IP:~/ 2>/dev/null || \
    scp -i ~/.ssh/id_ed25519 src/ocr_service.py $USER@$NFRA_OCR_IP:~/ || \
    scp src/ocr_service.py $USER@$NFRA_OCR_IP:~/
    
    scp -i ~/.ssh/id_rsa requirements_ocr.txt $USER@$NFRA_OCR_IP:~/ 2>/dev/null || \
    scp -i ~/.ssh/id_ed25519 requirements_ocr.txt $USER@$NFRA_OCR_IP:~/ || \
    scp requirements_ocr.txt $USER@$NFRA_OCR_IP:~/
    
    echo "  - Files copied successfully"
    echo "  - OCR service ready to start"
}

# Function to deploy LLM service
deploy_llm_service() {
    echo ""
    echo "[2/2] Deploying LLM Service to $NFRA_LLM_IP..."
    
    # Copy files to LLM VM
    echo "  - Copying files..."
    scp -i ~/.ssh/id_rsa src/llm_service.py $USER@$NFRA_LLM_IP:~/ 2>/dev/null || \
    scp -i ~/.ssh/id_ed25519 src/llm_service.py $USER@$NFRA_LLM_IP:~/ || \
    scp src/llm_service.py $USER@$NFRA_LLM_IP:~/
    
    scp -i ~/.ssh/id_rsa requirements_llm.txt $USER@$NFRA_LLM_IP:~/ 2>/dev/null || \
    scp -i ~/.ssh/id_ed25519 requirements_llm.txt $USER@$NFRA_LLM_IP:~/ || \
    scp requirements_llm.txt $USER@$NFRA_LLM_IP:~/
    
    echo "  - Files copied successfully"
    echo "  - LLM service ready to start"
}

# Deploy services
deploy_ocr_service
deploy_llm_service

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. SSH into OCR VM:  ssh tech@$NFRA_OCR_IP"
echo "   Then run: python ocr_service.py"
echo ""
echo "2. SSH into LLM VM:  ssh tech@$NFRA_LLM_IP"
echo "   Then run: python llm_service.py"
echo "=========================================="
