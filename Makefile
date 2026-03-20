COMPOSE_TEST = docker compose -p quicknotes-test -f docker-compose.test.yml --env-file .env.test

.PHONY: test test-unit test-up test-down

test:
	$(COMPOSE_TEST) run --rm test-runner npm test

test-unit:
	$(COMPOSE_TEST) run --rm test-runner npm run test:unit

test-up:
	$(COMPOSE_TEST) up -d db auth rest kong inbucket migrations

test-down:
	$(COMPOSE_TEST) down -v --remove-orphans
