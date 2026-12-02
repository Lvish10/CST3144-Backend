# Postman Setup

Import:

- `CST3144_AfterClass.postman_collection.json`
- `CST3144_AfterClass_Local.postman_environment.json`
- `CST3144_AfterClass_Render.postman_environment.json`

Collection on GitHub:

https://github.com/Lvish10/CST3144-Backend/blob/main/postman/CST3144_AfterClass.postman_collection.json

Use **Local** while `npm start` is running.

Use **Render** for:

https://m01016510-after-school.onrender.com

## 01 - Core REST Requirements

- GET All Lessons
- POST New Order
- PUT Lesson Space
- PUT Lesson Price

The backend logs print these same Postman request names.

## 02 - Challenge Tasks

- Search Lessons
- GET Teachers
- GET Teacher Lessons
- GET Enrolment

## 03 - Static Image Middleware

- GET Valid Image
- GET Missing Image

## 04 - Extra Enrolment Features

- GET My Enrolments
- DELETE One Enrolment

### orderId automation

Run **POST New Order** first.

Its Postman test automatically saves the returned `orderId` into the active environment.

Then **DELETE One Enrolment** can use:

`{{orderId}}`

without manually copying it.

## Reading the Render logs

The backend prints:

- request method and URL
- Vue method that normally calls the route
- matching Postman request
- MongoDB Atlas database
- MongoDB collection
- MongoDB operation
- records/results found
- response status and duration

This makes it easier to follow the full request from frontend/Postman to Express and Atlas.
