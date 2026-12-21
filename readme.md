# TypeScript API Testing Framework

A TypeScript-based API testing framework demonstrating typed API clients, runtime schema validation, reusable assertions, test data factories and maintainable test automation architecture.

## Overview

This project demonstrates how TypeScript can be used to build a structured and maintainable API testing framework.

It focuses on practical automation engineering principles:

- Strongly typed domain models.
- Runtime validation of external API responses using Zod.
- Reusable API client implementation.
- Centralised response validation.
- Reusable domain assertions.
- Test data factories.
- Repository-based data access.
- HTTP mocking with Mock Service Worker (MSW).
- Centralised and validated test configuration.
- Native Node.js test runner and assertions.

The project uses a simulated API rather than depending on a live external service.

## Technology Stack

| Technology | Purpose |
|---|---|
| TypeScript | Static typing and maintainable application code |
| Node.js | JavaScript runtime |
| `node:test` | Built-in test runner |
| `node:assert/strict` | Test assertions |
| Zod | Runtime schema and configuration validation |
| MSW | HTTP request interception and API mocking |
| Oxlint | Static analysis and linting |

### A note about Vitest

Vitest is another modern JavaScript and TypeScript testing framework. It offers features such as watch mode, mocking utilities, coverage integration and parallel test execution.

This project deliberately uses Node.js's built-in test runner to demonstrate that a useful TypeScript testing framework can be built without introducing a separate test-runner dependency.

## Project Architecture

```text
typescript-api-testing-framework/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── api/
│   │   └── trade-api-client.ts
│   ├── assertions/
│   │   └── trade.assertions.ts
│   ├── config/
│   │   └── test-config.ts
│   ├── factories/
│   │   └── trade.factory.ts
│   ├── mocks/
│   │   └── server.ts
│   ├── models/
│   │   └── trade.ts
│   ├── repositories/
│   │   └── trade.repository.ts
│   ├── schemas/
│   │   └── trade.schema.ts
│   ├── tests/
│   │   └── framework.test.ts
│   └── validators/
│       └── response.validator.ts
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
└── tsconfig.json
```

The local `.env` file is intentionally excluded from version control and is therefore not shown in the repository structure.

### Component Responsibilities

| Component | Responsibility |
|---|---|
| Models | Define domain contracts and types |
| Schemas | Validate external data at runtime |
| API client | Encapsulate HTTP communication |
| Validators | Provide reusable response validation |
| Assertions | Verify expected domain behaviour |
| Factories | Generate consistent test data |
| Config | Load and validate test configuration |
| Mocks | Simulate API responses and failures |
| Repositories | Encapsulate test-side data access |
| Tests | Orchestrate scenarios and verify outcomes |

## Key Engineering Concepts

### 1. Compile-time and runtime safety

TypeScript catches incompatible types during development and compilation.

However, external API responses are not automatically validated by TypeScript.

Zod provides runtime validation at system boundaries, ensuring that incoming data conforms to the expected schema.

### 2. Separation of concerns

The API client, response validator, assertions and test data factories have distinct responsibilities.

This makes individual components easier to understand, maintain and reuse.

### 3. Reusable test data

Factory functions provide consistent default test data while allowing individual tests to override selected properties.

### 4. HTTP mocking

MSW intercepts HTTP requests and simulates successful responses, unsuccessful HTTP statuses and network failures.

This allows tests to exercise API client behaviour without depending on a live service.

### 5. Repository abstraction

The in-memory repository demonstrates how data access can be encapsulated behind a reusable interface.

It is an educational implementation, not a production database integration.

### 6. Centralised configuration

Test configuration is maintained separately from the test implementation.

The configuration module reads environment variables, validates them using Zod and exposes a typed configuration object.

This separates configuration loading from configuration consumption.

## Configuration Management

The framework uses environment variables to manage configuration such as:

- Target environment.
- API base URL.
- API request timeout.

### Local configuration

Create a `.env` file in the project root:

```dotenv
# LOCAL ENVIRONMENT VARIABLES
TEST_ENV=LOCAL
API_BASE_URL=http://localhost:3000
API_TIMEOUT_MS=5000

# QA ENVIRONMENT VARIABLES
# TEST_ENV=QA
# API_BASE_URL=https://qa.api.example.com
# API_TIMEOUT_MS=10000

# STAGING ENVIRONMENT VARIABLES
# TEST_ENV=STAGING
# API_BASE_URL=https://staging.api.example.com
# API_TIMEOUT_MS=15000
```

