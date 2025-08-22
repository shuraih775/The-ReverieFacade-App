# Contributing Guide

We welcome contributions from everyone! Please follow the steps below to ensure a smooth contribution process.

---

## Creating a Pull Request

If you are new to GitHub's contribution workflow, we recommend the following setup:

1. Go to the repository on GitHub and create a fork using the button at the top.

2. Clone the fork into your local workspace.

3. (Recommended): Register the upstream repository as a remote.

   After you clone your forked repo, running the below command:

   ```
   git remote -v
   ```

   will show origin, e.g.

   ```
   origin  git@github.com:{username}/{repo}.git
   ```

   Add upstream remote:

   ```
   git remote add upstream git@github.com:{org}/{repo}.git
   ```

   Fetch it:

   ```
   git fetch upstream main

   ```

   Repoint your main branch:

   ```
   git branch --set-upstream-to=upstream/main main

   ```

   With this setup, you will not need to keep your main branch in the fork in sync with the upstream repo manually.

   ***

## Development Workflow

1. Fork the repository and make the required changes.

2. Run the formatter:

```
npm run fmt

```

> Ensure that formatting changes are committed.

3. Run the linter:

```
npm run lint

```

> No linting errors should occur.

4. Ensure your imports follow this order:

- **builtin**
- **screens**
- **components**
- **assets**
- **types** (builtin + custom)
- rest

Leave one line between each group of imports.

---

## Submitting Your Changes

1. Push your branch to your fork.
2. Open a Pull Request (PR) from your branch into the `main` branch of the upstream repo.
3. Ensure your PR description clearly explains the problem and your solution.

Thank you for contributing!
