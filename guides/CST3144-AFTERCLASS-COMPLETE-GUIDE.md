# AfterClass - Complete Technical Guide

> CST3144 Full Stack Development - current project guide  
> Updated to match the **current frontend and backend repositories**, not the older app.js / SSE version.

This guide is intentionally detailed. It is meant to help me understand the project, rebuild it on another laptop, find code quickly in VS Code, explain the system during the demonstration, test it with Postman, and prepare the final submission correctly.

---

# Contents

1. What this guide is based on
2. Project links and local vs hosted
3. Complete architecture
4. Current folders and important files
5. Reading index.html from top to bottom
6. Vue 3, reactivity and directives
7. Every current reactive state variable
8. Every current computed property
9. Every current frontend method
10. Search, debounce and backend search
11. Cart, availability and checkout
12. Teachers, enrolment, My Enrolments and de-enrolment
13. CSS and responsive layout
14. JavaScript, Promises, async/await and fetch
15. Node.js, npm and package files
16. Express, requests, responses and middleware order
17. Every current API route
18. CORS and environment variables
19. MongoDB Atlas and the native driver
20. The lesson, teacher and order collections
21. MongoDB operations used in plain English
22. Seed and export scripts
23. Render Runtime Logs and request tracing
24. Postman files, environments and requests
25. Postman variables and safe testing
26. Git, GitHub and the two repositories
27. Daily Git workflow
28. Render and GitHub Pages deployment
29. VS Code debugging
30. Local setup and moving to a laptop
31. Troubleshooting and error flows
32. Complete user-flow index
33. Coursework requirement audit
34. Code quality and security notes
35. Final test matrix and evidence checklist
36. Beginner glossary
37. Final submission checklist and source snapshot

---

# 1. What this guide is based on

The original Complete Technical Guide was a large handbook that documented the project in depth. It contained method-by-method explanations, Vue state tables, route flows, Postman, deployment, troubleshooting, audit tables and a final checklist.

The old guide is useful as a **reference for depth and structure**, but parts of it are now outdated because the project changed.

## Old items that are no longer current

The current project **does not** use:

- a separate frontend JavaScript file;
- older documentation folders;
- the older shared workspace/support folder;
- the older multi-root workspace helper;
- custom browser-streamed backend logs;
- a custom live-log page;
- a custom log-stream endpoint;
- client-event logging.

The current project uses:

- a single frontend `index.html` containing HTML + Vue code;
- `style.css`;
- Render Runtime Logs only;
- the required coursework routes;
- the three challenge tasks;
- My Enrolments and De-enrol as clearly marked extras.

This guide is therefore the updated replacement for the old technical guide.

---

# 2. Project links and local vs hosted

| Part | Local development | Hosted |
|---|---|---|
| Frontend | `http://127.0.0.1:5500/` with Live Server | https://lvish10.github.io/CST3144/ |
| Backend | `http://localhost:3000` | https://m01016510-after-school.onrender.com |
| Database | MongoDB Atlas `after_school` | Same Atlas database |
| Frontend repo | local clone of `Lvish10/CST3144` | https://github.com/Lvish10/CST3144 |
| Backend repo | local clone of `Lvish10/CST3144-Backend` | https://github.com/Lvish10/CST3144-Backend |

Required Render lessons route:

https://m01016510-after-school.onrender.com/lessons

Important: running the backend locally does **not** create a separate database. If the local `.env` points to the same Atlas database, local POST/PUT/DELETE operations affect the same cloud data used by the hosted application.

---

# 3. Complete architecture

```text
User
 |
 v
GitHub Pages or Live Server
 |
 v
index.html
 |
 v
Vue 3
 |
 | native fetch()
 v
Express REST API
 |
 | native MongoDB Node.js driver
 v
MongoDB Atlas
 |
 +--> lesson
 +--> teacher
 `--> order
```

## What each layer does

| Layer | Purpose |
|---|---|
| HTML | Page structure |
| CSS | Layout and appearance |
| Vue 3 | Reactive UI, forms, repeated cards, state |
| fetch() | Sends HTTP requests from browser to API |
| Node.js | Runs backend JavaScript |
| Express | Middleware + REST routes |
| MongoDB driver | JavaScript connection to Atlas |
| MongoDB Atlas | Persistent lesson/teacher/order data |
| GitHub Pages | Hosts static frontend |
| Render | Hosts Node/Express backend |
| Postman | Tests API routes directly |

---

# 4. Current folders and important files

## Frontend

```text
CST3144/
|-- .nojekyll
|-- .vscode/
|   `-- launch.json
|-- guides/
|   `-- CST3144-AFTERCLASS-COMPLETE-GUIDE.md
|-- README.md
|-- index.html
`-- style.css
```

