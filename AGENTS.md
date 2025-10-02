# Repository Guidelines

## Project Structure & Module Organization
Keep application code inside `src/`, separated by domain folders (for example, `src/budget/` housing services and repositories). The single entry point is `src/index.ts`. Co-locate tests under `src/__tests__/` to mirror the source layout. Prisma artifacts live in `prisma/schema.prisma` and `prisma/migrations/`. Generated build output belongs in `dist/` and should stay out of version control.

## Build, Test, and Development Commands
Run `npm install` before contributing. Use `npx ts-node src/index.ts` for quick manual checks and `npx nodemon --watch src --exec ts-node src/index.ts` for hot reload during development. Type-check with `npx tsc --project tsconfig.json`. After Prisma schema edits, execute `npx prisma migrate dev` and then `npx prisma generate` to align the database and client.

## Coding Style & Naming Conventions
TypeScript strict mode is enabled, so prefer explicit return types and handle nullability defensively. Follow ES module syntax with two-space indentation. Name variables and functions in camelCase, classes in PascalCase, and files in kebab-case (`user-repository.ts`). Keep reusable logic modular and add short comments only when intent is not obvious.

## Testing Guidelines
The project targets Node 20+, so run tests with `node --test src/__tests__/`. Place new specs alongside their related source folders. Aim for thorough coverage of critical budget flows and document any manual testing. Before publishing, run `npx tsc --noEmit` to ensure types remain sound.

## Security & Configuration Tips
Store secrets in `.env` and maintain an up-to-date `.env.example` for onboarding. Keep `docker-compose.yml` synchronized with schema and environment changes. Run `npm audit` regularly and avoid committing generated Prisma client files or other sensitive artifacts.

## 지시

- 응답은 반드시 한국어로 한다.