# Letter Eater CLI

A TypeScript CLI application that follows a path of characters through ASCII maps, collects letters along the way, and reports the journey.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [CLI Commands](#cli-commands)
- [Map Format](#map-format)
- [Architecture](#architecture)
- [Libraries & Technology Choices](#libraries--technology-choices)
- [Testing](#testing)
- [Deployment](#deployment)

## Overview

The Letter Eater CLI simulates an agent navigating through an ASCII map:

- **Start** at the `@` character
- **Follow** the path (`-`, `|`, `+`, letters)
- **Collect** letters (A-Z) along the way
- **Stop** when reaching the `x` character

**Output:** Collected letters and the complete path traversed.

### Example

```
  @---A---+
          |
  x-B-+   C
      |   |
      +---+
```

**Result:**

- Letters: `ACB`
- Path: `@---A---+|C|+---+|+-B-x`

## Features

- **Path Following** - Navigation through ASCII maps with direction tracking
- **Letter Collection** - Collects letters only once per location (handles revisits)
- **Visual Simulation** - Watch the robot traverse the map in real-time with the `--display` or `-d` flag
- **Batch Processing** - Process all maps in a `./maps` directory with the `-all` or `-a` flag
- **Comprehensive Validation** - Detects invalid maps (missing start/end, forks, broken paths, fake turns)
- **Detailed Error Reporting** - Clear error messages with position information
- **Cross-Platform** - Works on Windows, macOS, and Linux

## Installation

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Setup

```bash
# Clone the repository
git clone https://github.com/BojanStankovic/pf-eater-cli.git

# Install dependencies (run in the project root)
pnpm install

# Run the program using one of the allowed flag combinations (see further below)
pnpm dev eat <\flags and attributes as needed\>
```

### Global Installation (Optional)

After building, you can install the CLI globally:

```bash
npm link
# Now you can use 'letter-eater' command anywhere
```

## Configuration

The project uses environment variables for configuration management. A `.env` file is included in the project root.

**Note:** Normally we don't commit the `.env` file to the VCS, but since there is no sensitive information in the `.env` file, it is included in the repository since this is a demonstration project.
All configuration values have sensible defaults and will work out of the box.

## Usage

### Development Mode

Run directly with TypeScript:

```bash
pnpm dev eat --map valid_map_01.txt --display
```

### Production Mode

After building:

```bash
node dist/index.js eat --map valid_map_01.txt
```

Or if installed globally:

```bash
letter-eater eat --map valid_map_01.txt
```

## CLI Commands

### `eat` - Main Command

Simulates path traversal on ASCII maps.

#### Options

The `-m` and the `-a` option can't be used together. Please use one or the other.

| Option             | Alias | Description                                              |
| ------------------ | ----- | -------------------------------------------------------- |
| `--map <fileName>` | `-m`  | Simulate a specific map file from the `./maps` directory |
| `--display`        | `-d`  | Show visual simulation (only works with `--map`)         |
| `--all`            | `-a`  | Process all `.txt` files in the `./maps` directory       |

#### Examples

**Run a single map:**

```bash
pnpm dev eat --map valid_map_01.txt
```

**Run with visual simulation:**

```bash
pnpm dev eat --map valid_map_04.txt --display
```

**Process all maps:**

```bash
pnpm dev eat --all
```

#### Output

**Single map result:**

```
Collected letters: ACB
Path: @---A---+|C|+---+|+-B-x
```

**Batch processing result:**

```
┌──────────────────┬─────────┬────────────────────────┐
│ Map              │ Letters │ Path                   │
├──────────────────┼─────────┼────────────────────────┤
│ valid_map_01.txt │ ACB     │ @---A---+|C|+---+|...  │
│ valid_map_02.txt │ ABCD    │ @|A+---B--+|+--C-+...  │
└──────────────────┴─────────┴────────────────────────┘
```

## Map Format

Maps are ASCII text files with the following characters:

| Character | Meaning                                    |
| --------- | ------------------------------------------ |
| `@`       | Start position (exactly one required)      |
| `x`       | End position (at least one required)       |
| `-`       | Horizontal path                            |
| `\|`      | Vertical path                              |
| `+`       | Turn (must change direction)               |
| `A-Z`     | Letters to collect (can also act as turns) |
| ` `       | Empty space                                |

### Valid Map Rules

1. Exactly one start character (`@`)
2. At least one end character (`x`)
3. Path must be continuous (no gaps)
4. No forks (ambiguous paths)
5. Turns (`+`) must actually turn (no fake turns)
6. Only allowed characters (A-Z and path symbols)

### Example Maps

Maps are stored in the `./maps` directory:

- `valid_map_01.txt` through `valid_map_06.txt` - Valid test cases
- `invalid_map_01.txt` through `invalid_map_09.txt` - Invalid test cases for error handling

## Architecture

The project follows a **layered architecture** with clear separation of concerns:

```
Entry point (index.ts)
    ↓
Commands
    ↓
Services
    ↓
Interfaces, Types, Validation
    ↓
Utilities
```

### Key Design Patterns

- **Dependency Injection** - TSyringe container manages all service instances
- **Result Type Pattern** - Functional error handling with `Result<T, E>`
- **Interface-Based Design** - All services implement interfaces for testability
- **State Machine** - Path solver uses a state machine for navigation logic

## Libraries & Technology Choices

### Runtime Dependencies

| Library                                                              | Purpose              | Why This Choice                                                                                                               |
| -------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **[Commander.js](https://github.com/tj/commander.js)**               | CLI framework        | Provides declarative option parsing, help generation, and command structure with minimal boilerplate.                         |
| **[TSyringe](https://github.com/microsoft/tsyringe)**                | Dependency Injection | Lightweight DI container. Enables constructor injection with decorators, making services easily testable and loosely coupled. |
| **[reflect-metadata](https://github.com/rbuckton/reflect-metadata)** | Decorator metadata   | Required by TSyringe for runtime reflection of TypeScript decorators.                                                         |
| **[dotenv](https://github.com/motdotla/dotenv)**                     | Environment config   | Loads environment variables from `.env` file, enabling centralized configuration management.                                  |

### Development Dependencies

| Library                                         | Purpose              | Why This Choice                                                                              |
| ----------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------- |
| **[Vitest](https://vitest.dev/)**               | Testing framework    | Test runner with native TypeScript support.                                                  |
| **[tsup](https://tsup.egoist.dev/)**            | Bundler              | Zero-config bundler powered by esbuild.                                                      |
| **[tsx](https://github.com/privatenumber/tsx)** | TypeScript execution | Runs TypeScript files directly without compilation. Primarily for development and debugging. |
| **[ESLint](https://eslint.org/)**               | Linting              | For code quality and consistency.                                                            |
| **[Prettier](https://prettier.io/)**            | Code formatting      | Ensures consistent code style across the project.                                            |

## Testing

The project has comprehensive test coverage across multiple levels:

### Test Types

| Type                  | Purpose                               | Location                           |
| --------------------- | ------------------------------------- | ---------------------------------- |
| **Unit Tests**        | Test individual functions and classes | `*.test.ts` files alongside source |
| **Integration Tests** | Test service interactions             | `*.integration.test.ts` files      |
| **E2E Tests**         | Test CLI commands end-to-end          | `./src/e2e/` directory             |

### Running Tests

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test src/services/DefaultMapSolver.test.ts
```

## Deployment

### Local Installation

```bash
# Build the project
pnpm build

# Link globally
npm link

# Now available as 'letter-eater' command
letter-eater eat --help
```

### As a Project Dependency

```bash
npm install letter-eater-cli

# Use via npx
npx letter-eater eat --map valid_map_01.txt
```

## Scripts Reference

| Script        | Description                  |
| ------------- | ---------------------------- |
| `pnpm dev`    | Run in development mode with |
| `pnpm build`  | Build with tsup              |
| `pnpm test`   | Run test suite with Vitest   |
| `pnpm lint`   | Run ESLint                   |
| `pnpm format` | Format code with Prettier    |