## Backend

```text
CST3144-Backend/
|-- .env.example
|-- .gitignore
|-- .vscode/
|   `-- launch.json
|-- guides/
|   `-- CST3144-AFTERCLASS-COMPLETE-GUIDE.md
|-- README.md
|-- export.js
|-- package.json
|-- package-lock.json
|-- seed.js
|-- server.js
|-- postman/
|   |-- CST3144_AfterClass.postman_collection.json
|   |-- CST3144_AfterClass_Local.postman_environment.json
|   |-- CST3144_AfterClass_Render.postman_environment.json
|   `-- POSTMAN_SETUP.md
`-- public/
    `-- images/
        |-- art.svg
        |-- chess.svg
        |-- coding.svg
        |-- drama.svg
        |-- english.svg
        |-- french.svg
        |-- math.svg
        |-- music.svg
        |-- robotics.svg
        `-- science.svg
```

## File purpose table

| File | Purpose | Used when |
|---|---|---|
| `index.html` | HTML template + all Vue application logic | Browser opens frontend |
| `style.css` | Page styling and responsive layout | Browser renders UI |
| `server.js` | Express server, middleware and routes | `npm start` / Render |
| `seed.js` | Rebuilds starting coursework dataset | Only intentional reset |
| `export.js` | Exports Atlas collections to JSON | Final submission |
| `package.json` | Scripts, Node version and dependencies | npm |
| `.env.example` | Safe environment template | Local setup |
| `public/images/` | Lesson images | Express static middleware |
| `postman/` | Collection + environments | API testing |
| `.vscode/launch.json` | Debugging configuration | VS Code Run and Debug |

---

# 5. Reading index.html from top to bottom

The frontend is now deliberately one main file.

## Head

The page contains:

- UTF-8 charset;
- viewport for responsive layout;
- page title;
- link to `style.css`;
- Vue 3 CDN script.

Vue is loaded with:

```html
<script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
```

There is no bundler and no npm build step for the frontend.

## Main Vue element

```html
<div id="app" v-cloak>
```

Vue later mounts to `#app`.

`v-cloak` hides unprocessed template expressions until Vue mounts.

## Main page areas

The HTML is organised into:

1. Header
2. Main lesson page
3. Search and sort controls
4. Lesson cards
5. Teachers section
6. Shopping cart / checkout
7. My Enrolments
8. Vue application script

The Vue script is now at the bottom of the same `index.html`.

That means the old reference to:

```html
<script src="app.js"></script>
```

is obsolete.

---

# 6. Vue 3, reactivity and directives

## Vue.createApp()

Creates the Vue application definition.

```javascript
const app = Vue.createApp({
  data() {},
  computed: {},
  methods: {},
  mounted() {}
});
```

## app.mount()

```javascript
app.mount('#app');
```

Connects Vue to the real HTML element.

## data()

Returns reactive state.

When a watched value changes, Vue updates affected parts of the page.

## computed

Used for values derived from other state.

Examples:

- sorted lesson list;
- validation;
- cart total.

## methods

Functions called by buttons, events, lifecycle code or other methods.

## mounted()

Runs after Vue mounts.

The app uses it to load lessons and teachers.

## Directives used

| Directive | Meaning | Example use |
|---|---|---|
| `v-for` | repeat template | lesson cards |
| `v-if` | conditional DOM | page views |
| `v-else-if` | second conditional branch | cart |
| `v-else` | final branch | enrolments |
| `v-model` | two-way input binding | forms/selects |
| `:src` | dynamic attribute | image URL |
| `:disabled` | dynamic disabled state | cart/checkout/add |
| `@click` | click event | buttons |
| `@input` | input event | real-time search |
| `@change` | select change | teacher |
| `@keyup.enter` | Enter key event | search/lookups |
| `v-cloak` | hide until Vue mounts | app root |

---

# 7. Every current reactive state variable

