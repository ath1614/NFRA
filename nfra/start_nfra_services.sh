#!/bin/bash

# Start NFRA Services on Remote VMs

# Load environment variables
ENV_FILE="$(dirname "$0")/../.env"
if [ -f "$ENV_FILE" ]; then
    export $(grep -v '^#' "$ENV_FILE" | xargs)
fi

NFRA_OCR_IP="${NFRA_OCR_VM_IP:-34.47.203.146}"
NFRA_LLM_IP="${NFRA_LLM_VM_IP:-34.180.45.142}"
USER="tech"

echo "=========================================="
echo "Starting NFRA Services"
echo "=========================================="

# Function to start OCR service
start_ocr_service() {
    echo ""
    echo "[1/2] Starting OCR Service on $NFRA_OCR_IP..."
    
    ssh $USER@$NFRA_OCR_IP << 'EOF'
        echo "Checking if venv exists..."
        if [ ! -d "venv" ]; then
            echo "Creating virtual environment..."
            python3 -m venv venv
        fi
        
        echo "Activating venv and installing dependencies..."
        source venv/bin/activate
        pip install -q -r requirements_ocr.txt
        
        echo "Starting OCR service..."
        nohup python ocr_service.py > ocr_service.log 2>&1 &
        echo $! > ocr_service.pid
        echo "OCR service started"
        echo "Logs: tail -f ocr_service.log"
EOF
    
    echo "  ✓ OCR service started"
}

# Function to start LLM service
start_llm_service() {
    echo ""
    echo "[2/2] Starting LLM Service on $NFRA_LLM_IP..."
    
    ssh $USER@$NFRA_LLM_IP << 'EOF'
        echo "Checking if venv exists..."
        if [ ! -d "venv" ]; then
            echo "Creating virtual environment..."
            python3 -m venv venv
        fi
        
        echo "Activating venv and installing dependencies..."
        source venv/bin/activate
        pip install -q -r requirements_llm.txt
        
        echo "Starting LLM service..."
        nohup python llm_service.py > llm_service.log 2>&1 &
        echo $! > llm_service.pid
        echo "LLM service started"
        echo "Logs: tail -f llm_service.log"
EOF
    
    echo "  ✓ LLM service started"
}

# Start services
echo ""
echo "Starting services (this may take 2-3 minutes for dependencies to install)..."
echo ""

# Start OCR service first
start_ocr_service

sleep 2

# Start LLM service
start_llm_service

echo ""
echo "=========================================="
echo "Services starting in background..."
echo "=========================================="
echo ""
echo "Monitor services:"
echo "  OCR:  ssh tech@$NFRA_OCR_IP 'tail -f ocr_service.log'"
echo "  LLM:  ssh tech@$NFRA_LLM_IP 'tail -f llm_service.log'"
echo ""
echo "Check health (after 2-3 minutes):"
echo "  OCR:  curl http://$NFRA_OCR_IP:8000/api/health"
echo "  LLM:  curl http://$NFRA_LLM_IP:8000/api/health"
echo "=========================================="
