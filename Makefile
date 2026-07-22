# Makefile for IEEE NCIT Student Branch Portal

.PHONY: help dev db-up db-migrate db-seed setup docker-build docker-up docker-down build clean

help:
	@echo "Available commands:"
	@echo "  make dev           - Run the entire application stack in Docker (DB, cache, app)"
	@echo "  make db-up         - Start PostgreSQL database container in background"
	@echo "  make db-migrate    - Push Drizzle database schema to database"
	@echo "  make db-seed       - Seed local database with mock committee/events/posts"
	@echo "  make setup         - Full local setup (install deps, copy env, start db, migrate, seed)"
	@echo "  make build         - Run Next.js production build check"
	@echo "  make clean         - Clear Next.js cache and standalone build files"
	@echo "  make docker-build  - Build the production Docker image for the app"
	@echo "  make docker-up     - Run the entire application stack in Docker"
	@echo "  make docker-down   - Stop and remove all Docker containers and networks"

dev:
	docker compose up -d

db-up:
	docker compose up -d postgres

db-migrate:
	pnpm db:migrate

db-seed:
	npx tsx scripts/seed.ts

setup:
	pnpm install
	@if [ ! -f .env ]; then cp .env.example .env; fi
	docker compose up -d postgres
	@echo "Waiting for database to be healthy..."
	@sleep 3
	pnpm db:migrate
	npx tsx scripts/seed.ts
	@echo "Setup completed successfully! Run 'make dev' to start the local server."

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
