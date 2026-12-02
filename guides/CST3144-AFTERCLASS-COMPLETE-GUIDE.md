# CST3144 AfterClass - Complete Technical Guide

> **Last updated:** 2 December 2026

> **Current guide status:** Updated for the latest single-file Vue frontend (`index.html` contains the Vue code), current Express/MongoDB backend, Render Runtime Logs, Postman setup, challenge tasks, enrolment extras, laptop rebuild steps and final submission instructions.

This is my complete technical guide for the CST3144 AfterClass coursework project.

The aim of this guide is not just to list what is in the project. It is written so I can:

- rebuild the project on another laptop;
- understand how the frontend, backend and database connect;
- find parts of the code quickly in VS Code;
- explain the project during the coursework demonstration;
- test the API with Postman;
- understand the Render logs;
- prepare the final submission ZIP correctly.

---

# 1. Project Overview

AfterClass is a small full-stack web application for buying after-school lessons and activities.

The project uses:

- Vue 3 for the frontend;
- native browser `fetch()` for frontend API requests;
- Node.js for the backend runtime;
- Express.js for the REST API;
- the native MongoDB Node.js driver;
- MongoDB Atlas for persistent data;
- GitHub Pages for frontend hosting;
- Render for backend hosting;
- Postman for API testing.

The main flow is:

```text
User
  ↓
GitHub Pages / local Live Server
  ↓
Vue 3
  ↓
fetch()
  ↓
Express.js
  ↓
MongoDB Node.js driver
  ↓
MongoDB Atlas
```

---

# 2. Repositories and Live Links

## Frontend repository

https://github.com/Lvish10/CST3144

## Frontend GitHub Pages

https://lvish10.github.io/CST3144/

## Backend repository

https://github.com/Lvish10/CST3144-Backend

## Render backend

https://m01016510-after-school.onrender.com

## Required Render lessons route

https://m01016510-after-school.onrender.com/lessons

## Postman collection

https://github.com/Lvish10/CST3144-Backend/blob/main/postman/CST3144_AfterClass.postman_collection.json

---

# 3. Current Frontend Structure

The frontend is deliberately simple.

```text
CST3144/
├── .nojekyll
├── .vscode/
│   └── launch.json
├── guides/
│   └── CST3144-AFTERCLASS-COMPLETE-GUIDE.md
├── README.md
├── index.html
└── style.css
```

There is no separate `app.js` anymore.

All Vue code is now inside `index.html`.

I did this because for this coursework it is easier for me to:

- see the HTML and Vue logic together;
- search one file in VS Code;
- follow how an input/button connects to a Vue method;
- explain the code during the demonstration.

---

# 4. Current Backend Structure

```text
CST3144-Backend/
├── .env.example
├── .gitignore
├── .vscode/
│   └── launch.json
├── README.md
├── export.js
├── package.json
├── package-lock.json
├── seed.js
├── server.js
├── postman/
│   ├── CST3144_AfterClass.postman_collection.json
│   ├── CST3144_AfterClass_Local.postman_environment.json
│   ├── CST3144_AfterClass_Render.postman_environment.json
│   └── POSTMAN_SETUP.md
└── public/
    └── images/
        ├── art.svg
        ├── chess.svg
        ├── coding.svg
        ├── drama.svg
        ├── english.svg
        ├── french.svg
        ├── math.svg
        ├── music.svg
        ├── robotics.svg
        └── science.svg
```

---

# 5. How I Find Code Quickly in VS Code

Both the frontend and backend are divided into sections.

I can press:

```text
Ctrl + F
```

and search for:

```text
SECTION
SEARCH
CART
CHECKOUT
TEACHERS
ENROLMENT
MY ENROLMENTS
DE-ENROL
LOGGER
DATABASE
POSTMAN
```

This is useful during the demonstration because I do not need to scroll through the whole file.

---

# 6. Vue 3 Basics Used in the Frontend

Vue 3 is loaded directly from the CDN:

```html
<script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
```

The Vue application is created with:

```javascript
const app = Vue.createApp({
  ...
});

app.mount('#app');
```

## data()

`data()` contains the values Vue watches.

Examples:

