# Repository Guidelines

## Project Structure

Droid Tycoon Helper is a React and TypeScript tracker hub built with Vite. `index.html` loads `src/main.tsx`, which mounts the app inside React Router's `BrowserRouter`. `src/app.tsx` defines the hub route (`/`) and the tracker route (`/trackers/:slug`). Use React Router's `Link` for internal navigation.

Edit the `modules` array in `src/components/tracker-section.tsx` to update tracker cards. Each entry supplies an icon, title, description, color, and status to the reusable `TrackerCard`. A card with a `slug` links to its tracker page.

Use shadcn/ui for shared interface elements such as cards, badges, form controls, and tables. Reuse components in `src/components/ui/` first. To add a missing primitive, use `pnpm dlx shadcn@latest add <component>` from the project root. `components.json` configures the registry style and import aliases.

Use Tailwind utilities for page layout and component overrides. `src/style.css` defines the site's dark palette through shadcn theme tokens and configures the default font and the 720px mobile variant. The `cn` helper in `src/utils.ts` merges Tailwind classes with caller overrides.

## Development Commands

Run these commands from the project root with Node.js 22.22 or newer and the pnpm version pinned in `package.json`.

- `pnpm install --frozen-lockfile` installs the versions recorded in `pnpm-lock.yaml`.
- `pnpm dev` starts the Vite development server with live updates.
- `pnpm typecheck` checks the application and Vite configuration against `tsconfig.json`.
- `pnpm build` type-checks the project and creates the production site in `dist/`, including bundled assets in `dist/assets/`.
- `pnpm preview` serves the latest production build locally. Rebuild after editing source files to refresh the preview.

Configure the production host to serve `index.html` for client-side routes such as `/trackers/rebirth-planner`, including direct visits and reloads. For subpath hosting, set Vite's `base` to an absolute path such as `/helper/`. The router uses the same base path as the built assets.

## Coding Style

Use two-space indentation, double quotes, and semicolons in TypeScript and TSX. Use PascalCase for React components, such as `CardHeader`, and camelCase for functions and variables. Follow the named-export pattern in `card.tsx` when extending shared components. Match the surrounding formatting; the project has no configured formatter or lint script.

## Testing

The project has no automated test suite, test naming convention, or coverage threshold. Run the production build and open its preview. Open a tracker from its card, reload the tracker URL, and use the site header and browser history to confirm navigation and page titles. For layout changes, check widths on both sides of the 720px breakpoint. For module changes, verify the icon, text, and color on the affected card.

## Commits and Pull Requests

Git history is unavailable in this checkout. Use short, imperative commit subjects such as `Fix tracker card spacing on mobile`. In pull requests, describe the user-visible change, link any related issue, and list the checks performed. Include a screenshot at the affected viewport width for visual changes.