| Variable | Initial type/value | Purpose |
|---|---|---|
| `lessons` | `[]` | Current catalogue/search results |
| `cart` | `[]` | One entry per selected lesson space |
| `teachers` | `[]` | Teacher documents |
| `teacherLessons` | `[]` | Lessons for selected teacher |
| `enrolment` | `{}` | Purchased-space totals by lesson ID |
| `myEnrolments` | `[]` | Atlas-backed active enrolments |
| `enrolmentLookupPhone` | `''` | Phone used for My Enrolments |
| `searchText` | `''` | Search text |
| `sortBy` | `'topic'` | Current sort attribute |
| `sortOrder` | `'asc'` | Sort direction |
| `selectedTeacherId` | `''` | Selected teacher |
| `customerName` | `''` | Checkout name |
| `customerPhone` | `''` | Checkout phone |
| `showCart` | `false` | Whether cart page is shown |
| `showEnrolments` | `false` | Whether My Enrolments is shown |
| `loading` | `false` | Lesson/search request state |
| `teacherLoading` | `false` | Teacher lesson request state |
| `submitting` | `false` | Checkout request state |
| `enrolmentLoading` | `false` | My Enrolments request state |
| `deEnrolling` | `false` | Delete request state |
| `errorMessage` | `''` | General error |
| `teacherError` | `''` | Teacher-specific error |
| `confirmationMessage` | `''` | Successful checkout message |
| `enrolmentMessage` | `''` | Enrolment lookup/de-enrol message |
| `searchTimer` | `null` | Search debounce timer |

Important: old variables such as `lessonCache`, `lessonRequest`, `teacherRequest`, `pendingCheckout` and `enrolmentsLoaded` belonged to the older version and are no longer part of the current simplified frontend.

---

# 8. Every current computed property

## sortedLessons

Inputs:

- `lessons`
- `sortBy`
- `sortOrder`

Returns a sorted copy of the current lesson results.

It lowercases strings before comparison so text sorting is consistent.

## validName

Checks:

```javascript
/^[A-Za-z ]+$/
```

The value must contain letters/spaces and cannot be empty.

## validPhone

Checks:

```javascript
/^\d+$/
```

The value must contain numbers only and cannot be empty.

## canCheckout

True only when:

- cart has at least one item;
- name is valid;
- phone is valid.

## cartTotal

Uses `reduce()` to add lesson prices.

## myEnrolmentCount

Adds the active quantities returned by My Enrolments.

---

# 9. Every current frontend method

## imageUrl(filename)

Builds:

```text
<backend>/images/<filename>
```

Used by lesson images.

## loadLessons()

Purpose:

- GET all lessons;
- store JSON in `lessons`.

Flow:

```text
loadLessons()
 -> GET /lessons
 -> Express
 -> lesson collection
 -> JSON
 -> this.lessons
```

## queueSearch()

Cancels the previous timer and starts a new 350 ms timer.

This is a debounce.

It reduces unnecessary search requests while typing.

## searchLessons()

If search is empty, calls `loadLessons()`.

Otherwise calls:

```text
GET /search?q=<encoded search text>
```

The backend performs the search.

## clearSearch()

- clears search text;
- clears timer;
- reloads all lessons.

## addToCart(lesson)

- refuses when space is 0;
- copies the lesson into `cart`;
- reduces the displayed space by one.

## removeFromCart(index)

- finds the removed cart item;
- restores one displayed space;
- removes it from the array;
- closes cart if it becomes empty.

## changeDisplayedSpace(lessonId, amount)

The same lesson may appear in:

- main lesson results;
- teacher lesson results.

This method keeps both visible copies consistent.

## toggleCart()

Switches cart visibility.

Also closes My Enrolments.

## loadTeachers()

Calls:

```text
GET /teachers
```

Stores response in `teachers`.

## loadTeacherLessons()

Calls:

```text
GET /teachers/:id/lessons
```

Stores linked lessons in `teacherLessons`.

## loadEnrolment(lessonId)

Calls:

```text
GET /enrolment/:lessonid
```

Stores returned enrolment number in the `enrolment` object.

## checkout()

Main save flow.

1. validates state;
2. groups cart items into quantities;
3. builds order object;
4. POSTs order;
5. PUTs final lesson spaces;
6. reloads lessons;
7. reloads teacher lessons when needed;
8. loads My Enrolments using checkout phone;
9. shows enrolment page.

## toggleEnrolments()

Switches My Enrolments page.

## loadMyEnrolments()

