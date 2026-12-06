# Makefile for IEEE NCIT Student Branch Portal

.PHONY: help dev dev-local db-up db-migrate db-seed setup lint typecheck test build clean docker-build docker-up docker-down

help:
	@echo "Available commands:"
	@echo "  make setup         - Full local setup (install deps, generate .env, start Postgres/RustFS, migrate, seed)"
	@echo "  make dev-local     - Run Next.js dev server locally (with Postgres/RustFS in Docker)"
	@echo "  make dev           - Run the full application stack in Docker (Postgres, RustFS, Next.js)"
	@echo "  make db-up         - Start PostgreSQL and RustFS containers in background"
	@echo "  make db-migrate    - Push Drizzle database schema to PostgreSQL"
	@echo "  make db-seed       - Seed local database with development committee/events/posts"
	@echo "  make lint          - Run ESLint"
	@echo "  make typecheck     - Run TypeScript type checks"
	@echo "  make test          - Run Vitest unit test suite"
	@echo "  make build         - Run Next.js production build check"
	@echo "  make clean         - Clear Next.js cache and build artifacts"
	@echo "  make docker-build  - Build the production Docker Compose images"
	@echo "  make docker-up     - Start the entire application stack in Docker"
	@echo "  make docker-down   - Stop and remove all Docker containers and networks"

dev:
	docker compose up -d

dev-local:
	pnpm dev

db-up:
	docker compose up -d postgres rustfs-next rustfs-next-init

db-migrate:
	pnpm db:migrate

db-seed:
	pnpm db:seed

setup:
	pnpm install
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env','utf8');const rep=(k,v)=>{s=s.replace(new RegExp('^'+k+'=.*$$','m'),k+'='+v)};rep('DB_PASS',c.randomBytes(16).toString('hex'));rep('AUTH_SECRET',c.randomBytes(32).toString('hex'));rep('RUSTFS_ACCESS_KEY',c.randomBytes(12).toString('hex').toUpperCase());rep('RUSTFS_SECRET_KEY',c.randomBytes(24).toString('hex'));const dbPass=s.match(/^DB_PASS=(.+)$/m)[1];rep('DATABASE_URL','postgresql://ieee_ncit:'+dbPass+'@localhost:5432/ieee_ncit');fs.writeFileSync('.env',s);"; \
	fi
	docker compose up -d postgres rustfs-next rustfs-next-init
	@echo "Waiting for PostgreSQL to be healthy..."
	@until docker compose exec -T postgres pg_isready -U ieee_ncit >/dev/null 2>&1; do sleep 1; done
	pnpm db:migrate
	pnpm db:seed
	@echo "Setup completed! Run 'make dev-local' (or 'pnpm dev') to start the local server."

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test:
	pnpm test

build:
	pnpm build

clean:
	rm -rf .next

docker-build:
	docker compose build

docker-up:
	docker compose up -d

docker-down:
	docker compose down
