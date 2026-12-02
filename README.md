# CST3144 AfterClass - Express Backend

Simple Node.js + Express backend for the CST3144 coursework.

## Live links
- Backend repository: https://github.com/Lvish10/CST3144-Backend
- Render backend: https://m01016510-after-school.onrender.com
- Render lessons route: https://m01016510-after-school.onrender.com/lessons
- Frontend: https://lvish10.github.io/CST3144/
- Postman collection file: https://github.com/Lvish10/CST3144-Backend/blob/main/postman/CST3144_AfterClass.postman_collection.json

## Required stack
- Node.js
- Express.js
- Native MongoDB Node.js driver
- MongoDB Atlas
- Render

## Files
- `server.js` - middleware, coursework REST routes, challenge routes, extras and detailed logs
- `seed.js` - resets coursework data to 10 lessons, 4 teachers and 0 orders
- `export.js` - exports Atlas collections for submission
- `public/images/` - lesson images
- `postman/` - prepared API requests
- `.vscode/launch.json` - Node.js debugger

## Required REST routes
- `GET /lessons`
- `POST /orders`
- `PUT /lessons/:id`

## Required challenge routes
- `GET /search?q=`
- `GET /teachers`
- `GET /teachers/:id/lessons`
- `GET /enrolment/:lessonid`

## Extra enrolment features
- `GET /my-enrolments?phone=`
- `DELETE /enrolments/:orderId/:lessonId`

These extras do not replace the required enrolment challenge.

## Detailed Render logs
Every request clearly shows:
1. HTTP method and URL
2. relevant Vue method
3. matching Postman request name
4. Atlas database
5. MongoDB collection
6. MongoDB operation
7. result/count
8. response status and duration

Open **Render -> M01016510-after-school -> Logs** while using the frontend or Postman.

## VS Code search
Search `SECTION` in `server.js`.

Important examples:
- `SECTION 4 - REQUIRED LOGGER MIDDLEWARE`
- `SECTION 7 - GET /lessons`
- `SECTION 8 - POST /orders`
- `SECTION 9 - PUT /lessons/:id`
- `SECTION 10 - SEARCH CHALLENGE`
- `SECTION 11 - TEACHERS CHALLENGE`
- `SECTION 13 - ENROLMENT CHALLENGE`
- `SECTION 14 - EXTRA: MY ENROLMENTS`
- `SECTION 15 - EXTRA: DE-ENROL ONE SPACE`

## Local setup
1. Copy `.env.example` to `.env`.
2. Add the real MongoDB Atlas connection string.
3. Run `npm install`.
4. Run `npm start`.

Do not commit `.env` or `node_modules`.

## Database reset warning
`npm run seed` deletes current orders and restores the original dataset. Run it only when a reset is intentionally required.