Validates the phone as digits.

Calls:

```text
GET /my-enrolments?phone=<phone>
```

Stores response in `myEnrolments`.

## deEnrol(item)

Calls:

```text
DELETE /enrolments/:orderId/:lessonId
```

Then reloads:

- My Enrolments;
- lessons;
- teacher lessons if selected;
- enrolment total.

---

# 10. Search, debounce and backend search

The coursework requires search to work without the user selecting a field.

The current implementation searches:

- topic;
- location;
- price;
- availability/space.

## Frontend

```text
input
 -> queueSearch()
 -> 350 ms timer
 -> searchLessons()
 -> fetch()
```

## Backend

```text
GET /search?q=
 -> lesson collection
 -> $or
 -> topic regex
 -> location regex
 -> price converted to string
 -> space converted to string
```

The search is therefore backend-based rather than simply filtering `this.lessons` in Vue.

---

# 11. Cart, availability and checkout

## Add to Cart

The button:

- remains visible;
- is disabled when space <= 0.

One click adds one selected space.

## Temporary availability

Before checkout, space changes are only UI state.

If the user removes the cart item, space is restored on screen.

## Persistent availability

The persistent Atlas space changes only during checkout, through:

```text
PUT /lessons/:id
```

## Checkout order

```text
Vue cart
 -> build quantities
 -> POST /orders
 -> save order
 -> PUT lesson spaces
 -> reload Atlas data
```

---

# 12. Teachers, enrolment, My Enrolments and de-enrolment

## Teachers challenge

Teacher documents contain:

- firstName;
- lastName;
- lessonIDs.

When selected:

```text
teacher ID
 -> GET /teachers/:id/lessons
 -> teacher.findOne()
 -> lessonIDs
 -> lesson.find({_id: {$in: ...}})
```

## Enrolment challenge

Required route:

```text
GET /enrolment/:lessonid
```

It calculates purchased spaces by looking through order documents.

## My Enrolments - extra

```text
GET /my-enrolments?phone=
```

Looks up orders by phone, then resolves lesson details.

## De-enrol - extra

```text
DELETE /enrolments/:orderId/:lessonId
```

It:

1. reduces/removes one ordered quantity;
2. updates the order;
3. restores one lesson space.

These extras do not replace the required `/enrolment/:lessonid` challenge route.

---

# 13. CSS and responsive layout

The frontend keeps CSS in `style.css`.

Important techniques:

- CSS custom property through `:root`;
- `box-sizing: border-box`;
- Flexbox for header/control rows;
- CSS Grid for lesson cards;
- responsive `repeat(auto-fit, minmax(...))`;
- media query for small screens;
- disabled button styling;
- success/error colour classes;
- `[v-cloak]` hiding before Vue mounts.

The CSS is intentionally simple and does not depend on Bootstrap or another CSS framework.

---

# 14. JavaScript, Promises, async/await and fetch

## fetch()

Browser API returning a Promise.

Example pattern:

```javascript
const response = await fetch(url);

if (!response.ok) {
  throw new Error('...');
}

const data = await response.json();
```

## async

Marks a function that returns a Promise.

## await

Pauses that async function until a Promise settles.

## try / catch / finally

- `try`: request logic;
- `catch`: handle error;
- `finally`: reset loading state.

## Important JavaScript methods used

- `sort()`
- `find()`
- `reduce()`
- `forEach()`
- `map()`
- `Object.keys()`
- `Object.entries()`
- `encodeURIComponent()`
- `setTimeout()`
- `clearTimeout()`

---

# 15. Node.js, npm and package files

Backend package:

```text
cst3144-after-school-api
```

Scripts:

```json
"start": "node server.js",
"seed": "node seed.js",
"export": "node export.js"
```

Dependencies:

- `express`
- `mongodb`
- `dotenv`

Node engine:

```text
>=20
```

## package.json

Human-readable project configuration.

## package-lock.json

Records the exact dependency tree used by npm.

## node_modules

Generated by:

```bash
npm install
```

It must not be included in the final coursework ZIP.

---

# 16. Express, requests, responses and middleware order

Current high-level order:

```text
dotenv
 -> imports
 -> app + MongoClient
 -> logging helpers
 -> express.json()
 -> CORS
 -> request logger
 -> static /images
 -> missing-image handler
 -> routes
 -> start()
```

## req

Incoming request.

Examples:

