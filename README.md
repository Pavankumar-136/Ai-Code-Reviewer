# ReviewLab

ReviewLab is a standalone web app for submitting Java code for review and keeping track of the results. It includes a React frontend, a Spring Boot API, and MongoDB storage.

## What you can do

- Create an account and manage your profile.
- Submit Java code in the Monaco editor and choose a review focus.
- Track queued, in-progress, completed, and failed reviews.
- Browse review history and open findings alongside the submitted code.
- View a dedicated error page when an HTTP error occurs.

Reviews can use the mock provider for local development or the Gemini provider for AI-generated feedback. The mock provider returns sample checks and is intended for testing the workflow.

## Requirements

Install the following before starting:

| Tool | Version |
| --- | --- |
| Java JDK | 21 |
| Maven | 3.9 or newer |
| Node.js | 22 LTS or newer |
| MongoDB | Community 7 or newer, or an Atlas database |

Check your installed versions with `java -version`, `mvn -version`, `node --version`, and `npm --version`.

## Run locally

Start MongoDB first. The backend needs a database name in its connection URI. For a local instance, the default is `mongodb://localhost:27017/code_reviewer`.

### 1. Start the backend

From the project root, open a terminal and run

```bash
cd backend
mvn spring-boot:run
```

The API listens on port 8080 by default. Check it at [http://localhost:8080/api/v1/health](http://localhost:8080/api/v1/health). Swagger UI is available at [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html).

The backend reads the optional project-root `.env` file when started from `backend`. It also accepts environment variables from your terminal. The default review provider is `mock`.

### 2. Start the frontend

Open a second terminal from the project root and run

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Keep both terminals running while using the app.

The frontend connects to `http://localhost:8080/api/v1` by default. If your API uses another address, set `VITE_API_BASE_URL` for the frontend.

## Build and test

Run backend tests from the project root

```bash
cd backend
mvn test
```

Build the backend JAR

```bash
mvn package
```

From a separate terminal at the project root, build the frontend

```bash
cd frontend
npm run build
```

The frontend build runs TypeScript checks and creates the production files in `frontend/dist`. Use `npm run preview` to preview that build locally.

## Project structure

```text
backend/
  src/main/java/com/pavan/codereviewer/
    ai/             Review providers
    config/         Application configuration
    controller/     REST endpoints
    dto/            API request and response types
    model/          Data models
    repository/     MongoDB repositories
    service/        Application logic
  src/main/resources/  Application settings
  src/test/         Backend tests
frontend/
  src/api/          API client and status messages
  src/auth/         Session state
  src/components/   Shared UI
  src/pages/        Application pages
  src/styles.css    Shared theme and responsive styles
docs/               Project documentation
```

## Troubleshooting

| Problem | What to check |
| --- | --- |
| MongoDB connection refused | Make sure the database is running and the configured address is correct. |
| Database name must not be empty | Include the database name after the host in the MongoDB URI. |
| `vite` or `tsc` is not recognized | Run `npm install` from the `frontend` directory. |
| Port 5173 is already in use | Stop the other development server before starting Vite. |
| The frontend cannot reach the API | Confirm the backend is running and the frontend API address matches it. |

## Review results

The app currently accepts Java source. Findings are suggestions that should be checked by a developer. The mock provider is useful for trying the interface without an external AI service.
