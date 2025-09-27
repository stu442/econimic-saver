# Repository Guidelines

## Project Structure & Module Organization
Core application code lives in `src/`; keep new features in focused modules (for example `src/budget/budget.service.ts`) and expose a single entry through `src/index.ts`. Generated build output belongs in `dist/` (git-ignored). Database schema and migrations live under `prisma/`, with migration batches in `prisma/migrations/` and shared environment variables defined in `.env`.

## Build, Test, and Development Commands
Run `npm install` after cloning. Use `npx ts-node src/index.ts` for quick ad-hoc execution, or `npx nodemon --watch src --exec ts-node src/index.ts` for hot-reload development. Compile TypeScript with `npx tsc --project tsconfig.json`, which emits JS and declaration files into `dist/`. Manage database changes with `npx prisma migrate dev` and keep the client in sync using `npx prisma generate` after edits to `schema.prisma`.

## Coding Style & Naming Conventions
The project is strict TypeScript (`tsconfig.json` enforces `strict`, `isolatedModules`, and CommonJS output). Prefer ES module `import`/`export`, camelCase for variables and functions, PascalCase for classes, and kebab-case filenames (for example `user-repository.ts`). Indent with two spaces and keep functions small; add brief doc comments when behavior is non-obvious.

## Testing Guidelines
A dedicated test runner is not wired up yet. When contributing, place new tests beside the code under `src/__tests__/` and run them with `node --test` or the framework you introduce. Always run `npx tsc --noEmit` to enforce type safety before opening a pull request and document any manual verification steps (such as API smoke checks).

## Commit & Pull Request Guidelines
Structure commits in logical slices and use imperative, scope-prefixed messages (for example `feat(auth): add password hashing`). Reference issues in the footer when applicable. Pull requests should outline the change, include screenshots or CLI output when the behavior changes, list testing performed, and note any follow-up work.

## Security & Configuration Tips
Never commit secrets; keep `.env` local and share sanitized examples as `.env.example`. Regenerate Prisma clients after changing connection details, and verify `docker-compose.yml` stays aligned with the schema. Review dependencies for known vulnerabilities before releasing substantial changes.

## 전달 사항

- 답변은 한국어로 한다.