- `req.params.id`
- `req.query.q`
- `req.body`
- `req.method`
- `req.originalUrl`

## res

Outgoing response.

Examples:

- `res.json()`
- `res.status(...).json()`
- `res.sendStatus()`

## next()

Passes control to the next middleware/route.

---

# 17. Every current API route

| Method | Route | Main purpose | Atlas collection |
|---|---|---|---|
| GET | `/` | API status | none |
| GET | `/lessons` | all lessons | lesson |
| POST | `/orders` | save order | order |
| PUT | `/lessons/:id` | set lesson attributes | lesson |
| GET | `/search?q=` | backend search | lesson |
| GET | `/teachers` | all teachers | teacher |
| GET | `/teachers/:id/lessons` | lessons taught by teacher | teacher + lesson |
| GET | `/enrolment/:lessonid` | purchased slots | order |
| GET | `/my-enrolments?phone=` | active user enrolments | order + lesson |
| DELETE | `/enrolments/:orderId/:lessonId` | remove one slot + restore space | order + lesson |
| GET | `/images/:filename` | static lesson image | filesystem |

## GET /lessons

MongoDB:

```javascript
db.collection('lesson').find({}).toArray()
```

## POST /orders

MongoDB:

```javascript
db.collection('order').insertOne(order)
```

## PUT /lessons/:id

Uses:

```javascript
$set
```

This matters because the route can set an allowed attribute to an arbitrary supplied value, not only increment/decrement.

---

# 18. CORS and environment variables

## express.json()

Allows JSON request bodies.

## CORS

The frontend and backend use different origins.

The backend sets:

- Access-Control-Allow-Origin
- Access-Control-Allow-Headers
- Access-Control-Allow-Methods

It also handles OPTIONS preflight requests.

## Environment values

Local `.env` should contain values such as:

```text
PORT=3000
MONGODB_URI=<real Atlas URI>
DB_NAME=after_school
FRONTEND_ORIGIN=http://127.0.0.1:5500
```

Never commit the real `.env`.

---

# 19. MongoDB Atlas and the native driver

Backend import:

```javascript
const { MongoClient, ObjectId } = require('mongodb');
```

Connection:

```javascript
const client = new MongoClient(process.env.MONGODB_URI);
```

The app waits for Atlas connection before listening for HTTP traffic.

The coursework requires the native driver, so Mongoose is not used.

---

# 20. The lesson, teacher and order collections

## lesson

Minimum/current fields:

- `_id`
- `topic`
- `location`
- `price`
- `space`
- `image`

## teacher

Fields:

- `_id`
- `firstName`
- `lastName`
- `lessonIDs`

## order

Fields:

- `_id`
- `name`
- `phone`
- `lessonIDs`
- `numberOfSpaces`
- `items`
- `createdAt`

Each `items` element stores:

- `lessonId`
- `quantity`

---

# 21. MongoDB operations used in plain English

| Operation | Meaning in this project |
|---|---|
| `find({})` | get many documents |
| `findOne({...})` | get one document |
| `insertOne(order)` | save one order |
| `updateOne(...)` | change one saved document |
| `findOneAndUpdate(...)` | update and return lesson |
| `toArray()` | convert Mongo cursor into JS array |
| `$set` | set fields to supplied values |
| `$in` | match any ID in a list |
| `$or` | match any search condition |
| `$regex` | case-insensitive text matching |
| `$expr` | use expressions in query |
| `$toString` | convert numbers for search |
| `$regexMatch` | search converted numeric values |

---

# 22. Seed and export scripts

## seed.js

Purpose:

reset to a known starting dataset.

It deletes current:

- lesson;
- teacher;
- order

and recreates:

- 10 lessons;
- 5 spaces per lesson;
- 4 teachers;
- 0 orders.

Command:

```bash
npm run seed
```

WARNING: destructive.

## Fixed IDs

Fixed lesson/teacher IDs make Postman variables predictable after a reset.

## export.js

Command:

```bash
npm run export
```

Exports:

- `lesson.json`
- `order.json`
- `teacher.json`

The export should be created near final submission so it reflects the intended final Atlas state.

---

# 23. Render Runtime Logs and request tracing

An older version had additional browser-streamed/client-event logging.

That has been removed.

The current project uses **Render Runtime Logs only**, which is also the evidence the coursework demonstration asks for.

## Request logger

Every request gets a small ID:

