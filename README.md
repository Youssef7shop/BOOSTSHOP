# Public Social Media Services Shop

A full-stack, production-ready web application for a social media services shop.

## Requirements
- Node.js >= 18
- PostgreSQL database
- Environment variables configured

## Installation
1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure your environment variables.

## PostgreSQL Setup & Database Migrations
1. Ensure your PostgreSQL server is running.
2. In `.env`, set `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, and `SQL_PASSWORD`.
3. To run schema migrations via Drizzle ORM:
   ```bash
   npx drizzle-kit push
   ```
   (Note: in the AI Studio environment, this was run automatically via the Cloud SQL setup.)

## Environment Variables
- `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`: PostgreSQL connection
- `JWT_SECRET`: Used for JSON Web Token signatures
- `ADMIN_SETUP_SECRET`: Secure string needed to hit the initial admin setup endpoint

## Development Commands
- `npm run dev`: Starts the application in development mode (Express server + Vite middleware) with Hot Module Reloading.

## Production Commands
- `npm run build`: Bundles the React frontend and Express backend.
- `npm run start`: Starts the production server from the `dist/` build output.

## Admin Creation
The admin account is created securely via a REST endpoint. Do NOT hardcode the admin password in the frontend.
1. Start the server.
2. Send a POST request to `/api/auth/setup-admin` with the following JSON body:
```json
{
  "secret": "my_setup_secret",
  "username": "admin",
  "email": "admin@example.com",
  "password": "securepassword123"
}
```
This endpoint will create the admin user and automatically seed the database with default services (Instagram followers, TikTok views, etc).

## How to run frontend & backend
This is a full-stack application. `npm run dev` starts the Express backend (which listens for API routes and Socket.IO events) and Vite simultaneously. There is no need to run separate frontend/backend processes.

## Testing the Platform
1. **Registration**: Go to `/register` and create an account.
2. **Login**: Go to `/login` to sign in.
3. **Place an order**: Navigate to "New Order", select a platform (e.g. Instagram) and a service. Type in your target link, set a quantity, and place the order.
4. **Real-time Notifications**: Log into a separate incognito window as the `admin` account and leave the Dashboard open. The moment the user places the order, a Socket.IO event will trigger the bell icon instantly without refreshing.

## Deployment Instructions
- The project is fully compatible with standard containerized environments like Docker or Cloud Run.
- Ensure the `npm run build` step executes before starting the container with `npm run start`.
- Secure your database connection using VPC connectors if required.

## Security Notes
- Passwords are hashed using bcrypt.
- Session tokens use JWT.
- Real-time sockets use token verification.
- Input validation and role-based access control (RBAC) are strictly enforced in `src/api/middleware.ts`.
- Sensitive variables never leave the backend.
