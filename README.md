# CST3144 AfterClass - Express Backend

This is the Node.js + Express backend for my CST3144 AfterClass coursework.

## Live links
- Backend repository: https://github.com/Lvish10/CST3144-Backend
- Render backend: https://m01016510-after-school.onrender.com
- Render lessons route: https://m01016510-after-school.onrender.com/lessons
- Frontend: https://lvish10.github.io/CST3144/
- Postman collection: https://github.com/Lvish10/CST3144-Backend/blob/main/postman/CST3144_AfterClass.postman_collection.json

## Complete technical guide

The full project guide is kept in the frontend repository:

https://github.com/Lvish10/CST3144/blob/main/guides/CST3144-AFTERCLASS-COMPLETE-GUIDE.md

It covers both repositories, MongoDB Atlas, Render, Postman, local setup, challenge tasks, demo explanation and final submission.

## What is in this repo
- `server.js` - Express middleware and API routes
- `seed.js` - recreates the starting Atlas data
- `export.js` - exports Atlas collections for submission
- `public/images/` - lesson images served by Express
- `postman/` - prepared API requests
- `.vscode/launch.json` - Node debugger

## Main routes
Core:
- `GET /lessons`
- `POST /orders`
- `PUT /lessons/:id`

Challenges:
- `GET /search?q=`
- `GET /teachers`
- `GET /teachers/:id/lessons`
- `GET /enrolment/:lessonid`

Extras:
- `GET /my-enrolments?phone=`
- `DELETE /enrolments/:orderId/:lessonId`

## How I read server.js
The file is split into numbered sections. In VS Code I normally press **Ctrl+F** and search `SECTION` or the route I want.

The comments above each route remind me:
- what calls the route
- which collection it reads/updates
- what MongoDB operation is used
- what the route sends back

The Render logs use the same idea. Each request shows the route, frontend/Postman caller, database/collection, result and response status. That helps me follow a request when explaining the project.

## Local setup
1. Copy `.env.example` to `.env`.
2. Put the real MongoDB Atlas connection string in `.env`.
3. Run `npm install`.
4. Run `npm start`.

Do not commit `.env` or `node_modules`.

## Reset warning
`npm run seed` is destructive. It deletes the current coursework data and recreates the starting 10 lessons, 4 teachers and 0 orders.
