# Postman Setup

Import these three files into Postman:

- CST3144_AfterClass.postman_collection.json
- CST3144_AfterClass_Local.postman_environment.json
- CST3144_AfterClass_Render.postman_environment.json

Use the **Local** environment with `npm start`.

Use the **Render** environment for the hosted backend.

## Coursework REST requests
- GET All Lessons
- POST New Order
- PUT Lesson Space
- PUT Lesson Price

## Challenge requests
- Search Lessons
- GET Teachers
- GET Teacher Lessons
- GET Enrolment

## Static middleware
- GET Valid Image -> expected 200
- GET Missing Image -> expected 404

POST and PUT requests change the real Atlas data. Run them deliberately.
