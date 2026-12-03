.PHONY: install test lint build demo validate check

install:
	npm ci

test:
	npm test

lint:
	npm run lint

validate: test

build:
	npm run build
	npm run check:dist

demo: test build
	npm run preview -- --host 0.0.0.0 --port 4731
