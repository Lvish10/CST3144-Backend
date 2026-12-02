# Evidence Index

## Display lessons
- Frontend: `index.html`, `app.js`
- Backend: `GET /lessons`
- Database: `lesson`
- Hosted: GitHub Pages + Render

## Sorting
- Frontend computed property: `sortedLessons`
- Controls: subject/topic, location, price, spaces; ascending/descending

## Cart
- `addToCart()`
- `removeFromCart()`
- `toggleCart()`

## Checkout
- Frontend validation + `checkout()`
- Backend: `POST /orders`
- Backend: `PUT /lessons/:id`
- Database: `order`, `lesson`

## Search challenge
- Frontend: `searchLessons()`
- Backend: `GET /search?q=`
- Database: `lesson`

## Teachers challenge
- Backend: `GET /teachers`
- Backend: `GET /teachers/:id/lessons`
- Database: `teacher`, `lesson`

## Enrolment challenge
- Backend: `GET /enrolment/:lessonid`
- Database: `order`
- Postman request: GET Enrolment

## Middleware
- Request logger in `server.js`
- Static image middleware in `server.js`
- Render Runtime Logs
- `GET /images/:filename`

## Postman
- `postman/CST3144_AfterClass.postman_collection.json`
- Local and Render environments
- `POSTMAN_SETUP.md`