```text
REQ-0001
REQ-0002
...
```

The logger can show labels such as:

- REQUEST
- HTTP
- ROUTE
- FRONTEND
- POSTMAN
- INPUT
- DATABASE
- RESULT
- SEND
- RESPONSE
- TIME
- ERROR

## Example flow

```text
[REQ-0004] [HTTP] Method: GET
[REQ-0004] [HTTP] URL: /search?q=math
[REQ-0004] [ROUTE] GET /search?q=
[REQ-0004] [FRONTEND] Called by Vue searchLessons().
[REQ-0004] [POSTMAN] 02 Challenges -> Search Lessons
[REQ-0004] [DATABASE] Collection: lesson
[REQ-0004] [RESULT] Search returned 1 lesson(s).
[REQ-0004] [RESPONSE] HTTP status: 200
```

Phone values are masked in logs.

---

# 24. Postman files, environments and requests

Backend `postman/` contains:

- collection;
- Local environment;
- Render environment;
- setup instructions.

## Local environment

```text
baseUrl = http://localhost:3000
```

## Render environment

```text
baseUrl = https://m01016510-after-school.onrender.com
```

## Request groups

### 01 - Core REST Requirements

- GET All Lessons
- POST New Order
- PUT Lesson Space
- PUT Lesson Price

### 02 - Challenge Tasks

- Search Lessons
- GET Teachers
- GET Teacher Lessons
- GET Enrolment

### 03 - Static Image Middleware

- GET Valid Image
- GET Missing Image

### 04 - Extra Enrolment Features

- GET My Enrolments
- DELETE One Enrolment

---

# 25. Postman variables and safe testing

Variables:

- `baseUrl`
- `lessonId`
- `teacherId`
- `phone`
- `orderId`

The POST New Order request stores the returned `orderId` into the selected environment.

Important: POST, PUT and DELETE can change the real Atlas database.

Use them deliberately.

---

# 26. Git, GitHub and the two repositories

There are two repositories because the coursework requires separate Vue and Express repositories.

Frontend:

https://github.com/Lvish10/CST3144

Backend:

https://github.com/Lvish10/CST3144-Backend

Each repository has far more than the required minimum of 10 commits.

Do not create a parent Git repository around both clones.

---

# 27. Daily Git workflow

Typical safe workflow:

```bash
git status
git pull
git add .
git commit -m "Explain the change"
git push
```

Useful:

```bash
git log --oneline --decorate -10
```

Avoid casual use of:

- `git reset --hard`;
- `git clean -fd`;
- force pushes.

---

# 28. Render and GitHub Pages deployment

## GitHub Pages

Hosts the static frontend.

It serves:

- `index.html`;
- `style.css`;
- Vue CDN request.

## Render

Backend service:

```text
M01016510-after-school
```

Current deployment pattern:

```text
GitHub backend main
 -> Render Auto Deploy
 -> npm install
 -> npm start
 -> node server.js
```

This is why the backend continues running when the laptop is off.

Free Render services can sleep after inactivity, so the first request can take longer.

---

# 29. VS Code debugging

Both repos include `.vscode/launch.json`.

## Backend breakpoint example

Place a breakpoint inside:

```javascript
app.get('/lessons', ...)
```

Then request:

```text
http://localhost:3000/lessons
```

VS Code can pause execution and let me inspect:

- `req`;
- `res`;
- variables;
- MongoDB results.

## Frontend

Use browser debugging with the local Live Server or hosted page.

---

# 30. Local setup and moving to a laptop

Install:

1. Visual Studio Code
2. Git
3. Node.js 20+
4. Live Server extension
5. Postman

Create workspace:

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

Backend:

```bash
cd backend
npm install
```

Create `.env`.

Start:

```bash
npm start
```

Frontend:

open `frontend/index.html` with Live Server.

The page automatically chooses localhost because the hostname is `localhost` or `127.0.0.1`.

---

# 31. Troubleshooting and error flows

## Frontend: Failed to fetch

Check:

- local backend running;
- Render reachable;
- correct API base URL;
- CORS;
- browser console.

## Backend will not start

Check:

- `.env`;
- Atlas URI;
- `npm install`;
- Node version;
- port 3000.

## MongoDB error

Check:

- URI;
- Atlas network access;
- credentials;
- database name.

## Image 404

Test:

```text
/images/math.svg
/images/missing.svg
```

