# CST3144 AfterClass - Express Backend

Simple Node.js + Express backend for the CST3144 coursework.

## Live links
- Backend repository: https://github.com/Lvish10/CST3144-Backend
- Render lessons route: https://m01016510-after-school.onrender.com/lessons
- Frontend: https://lvish10.github.io/CST3144/

## Required stack
- Node.js
- Express.js
- Native MongoDB Node.js driver
- MongoDB Atlas
- Render

## Files
- `server.js` - middleware and REST/challenge routes
- `seed.js` - resets coursework data to 10 lessons, 4 teachers, 0 orders
- `export.js` - exports Atlas collections for submission
- `public/images/` - lesson images
- `postman/` - prepared API requests
- `.vscode/launch.json` - Node.js debugger

## Core routes
- `GET /lessons`
- `POST /orders`
- `PUT /lessons/:id`

## Challenge routes
- `GET /search?q=`
- `GET /teachers`
- `GET /teachers/:id/lessons`
- `GET /enrolment/:lessonid`

## Middleware
- request logger middleware
- static image middleware
- missing-image 404 handler

## Local setup
1. Copy `.env.example` to `.env`.
2. Add the real MongoDB Atlas connection string.
3. Run `npm install`.
4. Run `npm start`.

Do not commit `.env` or `node_modules`.

## VS Code search
Search `SECTION` in `server.js`.

Examples:
- `SECTION 3 - LOGGER MIDDLEWARE`
- `SECTION 6 - GET /lessons`
- `SECTION 7 - POST /orders`
- `SECTION 8 - PUT /lessons/:id`
- `SECTION 9 - SEARCH CHALLENGE`
- `SECTION 10 - TEACHERS CHALLENGE`
- `SECTION 12 - ENROLMENT CHALLENGE`

## Database reset warning
`npm run seed` deletes current orders and restores the original coursework dataset. Use only when a reset is intentionally required.
