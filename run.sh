#!/bin/bash
# ReliefMesh — Start both backend and frontend
set -e

echo ""
echo "  ██████╗ ███████╗██╗     ██╗███████╗███████╗"
echo "  ██╔══██╗██╔════╝██║     ██║██╔════╝██╔════╝"
echo "  ██████╔╝█████╗  ██║     ██║█████╗  ███████╗"
echo "  ██╔══██╗██╔══╝  ██║     ██║██╔══╝  ╚════██║"
echo "  ██║  ██║███████╗███████╗██║███████╗███████║"
echo "  ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝╚══════╝╚══════╝"
echo "     ███╗   ███╗███████╗███████╗██╗  ██╗"
echo "     ████╗ ████║██╔════╝██╔════╝██║  ██║"
echo "     ██╔████╔██║█████╗  ███████╗███████║"
echo "     ██║╚██╔╝██║██╔══╝  ╚════██║██╔══██║"
echo "     ██║ ╚═╝ ██║███████╗███████║██║  ██║"
echo "     ╚═╝     ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝"
echo ""
echo "  Crisis Response Coordination System"
echo "════════════════════════════════════════════════"
echo ""

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "🔧 Installing frontend dependencies..."
cd "$ROOT_DIR/frontend"
npm install --silent

echo "🚀 Starting Spring Boot backend (port 8080)..."
cd "$ROOT_DIR"
mvn spring-boot:run -q &
BACKEND_PID=$!

echo "⏳ Waiting for backend to start..."
for i in {1..30}; do
  if curl -s http://localhost:8080/api/actuator/health > /dev/null 2>&1; then
    echo "✅ Backend ready!"
    break
  fi
  sleep 2
done

echo "🌐 Starting React frontend (port 5173)..."
cd "$ROOT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "════════════════════════════════════════════════"
echo "  ✅ ReliefMesh is running!"
echo ""
echo "  Frontend:  http://localhost:5173"
echo "  Backend:   http://localhost:8080/api"
echo "  H2 DB:     http://localhost:8080/api/h2-console"
echo ""
echo "  Demo login: admin@reliefmesh.org / admin123"
echo "════════════════════════════════════════════════"
echo ""
echo "  Press Ctrl+C to stop both servers"

trap "echo ''; echo 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait
