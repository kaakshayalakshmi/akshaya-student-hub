# Akshaya's Student Hub

A sample React project created to explore TypeScript, client-side routing, and data storage.

## Features

- **TypeScript:** TSX components with typed props using interfaces.
- **React Router:** Separate URLs for the dashboard, student list, student profiles, and other screens.
- **Data storage:** A json-server fake API that saves student records in a JSON file.

## Run locally

You need Node.js 20.19 or newer, or 22.12 or newer.

1. Download or clone this repository.
2. Open a terminal in the repository folder.
3. Run:

   ```bash
   node akshaya-student-hub.mjs
   ```

4. Open the localhost address printed in the terminal, usually
   `http://localhost:5173`.

The first run installs dependencies and creates a project folder containing the TSX source files. Keep the terminal open while using the app.

## Routes

- `/` — Dashboard
- `/students` — Student list
- `/students/new` — Add a student
- `/students/1` — Example student profile
- `/about` — Project explanation

## Note

This is a learning example. The local fake API does not include authentication, so it should not be exposed publicly.