- `lessons`
- `cart`
- `teachers`
- `teacherLessons`
- `searchText`
- `sortBy`
- `sortOrder`
- `customerName`
- `customerPhone`
- `showCart`
- `showEnrolments`
- loading flags
- error/success messages

If one of these values changes, Vue can update the page automatically.

## computed

Computed properties calculate values from existing Vue data.

Current examples include:

### sortedLessons

Returns a sorted copy of the lessons array.

### validName

Checks the name using JavaScript regular expressions.

### validPhone

Checks that the phone contains digits only.

### canCheckout

Returns true only when:

- the cart is not empty;
- the name is valid;
- the phone is valid.

### cartTotal

Adds together all prices in the cart.

### myEnrolmentCount

Adds together the quantities loaded from My Enrolments.

## methods

Methods are the actions the application can perform.

Examples:

- `loadLessons()`
- `searchLessons()`
- `addToCart()`
- `removeFromCart()`
- `loadTeachers()`
- `loadTeacherLessons()`
- `loadEnrolment()`
- `checkout()`
- `loadMyEnrolments()`
- `deEnrol()`

## mounted()

`mounted()` runs when Vue has attached to the page.

The project uses it to load:

- lessons;
- teachers.

---

# 7. Vue Directives Used

## v-for

Used to display repeated data.

Example:

```html
v-for="lesson in sortedLessons"
```

This repeats one lesson card for every lesson.

## v-model

Used for two-way form binding.

Examples:

- search input;
- sort dropdown;
- teacher dropdown;
- checkout name;
- checkout phone;
- My Enrolments phone.

## v-if / v-else-if / v-else

Used to switch between:

- lesson page;
- shopping cart;
- My Enrolments.

## :disabled

Used to control buttons.

Examples:

- cart button disabled while cart is empty;
- Add to Cart disabled when lesson space is zero;
- Checkout disabled until name/phone are valid.

## @click

Runs a Vue method when the user clicks a button.

## @input

Used for the search input.

## @change

Used when selecting a teacher.

## @keyup.enter

Allows Enter to trigger search or enrolment lookup.

---

# 8. API Base URL

The frontend automatically chooses between local and hosted backend.

```javascript
const API_BASE_URL =
  (location.hostname === 'localhost' ||
   location.hostname === '127.0.0.1')
    ? 'http://localhost:3000'
    : 'https://m01016510-after-school.onrender.com';
```

So:

## Local

```text
Frontend:
http://127.0.0.1:5500

Backend:
http://localhost:3000
```

## Hosted

```text
Frontend:
GitHub Pages

Backend:
Render
```

The same frontend code therefore works locally and online.

---

# 9. Loading Lessons

When the page starts:

```text
mounted()
  ↓
loadLessons()
  ↓
GET /lessons
  ↓
Express
  ↓
MongoDB lesson collection
  ↓
JSON response
  ↓
this.lessons
  ↓
v-for displays lesson cards
```

The frontend uses native `fetch()`.

---

# 10. Displaying Lessons

Each lesson contains:

- topic/subject;
- location;
- price;
- available space;
- image.

The lesson cards are generated with `v-for`.

The images are not loaded directly from GitHub Pages.

They are requested from the Express backend:

```text
/images/math.svg
/images/science.svg
...
```

This also demonstrates the Express static file middleware.

---

# 11. Sorting

The user can sort by:

- subject/topic;
- location;
- price;
- space.

The user can choose:

- ascending;
- descending.

The computed property `sortedLessons` sorts a copy of the lesson list so the original array is not directly reordered.

---

# 12. Search

The search challenge is implemented in the backend.

The frontend does not simply filter the lessons already loaded in the browser.

Flow:

```text
User types
  ↓
queueSearch()
  ↓
350 ms delay
  ↓
searchLessons()
  ↓
GET /search?q=<text>
  ↓
Express
  ↓
MongoDB lesson collection
  ↓
search topic/location/price/space
  ↓
results returned to Vue
```

The short delay only stops the application from sending a request on every single key press.

The actual search still happens in the backend.

---

# 13. Cart

The shopping cart is temporary frontend state.

Nothing is saved to MongoDB when the user only clicks Add to Cart.

