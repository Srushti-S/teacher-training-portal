
set -e

echo "────────────────────────────────────────────"
echo "  Maharashtra Teacher Training Portal Setup  "
echo "────────────────────────────────────────────"

command -v node >/dev/null 2>&1 || { echo "✗ Node.js not found. Install from nodejs.org"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "✗ Docker not found. Install Docker Desktop"; exit 1; }

if ! command -v pnpm &>/dev/null; then
  echo "Installing pnpm..."
  npm install -g pnpm
fi

echo "✓ Prerequisites OK"

echo ""
echo "Installing dependencies..."
pnpm install

echo "Installing API dependencies..."
cd apps/api && pnpm install && cd ../..

echo "Installing Web dependencies..."
cd apps/web && pnpm install && cd ../..

if [ ! -f apps/api/.env ]; then
  cp .env.example apps/api/.env
  echo "✓ Created apps/api/.env"
fi

if [ ! -f apps/web/.env.local ]; then
  echo 'NEXT_PUBLIC_API_URL=http://localhost:4000/api' > apps/web/.env.local
  echo "✓ Created apps/web/.env.local"
fi

echo ""
echo "Starting PostgreSQL + Redis..."
docker compose up -d

echo "Waiting for Postgres to be ready..."
sleep 5

echo ""
echo "Running database migrations..."
cd apps/api
pnpm db:generate
pnpm db:migrate
pnpm db:seed
cd ../..

echo ""
echo "────────────────────────────────────────────"
echo "  ✓ Setup complete!"
echo ""
echo "  Run:  pnpm dev"
echo ""
echo "  Frontend  →  http://localhost:3000"
echo "  API       →  http://localhost:4000"
echo "  DB Studio →  cd apps/api && pnpm db:studio"
echo ""
echo "  Test DTE IDs: DTE001, DTE002, DTE003"
echo "  Officer login: officer.pune@maha.gov.in / officer123"
echo "────────────────────────────────────────────"
