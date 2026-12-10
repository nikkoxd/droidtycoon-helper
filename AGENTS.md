# Repository Guidelines

## Project Structure

Droid Tycoon Helper is a React and TypeScript tracker hub built with Vite. `index.html` loads `src/main.tsx`, which mounts the app. `src/app.tsx` assembles the page from components in `src/components/`. Edit the `modules` array in `src/components/tracker-section.tsx` to update tracker cards. Each entry supplies an icon, title, description, color, and status to the reusable `TrackerCard`.

Components use Tailwind utilities for layout, typography, and the droid illustration. `src/style.css` imports Tailwind CSS and configures the default font and the 720px mobile variant. Shared card components live in `src/components/ui/card.tsx`. Their `cn` helper in `src/utils.ts` merges Tailwind classes with caller overrides.

## Development Commands

Run these commands from the project root with the pnpm version pinned in `package.json`.

- `pnpm install --frozen-lockfile` installs the versions recorded in `pnpm-lock.yaml`.
- `pnpm dev` starts the Vite development server with live updates.
- `pnpm typecheck` checks the application and Vite configuration against `tsconfig.json`.
- `pnpm build` type-checks the project and creates the production site in `dist/`, including bundled assets in `dist/assets/`.
- `pnpm preview` serves the latest production build locally. Rebuild after editing source files to refresh the preview.

## Coding Style

Use two-space indentation, double quotes, and semicolons in TypeScript and TSX. Use PascalCase for React components, such as `CardHeader`, and camelCase for functions and variables. Follow the named-export pattern in `card.tsx` when extending shared components. Match the surrounding formatting; the project has no configured formatter or lint script.

## Testing

The project has no automated test suite, test naming convention, or coverage threshold. Run the production build and open its preview. For layout changes, check widths on both sides of the 720px breakpoint. Follow **Explore trackers** and confirm it jumps to the tracker cards. For module changes, verify the icon, text, and color on the affected card.

## Commits and Pull Requests

Git history is unavailable in this checkout. Use short, imperative commit subjects such as `Fix tracker card spacing on mobile`. In pull requests, describe the user-visible change, link any related issue, and list the checks performed. Include a screenshot at the affected viewport width for visual changes.