## addToCart()

When one lesson is added:

1. one copy is added to the cart;
2. the displayed available space is reduced by one.

If the same lesson is visible in the normal list and the teacher list, both displayed copies are kept in sync.

## removeFromCart()

When an item is removed:

1. the cart item is removed;
2. one displayed space is restored.

## Cart button

The cart button is disabled when the cart is empty.

When enabled it switches between:

- lesson page;
- cart page.

---

# 14. Checkout Validation

Checkout is part of the cart page.

The checkout button is always shown.

It is only enabled when:

- there is something in the cart;
- the name is valid;
- the phone is valid.

## Name

The name uses a regular expression so it accepts letters/spaces only.

## Phone

The phone uses a regular expression so it accepts digits only.

---

# 15. Checkout Flow

Checkout is where temporary frontend data becomes persistent database data.

The flow is:

```text
Cart
  ↓
checkout()
  ↓
Build quantities
  ↓
POST /orders
  ↓
MongoDB order collection
  ↓
For each lesson:
PUT /lessons/:id
  ↓
MongoDB lesson collection
  ↓
reload lessons from Atlas
```

## Step 1 - Build quantities

If the same lesson is added multiple times, the frontend groups those cart entries into a quantity.

Example:

```text
Mathematics
Mathematics
Science
```

becomes roughly:

```text
Mathematics = 2
Science = 1
```

## Step 2 - POST order

The order contains:

- name;
- phone;
- lesson IDs;
- total number of spaces;
- items with lessonId + quantity.

## Step 3 - PUT final spaces

After the order is saved, the frontend sends the final available space value to:

```text
PUT /lessons/:id
```

## Step 4 - Reload database state

The frontend reloads lessons from the backend so the screen matches Atlas.

---

# 16. MongoDB Atlas

The application uses:

```text
Database:
after_school
```

Collections:

```text
lesson
teacher
order
```

The browser never connects directly to MongoDB Atlas.

Only the Express backend connects to Atlas.

Correct flow:

```text
Vue
  ↓
fetch()
  ↓
Express
  ↓
MongoDB native driver
  ↓
Atlas
```

---

# 17. lesson Collection

A lesson contains fields such as:

```text
_id
topic
location
price
space
image
```

The starting seed data contains 10 lessons.

Each begins with:

```text
space: 5
```

After real orders are placed, the space value changes.

---

# 18. teacher Collection

A teacher contains:

```text
_id
firstName
lastName
lessonIDs
```

`lessonIDs` stores one or more lesson IDs taught by that teacher.

---

# 19. order Collection

An order contains:

```text
_id
name
phone
lessonIDs
numberOfSpaces
items
createdAt
```

The `items` array stores:

```text
lessonId
quantity
```

This makes it possible to calculate purchased enrolment quantities.

---

# 20. Native MongoDB Driver

The backend uses:

```javascript
const { MongoClient, ObjectId } = require('mongodb');
```

Important operations used in the project include:

- `find()`
- `findOne()`
- `insertOne()`
- `updateOne()`
- `findOneAndUpdate()`
- `toArray()`
- `$set`
- `$in`
- `$expr`
- `$regexMatch`

No Mongoose is used.

---

# 21. Express Middleware

Middleware runs before or between routes.

The important middleware in this project includes:

## express.json()

Reads JSON request bodies.

Without this, `req.body` would not contain the JSON sent by Vue/Postman.

## CORS middleware

Allows the frontend to call the backend from a different origin.

Example:

```text
GitHub Pages
        ↓
Render backend
```

## Request logger

Logs every incoming request.

## Static image middleware

Serves lesson images from:

```text
public/images/
```

If an image is not found, a 404 JSON response is returned.

---

# 22. Request Logger

Each request gets a small ID.

Example:

```text
REQ-0001
REQ-0002
REQ-0003
```

This makes one request easier to follow in Render logs.

A request can show:

```text
[REQUEST]
[HTTP]
[ROUTE]
[FRONTEND]
[POSTMAN]
[INPUT]
[DATABASE]
[RESULT]
[SEND]
[RESPONSE]
[TIME]
```

The purpose is to make it clear:

