# Probar el juego en local. `make` a secas enseña la ayuda.
SHELL := /bin/bash
PORT ?= 5173
WEB_PORT ?= 8090
# Un portátil caliente agradece esto: poca prioridad y dos núcleos.
CALM := nice -n 19 $(shell command -v taskset >/dev/null && echo taskset -c 0,1)
VITE := node_modules/.bin/vite --host 127.0.0.1 --strictPort
TRIES := .try

.DEFAULT_GOAL := help
.PHONY: help play try test build up down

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

.env:
	@umask 077; echo "MONGO_PASSWORD=$$(head -c 18 /dev/urandom | base64 | tr -d '/+=')" > .env; echo "Creado .env con una contraseña local"

up: | .env ## El juego con servidor y base de datos, en Docker
	WEB_PORT=$(WEB_PORT) docker compose up -d --build --wait
	@echo "Listo en http://127.0.0.1:$(WEB_PORT)"

down: ## Parar lo de make up (la partida se conserva)
	WEB_PORT=$(WEB_PORT) docker compose down
