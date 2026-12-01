# CampusBook development

- GitHub is the source of truth for this project. For requested code updates, use a temporary checkout outside the Desktop, validate the changes, and commit and push them back to the repository.
- Do not recreate the CampusBook folder inside the user's Desktop Minecraft mod folder. Do not modify unrelated Minecraft files or projects.
- Keep `.env.local`, credentials, dependencies, generated service workers, and build output out of Git. Public configuration is documented in `.env.example`.
- Use `npm ci`, `npm test`, and `npm run build` for relevant frontend changes. The PWA requires the existing Webpack build command.
