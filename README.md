# CMF – Calculus and Math Formulas

React + Vite project prepared from the supplied CMF platform source.

## Run locally

1. Install Node.js (LTS).
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the Firebase Web App configuration.
4. Run `npm run dev`.

## Build

Run `npm run build`. The production output is generated in `dist/`.

## Firebase required

This application uses Firebase Authentication and Cloud Firestore. Create a Firebase project, register a Web App, enable Email/Password and Anonymous sign-in providers, create Firestore, and configure secure Firestore rules before public launch. Do not deploy with placeholder Firebase values or permissive test rules.

## GitHub Pages

The Vite base path is configured for the repository name `CMF-website`. After the Firebase configuration and security review, add a GitHub Actions Pages workflow and deploy the `dist` output.

## Important launch checklist

- Replace the placeholder Firebase values with the project's Web App configuration.
- Review Firestore security rules and role assignment. Never allow public users to grant themselves admin privileges.
- Test registration, login, password reset, exams, submissions, results, and admin workflows with separate test accounts.
- Add the official CMF logo and confirm all contact/social links before launch.