- what request arrived;
- what Vue/Postman action caused it;
- what collection was used;
- what MongoDB operation happened;
- what result was returned.

Phone query values are masked in the logs.

---

# 23. GET /lessons

Route:

```text
GET /lessons
```

Used by:

```text
Vue loadLessons()
Postman GET All Lessons
```

Database:

```text
after_school
  ↓
lesson
```

MongoDB:

```javascript
find({}).toArray()
```

Result:

all lessons returned as JSON.

---

# 24. POST /orders

Route:

```text
POST /orders
```

Used by:

```text
Vue checkout()
Postman POST New Order
```

The backend validates the main order fields, then uses:

```javascript
insertOne(order)
```

on the `order` collection.

---

# 25. PUT /lessons/:id

Route:

```text
PUT /lessons/:id
```

The backend accepts allowed fields such as:

- topic;
- location;
- price;
- space;
- image.

It uses:

```javascript
$set
```

so the supplied value is saved directly.

This is important because the route is not limited to only incrementing or decrementing space.

---

# 26. Search Challenge

Route:

```text
GET /search?q=
```

The backend searches:

- topic;
- location;
- price;
- space.

Text fields use regular expressions.

Numeric values are converted to strings for search.

The search therefore works without the user choosing which field to search.

---

# 27. Teachers Challenge

Routes:

```text
GET /teachers
GET /teachers/:id/lessons
```

Flow:

```text
Select teacher
  ↓
GET /teachers/:id/lessons
  ↓
teacher.findOne()
  ↓
read lessonIDs
  ↓
convert IDs to ObjectId
  ↓
lesson.find({ _id: { $in: ... } })
  ↓
return teacher lessons
```

---

# 28. Enrolment Challenge

Required route:

```text
GET /enrolment/:lessonid
```

Purpose:

return the number of spaces already purchased for one lesson.

The backend finds orders containing the lesson ID, then adds the saved quantities.

This is the actual enrolment challenge route.

---

# 29. Extra - My Enrolments

Route:

```text
GET /my-enrolments?phone=
```

This is an extra feature.

It does not replace:

```text
GET /enrolment/:lessonid
```

Flow:

```text
Phone
  ↓
order.find({ phone })
  ↓
read order.items
  ↓
find matching lessons
  ↓
return readable enrolment details
```

The saved information comes from Atlas.

The project does not use localStorage as the persistent database.

---

# 30. Extra - De-enrol

Route:

```text
DELETE /enrolments/:orderId/:lessonId
```

Flow:

```text
Find order
  ↓
reduce/remove one purchased quantity
  ↓
update order
  ↓
find lesson
  ↓
restore one lesson space
```

This keeps the order and lesson availability consistent.

---

# 31. seed.js

`seed.js` is used only when I intentionally want to reset the database.

It deletes the current:

- lesson;
- order;
- teacher

data and recreates:

- 10 lessons;
- 5 spaces per lesson;
- 4 teachers;
- 0 orders.

Command:

```bash
npm run seed
```

## Warning

This is destructive.

Do not run it casually because it removes existing orders.

---

# 32. Why Fixed IDs Are Used in seed.js

The lesson and teacher IDs are deliberately fixed.

This makes Postman testing easier because variables such as:

```text
lessonId
teacherId
```

continue to work after reseeding.

---

# 33. export.js

`export.js` creates JSON copies of the Atlas collections.

Command:

```bash
npm run export
```

It exports:

```text
lesson.json
order.json
teacher.json
```

These are useful for the final coursework submission.

The export should be run near final submission so the files match the final database state.

---

# 34. Postman

The backend repository contains a Postman collection and two environments.

## Local environment

Uses:

```text
http://localhost:3000
```

## Render environment

Uses:

```text
https://m01016510-after-school.onrender.com
```

---

# 35. Postman Request Groups

## 01 - Core REST Requirements

- GET All Lessons
- POST New Order
- PUT Lesson Space
- PUT Lesson Price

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

---

# 36. Postman Variables

Important variables include:

```text
baseUrl
lessonId
teacherId
phone
orderId
```

The POST New Order request automatically saves the returned `orderId` into the selected Postman environment.

This makes the extra DELETE request easier to test.

---