Only one environment configuration should be uncommented at a time.

Node.js loads the active variables when the test command executes. Commented-out lines are ignored.

### Environment-specific execution

To switch environments locally, activate the desired configuration in `.env`.

For example, to run using QA configuration, comment out the LOCAL variables and uncomment the QA variables.

The TypeScript configuration module validates the supplied values and exposes them through a typed configuration object.

### Environment configuration in CI/CD

In CI/CD environments, configuration values are supplied through pipeline environment variables or environment-specific variable groups.

The framework does not need separate configuration files or hardcoded environment URLs in `package.json`.

Sensitive values such as credentials and API tokens should be managed through the CI/CD platform's secret-management facilities.

The GitHub Actions workflow currently supplies the LOCAL configuration required by the mocked tests.

### Configuration file conventions

| File | Purpose | Version control |
|---|---|---|
| `.env` | Local environment values | Excluded |
| `.env.example` | Example variable names and safe defaults | Committed |
| `test-config.ts` | Configuration loading and runtime validation | Committed |
| `package.json` | Project scripts and dependencies | Committed |

**Important:** The current project uses MSW to simulate API requests against a local endpoint. Supplying QA or STAGING configuration values does not automatically disable MSW or establish a live connection to those environments. Real-environment execution requires an explicit integration that supports live requests.

## Getting Started

### Prerequisites

- Node.js 26 or a compatible version supporting the environment-file options used by the project.
- npm.

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd typescript-api-testing-framework
```

Install dependencies:

```bash
npm ci
```

`npm ci` installs dependencies from the committed lockfile and provides reproducible installation.

### Configure the environment

Create a `.env` file in the project root using the example configuration:

```bash
cp .env.example .env
```

Review the values and select the environment you intend to use.

The `.env` file is intended for local configuration and should not be committed.

### Build

Compile the TypeScript source:

```bash
npm run build
```

### Type-check

Run the TypeScript compiler without generating JavaScript output:

```bash
npm run typecheck
```

### Lint

Run Oxlint against the source directory:

```bash
npm run lint
```

### Run tests

```bash
npm test
```

The test script:

1. Compiles the TypeScript project.
2. Loads the local `.env` file if it exists.
3. Executes the compiled tests using Node.js's built-in test runner.

The optional environment-file loading allows the same test command to run locally and in CI/CD without requiring a committed `.env` file.

## Available npm Scripts

| Command | Purpose |
|---|---|
| `npm run build` | Compile TypeScript |
| `npm run typecheck` | Perform type-checking without emitting files |
| `npm run lint` | Run Oxlint |
| `npm test` | Build the project and execute tests |

## Continuous Integration

The project uses GitHub Actions to automate validation when code is pushed to `main` or a pull request targets `main`.

The CI workflow performs the following operations:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs dependencies using `npm ci`.
4. Runs TypeScript type-checking.
5. Runs Oxlint.
6. Builds the project and executes automated tests.

Configuration is supplied through GitHub Actions environment variables rather than requiring a local `.env` file.

This provides a repeatable validation process without duplicating build and test commands in the pipeline.

## Test Coverage Areas

The project demonstrates tests for:

- Trade model creation and validation.
- Test data factory behaviour.
- API GET and POST operations.
- Successful HTTP responses.
- HTTP error responses.
- Invalid API response payloads.
- Network failures.
- Repository create, read and update operations.
- Duplicate record handling.
- Protection against accidental mutation of stored records.

## Design Limitations

This project is intentionally small and educational.

It currently uses:

- Mocked API responses instead of a live backend.
- An in-memory repository instead of a persistent database.
- A focused domain model rather than a complete trading application.

It does not claim to be a production-ready framework for every API testing requirement.

The purpose is to demonstrate sound TypeScript and test automation design principles that can be extended in larger projects.

## Learning Outcomes

By exploring this repository, developers can understand how to:

- Model domain data using TypeScript.
- Build typed API clients.
- Validate untrusted API responses at runtime.
- Design reusable test utilities.
- Separate test data, communication, validation and assertions.
- Manage and validate environment-specific configuration.
- Test successful and unsuccessful scenarios.
- Organise a maintainable TypeScript testing project.
- Automate project validation using CI/CD.

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.