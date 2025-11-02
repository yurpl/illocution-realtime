.PHONY: help install install-node install-python dev build clean start package test lint check-uv

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check-uv: ## Check if uv is installed
	@which uv > /dev/null || (echo "Error: uv not found. Install from https://github.com/astral-sh/uv" && exit 1)
	@echo "uv found ✓"

install: install-node install-python ## Install all dependencies

install-node: ## Install Node.js dependencies
	@echo "Installing Node.js dependencies..."
	npm install

install-python: check-uv ## Install Python dependencies using uv
	@echo "Creating virtual environment with uv..."
	@uv venv --python 3.11 || uv venv --python 3.12 || uv venv || true
	@echo "Installing Python dependencies with uv..."
	@uv pip install -r python/requirements.txt

dev: ## Run in development mode
	@echo "Starting development server..."
	npm run dev

build: ## Build for production
	@echo "Building for production..."
	npm run build

build-main: ## Build main process only
	@echo "Building main process..."
	npm run build:main

build-renderer: ## Build renderer process only
	@echo "Building renderer process..."
	npm run build:renderer

start: ## Start the built application
	@echo "Starting application..."
	npm start

package: build ## Package the application for distribution
	@echo "Packaging application..."
	npm run package

clean: ## Clean build artifacts
	@echo "Cleaning build artifacts..."
	rm -rf dist
	rm -rf node_modules/.cache
	rm -rf .vite

clean-all: clean ## Clean everything including node_modules
	@echo "Cleaning all dependencies..."
	rm -rf node_modules

setup: install ## Full setup (install dependencies)
	@echo "Setup complete!"
	@echo "Don't forget to create a .env file with your API keys:"
	@echo "  DEEPGRAM_API_KEY=your_key_here"
	@echo "  OPENAI_API_KEY=your_key_here"

check-env: ## Check if .env file exists and has required keys
	@if [ ! -f .env ]; then \
		echo "Error: .env file not found!"; \
		echo "Create a .env file with DEEPGRAM_API_KEY and OPENAI_API_KEY"; \
		exit 1; \
	fi
	@if ! grep -q "DEEPGRAM_API_KEY=" .env || ! grep -q "OPENAI_API_KEY=" .env; then \
		echo "Warning: .env file exists but may be missing required keys"; \
	fi
	@echo ".env file found ✓"