# 37. Render Hosting

The backend is hosted by Render.

Current service:

```text
M01016510-after-school
```

Render configuration:

```text
Repository:
Lvish10/CST3144-Backend

Branch:
main

Auto Deploy:
yes

Runtime:
Node.js

Build:
npm install

Start:
npm start
```

`npm start` runs:

```text
node server.js
```

---

# 38. Why the Backend Keeps Running When My Laptop Is Off

The hosted backend is not running from my laptop.

The process is:

```text
GitHub backend repository
  ↓
Render clones the code
  ↓
npm install
  ↓
npm start
  ↓
node server.js
  ↓
Express runs on Render's server
```

My laptop is only needed for development/local testing.

The hosted API can therefore continue working when my laptop is off.

---

# 39. Render Auto Deploy

Auto Deploy is enabled.

When a new commit is pushed to the backend `main` branch:

```text
GitHub commit
  ↓
Render detects it
  ↓
new deployment
  ↓
npm install
  ↓
npm start
  ↓
new server version becomes live
```

---

# 40. Render Free Plan Behaviour

The service uses the free Render plan.

A free service can sometimes sleep after inactivity.

This means the first request after a quiet period may take longer while the service wakes up.

That does not mean the backend must be manually started again.

---

# 41. GitHub Pages

The frontend is hosted on GitHub Pages.

GitHub Pages serves static frontend files:

- index.html;
- style.css;
- Vue CDN request.

The browser then calls the Render backend.

---

# 42. Rebuilding the Project on Another Laptop

Install:

1. Visual Studio Code
2. Git
3. Node.js 20+
4. Live Server VS Code extension
5. Postman

Create a working folder:

```bash
mkdir CST3144-Workspace
cd CST3144-Workspace
```

Clone frontend:

```bash
git clone https://github.com/Lvish10/CST3144.git frontend
```

Clone backend:

```bash
git clone https://github.com/Lvish10/CST3144-Backend.git backend
```

---

# 43. Backend Local Setup

Move into the backend:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

This recreates `node_modules`.

Do not copy `node_modules` between computers.

---

# 44. Local .env

Create:

```text
backend/.env
```

based on:

```text
.env.example
```

Example:

```text
PORT=3000
MONGODB_URI=<real Atlas connection string>
DB_NAME=after_school
FRONTEND_ORIGIN=http://127.0.0.1:5500
```

Do not commit the real `.env`.

---

# 45. Starting the Backend Locally

Run:

```bash
npm start
```

Expected local API:

```text
http://localhost:3000
```

Test:

```text
http://localhost:3000/lessons
```

---

# 46. Starting the Frontend Locally

Open:

```text
frontend/index.html
```

with Live Server.

Typical address:

```text
http://127.0.0.1:5500/
```

Because the hostname is local, the frontend automatically uses:

```text
http://localhost:3000
```

as its backend.

---

# 47. VS Code Debugging

The frontend and backend repositories contain `.vscode/launch.json`.

## Backend

The backend debugger can run:

```text
server.js
```

with the local `.env`.

A breakpoint can be placed inside:

```javascript
app.get('/lessons', ...)
```

Then requesting `/lessons` will pause execution there.

## Frontend

The browser debugger can open either:

- local Live Server;
- GitHub Pages.

---

# 48. How I Would Explain One Feature During the Demo

A good explanation pattern is:

1. show the frontend button/input;
2. show the Vue method;
3. show the `fetch()` call;
4. show the Express route;
5. explain the MongoDB collection/operation;
6. show the Render log;
7. show the Postman request if relevant;
8. show the returned result.

Example for lessons:

```text
index.html
  ↓
mounted()
  ↓
loadLessons()
  ↓
fetch('/lessons')
  ↓
Express GET /lessons
  ↓
lesson.find({})
  ↓
JSON returned
  ↓
Vue v-for
```

---

# 49. Assignment Requirement Mapping

## Frontend lesson display

Implemented:

- at least 10 lessons in the starting dataset;
- topic;
- location;
- price;
- space;
- image;
- Vue `v-for`.

## Sorting

Implemented:

- subject/topic;
- location;
- price;
- spaces;
- ascending;
- descending.