## GitHub Pages old content

Check:

- latest commit;
- Pages deployment;
- hard refresh.

## Render first request slow

Likely free-instance wake-up.

---

# 32. Complete user-flow index

## Initial page load

```text
index.html
 -> Vue mount
 -> mounted()
 -> loadLessons()
 -> loadTeachers()
```

## Search

```text
input
 -> queueSearch()
 -> searchLessons()
 -> GET /search
 -> MongoDB
 -> lesson results
```

## Add to Cart

```text
button
 -> addToCart()
 -> cart push
 -> displayed space -1
```

## Checkout

```text
valid cart
 -> checkout()
 -> POST /orders
 -> PUT /lessons/:id
 -> reload
 -> My Enrolments
```

## Teacher

```text
select teacher
 -> loadTeacherLessons()
 -> GET /teachers/:id/lessons
```

## Enrolment challenge

```text
View Enrolment
 -> GET /enrolment/:lessonid
 -> sum purchased slots
```

## My Enrolments

```text
phone
 -> GET /my-enrolments
 -> order lookup
 -> lesson lookup
```

## De-enrol

```text
button
 -> DELETE /enrolments/:orderId/:lessonId
 -> update order
 -> restore lesson space
 -> reload
```

---

# 33. Coursework requirement audit

The official coursework has:

- Core Functionality: 60%
- Challenge Tasks: 20%
- Demonstration: 20%

## Core functionality

| Criterion | Marks | Current project |
|---|---:|---|
| Display list of lessons | 7% | Implemented |
| Sort | 8% | Implemented |
| Add to Cart | 5% | Implemented |
| Shopping Cart | 5% | Implemented |
| Checkout | 6% | Implemented |
| MongoDB collections | 8% | Implemented |
| Middleware | 8% | Implemented |
| REST API | 7% | Implemented |
| Frontend fetch functions | 6% | Implemented |

### Display List

Current implementation provides:

- at least 10 seeded lessons;
- 5 starting spaces each;
- topic;
- location;
- price;
- spaces;
- image;
- Vue `v-for`.

### Sort

Supports:

- subject/topic;
- location;
- price;
- spaces;
- ascending;
- descending.

### Add to Cart

- button always visible;
- disabled at zero;
- one click = one cart space;
- displayed space reduces.

### Shopping Cart

- cart disabled while empty;
- separate cart page;
- shows all items;
- remove restores one displayed space.

### Checkout

- in cart page;
- button visible;
- enabled only after valid name + phone;
- JavaScript regex validation;
- confirmation shown.

### MongoDB

- `lesson`;
- `order`;
- extra `teacher`.

### Middleware

- request logger;
- static image middleware;
- image-not-found error.

### REST API

- GET `/lessons`;
- POST order;
- PUT lesson using `$set`.

### Fetch

- GET lessons;
- POST order;
- PUT lesson.

## Challenge tasks - 20%

| Challenge | Marks | Current project |
|---|---:|---|
| Search | 6% | Backend REST search |
| Teachers | 8% | Teacher data + linked lessons |
| Enrolment | 6% | GET /enrolment/:lessonid |

## Demonstration - 20%

Prepare to show:

- frontend functionality: 5%;
- Render logger output: 3%;
- Postman GET/POST/PUT: 5%;
- answer 5-10 code questions: 7%;
- explain completed challenges.

---

# 34. Code quality and security notes

## Good current choices

- no database credentials in frontend;
- `.env` ignored;
- phone masked in logs;
- native MongoDB driver;
- native fetch;
- clear comments and searchable sections;
- allowed-field list for PUT;
- basic server validation;
- regex escaping in search;
- ObjectId conversion handled in server.

## Important limitation

My Enrolments uses a phone number as a lookup key.

That is acceptable as a coursework extra, but it is **not authentication** and would not be enough for a real production booking system.

## Another limitation

Checkout POST and lesson PUTs are separate requests.

A production system would normally use stronger transactional/concurrency controls.

For this module the implementation is intentionally simple and explainable.

---

# 35. Final test matrix and evidence checklist

Before submission/demo, manually verify:

