# Probar el juego en local. `make` a secas enseña la ayuda.
SHELL := /bin/bash
PORT ?= 5173
DB_PORT ?= 5174
export MONGO_PORT ?= 27018
LOCAL := docker compose -f compose.local.yaml
# Un portátil caliente agradece esto: poca prioridad y dos núcleos.
CALM := nice -n 19 $(shell command -v taskset >/dev/null && echo taskset -c 0,1)
VITE := node_modules/.bin/vite --host 127.0.0.1 --strictPort
TRIES := .try

.DEFAULT_GOAL := help
.PHONY: help play try db db-show db-stop test build

help: ## Esta ayuda
	@grep -hE '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  make %-8s %s\n",$$1,$$2}'

node_modules:
	npm ci

play: | node_modules ## Jugar a lo que hay en esta carpeta (se recarga al editar)
	$(CALM) $(VITE) --port $(PORT) --open

# Cada PR tiene su puerto, y por tanto su propia partida: no toca la tuya.
try: | node_modules ## Jugar una PR sin cambiar de rama: make try PR=1229
	@[[ "$(PR)" =~ ^[0-9]+$$ ]] || { echo "Falta el número: make try PR=1229"; exit 1; }
	git fetch -q origin +pull/$(PR)/head:refs/try/$(PR)
	@if [ -d $(TRIES)/$(PR) ]; then git -C $(TRIES)/$(PR) checkout -q --detach refs/try/$(PR); else git worktree add -q --detach $(TRIES)/$(PR) refs/try/$(PR); fi
	@[ -e $(TRIES)/$(PR)/node_modules ] || ln -s $(CURDIR)/node_modules $(TRIES)/$(PR)/node_modules
	cd $(TRIES)/$(PR) && $(CALM) $(VITE) --port $$((20000 + $(PR) % 10000)) --open

test: | node_modules ## Todas las pruebas de simulación
	$(CALM) node --test --test-concurrency=2

build: | node_modules ## Compilar como en producción
	$(CALM) npm run build

server/node_modules:
	npm ci --prefix server --ignore-scripts

db: | node_modules server/node_modules ## Jugar guardando la partida en un Mongo local (Docker)
	$(LOCAL) up -d --wait
	TACTICAL_LOCAL_MONGO=mongodb://127.0.0.1:$(MONGO_PORT) VITE_LOCAL_ACCOUNT=1 $(CALM) $(VITE) --port $(DB_PORT) --open

db-show: ## Qué hay guardado en ese Mongo
	@$(LOCAL) exec -T mongo mongosh --quiet tactical_local --eval 'db.saves.find().forEach(d=>print("revisión "+d.revision+" · "+d.updated_at.toLocaleString("es-ES")+" · "+Object.keys(JSON.parse(d.snapshot_json).slots).join(", ")))'

db-stop: ## Parar ese Mongo (las partidas se conservan)
	$(LOCAL) stop