## Add to Cart

Implemented:

- button visible;
- disabled at zero spaces;
- one click adds one item;
- displayed availability decreases by one.

## Shopping Cart

Implemented:

- cart disabled while empty;
- separate cart view;
- all selected lessons shown;
- removing an item restores one displayed space.

## Checkout

Implemented:

- checkout is in cart view;
- name validation;
- phone validation;
- button disabled until valid;
- order confirmation shown.

## MongoDB

Implemented:

- lesson collection;
- order collection;
- teacher collection.

## Middleware

Implemented:

- request logger;
- static lesson image middleware;
- missing image error.

## REST

Implemented:

- GET /lessons;
- POST /orders;
- PUT /lessons/:id.

## Fetch

Implemented using native browser `fetch()`.

No Axios is used.

## Search challenge

Backend search implemented.

## Teachers challenge

Teacher data and teacher-to-lesson lookup implemented.

## Enrolment challenge

GET /enrolment/:lessonid implemented.

---

# 50. Extras Versus Required Features

Required enrolment challenge:

```text
GET /enrolment/:lessonid
```

Extras:

```text
GET /my-enrolments?phone=
DELETE /enrolments/:orderId/:lessonId
```

The extras improve the application but are kept clearly separate from the required challenge.

---

# 51. What to Have Open During the Demonstration

Recommended:

1. GitHub Pages frontend
2. Render Logs
3. MongoDB Atlas
4. frontend repository in VS Code
5. backend repository in VS Code
6. Postman
7. frontend GitHub repository
8. backend GitHub repository

---

# 52. Useful Demo Searches in VS Code

Frontend:

```text
SECTION
SEARCH
CART
CHECKOUT
TEACHERS
ENROLMENT
MY ENROLMENTS
DE-ENROL
```

Backend:

```text
SECTION
REQUEST LOGGER
GET /lessons
POST /orders
PUT /lessons/:id
SEARCH
TEACHERS
ENROLMENT
MY ENROLMENTS
DE-ENROL
START SERVER
```

---

# 53. Things I Should Be Able to Explain

## Vue

- What Vue is
- What `Vue.createApp()` does
- What `data()` does
- What a computed property is
- What methods are
- What `mounted()` does
- What `v-for` does
- What `v-model` does
- What `:disabled` means
- What `@click` means

## JavaScript

- arrays;
- objects;
- `map()`;
- `find()`;
- `reduce()`;
- regular expressions;
- async/await;
- Promises;
- try/catch/finally.

## REST

- GET;
- POST;
- PUT;
- DELETE;
- JSON;
- request;
- response;
- HTTP status codes.

## Express

- routes;
- middleware;
- `req`;
- `res`;
- `next()`;
- `express.json()`;
- `express.static()`.

## MongoDB

- database;
- collection;
- document;
- ObjectId;
- MongoClient;
- find;
- findOne;
- insertOne;
- updateOne;
- findOneAndUpdate;
- $set;
- $in.

## Hosting

- GitHub Pages;
- Render;
- MongoDB Atlas;
- why the backend works when the laptop is off;
- why Render can automatically redeploy after a GitHub commit.

---

# 54. Common Demo Questions

## Why do you use fetch?

Because the coursework frontend communicates with the Express REST API using the browser's native Promise-based `fetch()` function.

## Why not Axios?

Because native `fetch()` is used and additional HTTP libraries are not needed.

## Why not Mongoose?

The backend connects with the native MongoDB Node.js driver.

## What does v-for do?

It repeats the lesson/teacher template for each item in an array.

## What does mounted() do?

It runs after Vue has been attached to the page. I use it to load the initial lessons and teachers.

## What is middleware?

Code that runs during the request/response process before the final response is sent.

## Why do you use express.json()?

It parses incoming JSON request bodies so I can access them through `req.body`.

## What is ObjectId?

MongoDB's common identifier type for documents.

## Why use $set in the PUT route?

Because I need to set an allowed lesson field to the value supplied in the request.

## Where is the search performed?

In the backend against MongoDB, not by only filtering the frontend array.

## How is enrolment calculated?

The backend finds orders that contain the lesson and adds the saved purchased quantities.