| Test | Expected |
|---|---|
| GitHub Pages opens | lesson UI loads |
| 10 lessons visible in clean seed | yes |
| sort all four fields | works |
| asc/desc | works |
| Add to Cart | space reduces |
| space 0 | button disabled |
| cart toggle | works |
| remove | restores display |
| invalid name | checkout disabled |
| invalid phone | checkout disabled |
| valid checkout | order saved + confirmation |
| GET /lessons Postman | 200 JSON |
| POST order Postman | 201 |
| PUT lesson Postman | updated field |
| search | backend results |
| teachers | linked lessons |
| enrolment | number returned |
| valid image | 200 |
| missing image | 404 |
| My Enrolments | Atlas data shown |
| de-enrol | order decreases + space restored |
| Render Logs | logger output visible |
| Atlas | lesson/order/teacher collections visible |

Do not claim a test has passed simply because code exists. Run the final manual demonstration before submission.

---

# 36. Beginner glossary

| Term | Simple meaning |
|---|---|
| Frontend | code running in browser |
| Backend | server-side code |
| API | interface the frontend calls |
| REST | HTTP route style using methods/URLs |
| GET | retrieve |
| POST | create/save |
| PUT | update/set |
| DELETE | remove |
| JSON | structured text data |
| Vue | reactive frontend framework |
| v-for | repeat template |
| v-model | bind input to state |
| computed | value derived from state |
| mounted | Vue lifecycle hook after mount |
| Promise | future async result |
| async/await | readable Promise syntax |
| fetch | browser HTTP API |
| Express | Node web framework |
| middleware | request-processing function |
| MongoDB | document database |
| Atlas | hosted MongoDB |
| collection | group of Mongo documents |
| document | one MongoDB record |
| ObjectId | MongoDB ID type |
| CORS | cross-origin browser access rules |
| Render | backend host |
| GitHub Pages | static frontend host |
| Postman | API testing app |

---

# 37. Final submission checklist and source snapshot

## Submission Instructions

The CW submission consists of **a single ZIP file**.

The ZIP must be **no more than 10 MB**.

It must contain:

- code in **2 folders**:
  - Vue.js App;
  - Express.js App;
- **do not include `node_modules`**;
- a README containing:
  - Vue GitHub Repository;
  - Vue GitHub Pages;
  - Express GitHub Repository;
  - Render route that returns all lessons;
- **all MongoDB Atlas collections**, including `lesson` and `order`;
- exported Postman requests;
- a document declaring AI use according to the module handbook.

The upload text area must include the **same information requested for the README**.

## Required links

- Vue repo: https://github.com/Lvish10/CST3144
- Vue Pages: https://lvish10.github.io/CST3144/
- Express repo: https://github.com/Lvish10/CST3144-Backend
- Render lessons: https://m01016510-after-school.onrender.com/lessons

## Recommended final package

```text
CST3144-Submission/
|-- Vue-App/
|   |-- index.html
|   |-- style.css
|   |-- README.md
|   `-- .nojekyll
|-- Express-App/
|   |-- server.js
|   |-- seed.js
|   |-- export.js
|   |-- package.json
|   |-- package-lock.json
|   |-- public/
|   `-- postman/
|-- Database-Exports/
|   |-- lesson.json
|   |-- order.json
|   `-- teacher.json
|-- README.md
`-- AI-USE-DECLARATION.md
```

Do not include:

- `node_modules/`;
- `.env`;
- `.git/`;
- passwords;
- tokens.

## Final demo preparation

Have open before the demonstration:

1. GitHub Pages frontend
2. Render Logs
3. MongoDB Atlas
4. frontend code in VS Code
5. backend code in VS Code
6. Postman

## Final understanding checklist

I should be able to explain:

- how Vue mounts;
- data/computed/methods/mounted;
- v-for and v-model;
- how lessons load;
- how sorting works;
- why search is backend-based;
- how the cart works;
- checkout POST + PUT;
- middleware;
- logger;
- static images;
- MongoDB collections;
- ObjectId;
- teacher relationship;
- enrolment calculation;
- My Enrolments;
- de-enrol;
- Postman;
- GitHub Pages;
- Render;
- why hosted backend works with laptop off;
- how to rebuild everything locally;
- what must go in the final ZIP.

---

# Current-source note

This Markdown replaces the outdated assumptions from the older technical guide.

Current frontend source of truth:

- `index.html`
- `style.css`

Current backend source of truth:

- `server.js`
- `seed.js`
- `export.js`
- `package.json`
- `postman/`
- `public/images/`

When the code changes again, this guide should be updated from the repositories rather than from the older PDF.
