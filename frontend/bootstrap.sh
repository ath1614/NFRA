#!/usr/bin/env bash
set -euo pipefail

echo "This script runs the recommended commands to scaffold the Next.js + Tailwind frontend."

echo "Step 1: create-next-app (interactive output)..."
read -p "Proceed to run create-next-app? (y/N): " yn
if [[ "$yn" != "y" && "$yn" != "Y" ]]; then
  echo "Aborted by user. Run the commands from README.md manually."
  exit 0
fi

npx create-next-app@latest frontend --use-npm --app --eslint --src-dir --tailwind --import-alias "@/*"

cd frontend

# Install lightweight UI deps used by shadcn style
npm install @radix-ui/react-icons class-variance-authority tailwind-merge lucide-react

cat << 'EOF'

Done. Next:
  cd frontend
  npm run dev

Then follow README.md to integrate shadcn UI patterns.

EOF