---

# 55. Troubleshooting

## Frontend says Failed to fetch

Check:

- Render is reachable;
- local backend is running if testing locally;
- CORS origin;
- browser console.

## Local backend will not start

Check:

- `.env`;
- MongoDB URI;
- `npm install`;
- port 3000.

## GitHub Pages seems old

Check:

- latest frontend commit is pushed;
- hard refresh the page;
- Pages deployment finished.

## Images do not load

Test:

```text
/images/math.svg
```

and:

```text
/images/missing.svg
```

## Postman IDs stop working after reset

Use the IDs from the seeded dataset and make sure the correct environment is selected.

---

# 56. Final Database Export

Near submission:

```bash
npm run export
```

Check that the export contains:

```text
lesson.json
order.json
teacher.json
```

These should represent the database state intended for submission.

---

# 57. Submission Instructions

The coursework submission consists of **a single ZIP file**.

The ZIP file must be **no more than 10 MB in size**, and it must contain the following elements:

- The code in **2 folders**, respectively for:
  - the **Vue.js App**;
  - the **Express.js App**.
    - **Do not include the `node_modules` folder**, otherwise the ZIP will be too large.

- A **README file** containing these links:
  - **[Vue.js App]** the link to the GitHub repository;
  - **[Vue.js App]** the link to GitHub Pages where the app can run directly;
  - **[Express.js App]** the link to the GitHub repository;
  - **[Express.js App]** the link to the Render route that returns all lessons.

- **All MongoDB Atlas collections**, including at least the **`lesson`** and **`order`** collections, exported from MongoDB Atlas.
  - MongoDB Compass export guidance:
    https://docs.mongodb.com/compass/current/import-export#export-data-froma-collection

- The **Postman requests** created for the coursework.
  - Postman export guidance:
    https://learning.postman.com/docs/getting-started/importing-and-exporting/exporting-data

- A document declaring the use of AI, following the **"Record and Acknowledgement of GenAI Use"** table in the module handbook.

## Text area when uploading the submission

The text area used when uploading the coursework should include the **same information requested for the README file**.

## Practical submission structure

A clean final package can look like:

```text
CST3144-Submission/
├── Vue-App/
│   ├── index.html
│   ├── style.css
│   ├── README.md
│   └── .nojekyll
├── Express-App/
│   ├── server.js
│   ├── seed.js
│   ├── export.js
│   ├── package.json
│   ├── package-lock.json
│   ├── public/
│   └── postman/
├── Database-Exports/
│   ├── lesson.json
│   ├── order.json
│   └── teacher.json
├── README.md
└── AI-USE-DECLARATION.md
```

Do **not** include:

```text
node_modules/
.env
.git/
passwords
tokens
```

Before creating the final ZIP, make sure the Atlas exports and Postman collection represent the final version of the project.

---

# 58. README and Submission Text Links

The README and the coursework upload text area should contain the same four required links:

- **[Vue.js App] GitHub repository:** https://github.com/Lvish10/CST3144
- **[Vue.js App] GitHub Pages:** https://lvish10.github.io/CST3144/
- **[Express.js App] GitHub repository:** https://github.com/Lvish10/CST3144-Backend
- **[Express.js App] Render lessons route:** https://m01016510-after-school.onrender.com/lessons

---

# 59. AI Use

Any AI use must be declared according to the module handbook/coursework instructions.

The final declaration should accurately describe how AI was actually used.

Do not rely on AI during the demonstration.

The important part is being able to explain and edit the code yourself.

---

# 60. Final Understanding Checklist

Before the demonstration I should personally be able to explain:

- how the page starts;
- how lessons are loaded;
- how sorting works;
- how backend search works;
- how Add to Cart changes Vue state;
- how checkout saves an order;
- how lesson spaces are updated;
- what middleware does;
- where Render logs come from;
- how teachers link to lessons;
- how enrolment is calculated;
- how My Enrolments works;
- how de-enrol changes both order and lesson data;
- how Postman tests the API;
- how Atlas stores the data;
- why the hosted backend keeps running without my laptop;
- how to rebuild the project locally from GitHub.

If I can explain those points comfortably, I understand the main technical flow of the project.
