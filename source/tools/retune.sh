t(){ echo "== $1"; B=$1 node sim.js ${2:-300} ${3:-fresh} | head -3; }
