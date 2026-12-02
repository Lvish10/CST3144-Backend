// ============================================================
// SECTION 1 - IMPORTS AND SETTINGS
// Search "SECTION" in VS Code to move quickly through this file.
// ============================================================
require('dotenv').config();

const express = require('express');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

// Native MongoDB Node.js driver - required by the coursework.
const client = new MongoClient(process.env.MONGODB_URI);
let db;

// A simple request number makes Render logs easier to follow.
let requestNumber = 0;

// EXTRA LIVE VIEW:
// Render's own Logs page can buffer output for a few seconds.
// These arrays let us stream the SAME log messages instantly
// to a browser using Server-Sent Events (SSE).
const liveLogs = [];
const liveClients = [];
const MAX_LIVE_LOGS = 200;


// ============================================================
// SECTION 2 - SMALL LOGGING HELPERS
// These helpers only make the console output easier to read.
// They do NOT replace the required logger middleware.
// ============================================================

// Return REQ-0001, REQ-0002, etc.
function nextRequestId() {
  requestNumber += 1;
  return `REQ-${String(requestNumber).padStart(4, '0')}`;
}

// Print one clearly labelled step for the current request.
function publishLiveLog(message) {
  const entry = {
    time: new Date().toISOString(),
    message
  };

  liveLogs.push(entry);

  if (liveLogs.length > MAX_LIVE_LOGS) {
    liveLogs.shift();
  }

  const payload = `data: ${JSON.stringify(entry)}\n\n`;

  for (const client of liveClients) {
    client.write(payload);
  }
}

function logStep(req, label, message) {
  const line = `[${req.requestId}] [${label}] ${message}`;

  // Required coursework console output.
  console.log(line);

  // Extra instant browser stream.
  publishLiveLog(line);
}

// Hide most of a phone number before showing it in public logs.
function maskPhone(phone) {
  const value = String(phone || '');

  if (value.length <= 2) return '**';

  return '*'.repeat(value.length - 2) + value.slice(-2);
}


// ============================================================
// SECTION 3 - JSON AND CORS MIDDLEWARE
// express.json() reads JSON request bodies sent by Vue/Postman.
// CORS allows GitHub Pages to call the Render backend.
// ============================================================
app.use(express.json());

app.use((req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';

  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');

  // Browsers can send OPTIONS before POST/PUT/DELETE.
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});


// ============================================================
// SECTION 4 - REQUIRED LOGGER MIDDLEWARE
// Coursework requirement:
// "logger middleware that outputs all requests to the server console".
//
// This runs BEFORE the routes.
// It appears in:
// - VS Code terminal when running locally
// - Render -> Logs when hosted
// ============================================================
app.use((req, res, next) => {
  const start = Date.now();

  req.requestId = nextRequestId();

  console.log('');
  console.log('============================================================');
  logStep(req, 'REQUEST', 'A request entered the Express server.');
  logStep(req, 'HTTP', `Method: ${req.method}`);
  logStep(req, 'HTTP', `URL: ${req.originalUrl}`);
  logStep(req, 'TIME', new Date().toISOString());

  // When Express finishes the response, show the final result.
  res.on('finish', () => {
    logStep(req, 'RESPONSE', `HTTP status: ${res.statusCode}`);
    logStep(req, 'TIME', `Completed in ${Date.now() - start} ms`);
    console.log('============================================================');
  });

  next();
});


// ============================================================
// SECTION 5 - STATIC IMAGE MIDDLEWARE
// Coursework requirement:
// return lesson images or an error when the image does not exist.
//
// Example Postman/browser request:
// GET /images/math.svg
// ============================================================
app.use(
  '/images',
  (req, res, next) => {
    logStep(req, 'ROUTE', `Static image request: /images${req.path}`);
    logStep(req, 'SOURCE', 'Reading file from backend/public/images/');
    logStep(req, 'POSTMAN', 'Matching request: 03 - Static Image Middleware');
    next();
  },
  express.static(path.join(__dirname, 'public', 'images'))
);

// Runs only if express.static() could not find the file.
app.use('/images', (req, res) => {
  logStep(req, 'RESULT', `Image not found: ${req.path}`);

  res.status(404).json({
    error: 'Lesson image not found'
  });
});


// ============================================================
// EXTRA LIVE LOG PAGE
// GET /live-logs
//
// Render Runtime Logs remain the official coursework evidence.
// This page is only an extra instant view with no platform delay.
// ============================================================
app.get('/live-logs', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AfterClass Live Backend Logs</title>
  <style>
    body { font-family: Consolas, monospace; margin: 0; background: #0f172a; color: #e2e8f0; }
    header { padding: 16px 20px; background: #111827; position: sticky; top: 0; }
    h1 { margin: 0 0 6px; font-size: 20px; }
    p { margin: 0; color: #94a3b8; }
    #logs { padding: 16px 20px; white-space: pre-wrap; line-height: 1.5; }
    .line { margin-bottom: 4px; }
    .database { color: #67e8f9; }
    .postman { color: #fbbf24; }
    .error { color: #fca5a5; }
    .result { color: #86efac; }
  </style>
</head>
<body>
  <header>
    <h1>AfterClass - Live Backend Activity</h1>
    <p>Instant SSE stream. Render Runtime Logs are still the official server logs.</p>
  </header>
  <div id="logs"></div>

  <script>
    const logs = document.getElementById('logs');
    const stream = new EventSource('/log-stream');

    stream.onmessage = event => {
      const entry = JSON.parse(event.data);
      const div = document.createElement('div');
      div.className = 'line';

      if (entry.message.includes('[DATABASE]')) div.classList.add('database');
      if (entry.message.includes('[POSTMAN]')) div.classList.add('postman');
      if (entry.message.includes('[ERROR]')) div.classList.add('error');
      if (entry.message.includes('[RESULT]')) div.classList.add('result');

      div.textContent = entry.time + '  ' + entry.message;
      logs.appendChild(div);
      window.scrollTo(0, document.body.scrollHeight);
    };
  </script>
</body>
</html>`);
});

// SSE endpoint used by /live-logs.
app.get('/log-stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send recent logs immediately when the page opens.
  for (const entry of liveLogs) {
    res.write(`data: ${JSON.stringify(entry)}\n\n`);
  }

  liveClients.push(res);

  req.on('close', () => {
    const index = liveClients.indexOf(res);

    if (index !== -1) {
      liveClients.splice(index, 1);
    }
  });
});


// ============================================================
// SECTION 6 - ROOT STATUS
// Simple endpoint used to confirm that Express is running.
// ============================================================
app.get('/', (req, res) => {
  logStep(req, 'ROUTE', 'GET /');
  logStep(req, 'ACTION', 'Returning a simple API status message.');

  res.json({
    message: 'After-school API is running'
  });
});


// ============================================================
// SECTION 7 - GET /lessons
// REQUIRED REST ROUTE.
//
// FRONTEND:
// app.js -> loadLessons()
//
// POSTMAN:
// 01 - Core REST Requirements -> GET All Lessons
//
// DATABASE:
// after_school -> lesson collection
//
// MONGODB OPERATION:
// find({}) -> toArray()
// ============================================================
app.get('/lessons', async (req, res) => {
  try {
    logStep(req, 'ROUTE', 'GET /lessons');
    logStep(req, 'FRONTEND', 'Called by Vue loadLessons().');
    logStep(req, 'POSTMAN', '01 Core -> GET All Lessons');
    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: lesson');
    logStep(req, 'DATABASE', 'Operation: lesson.find({}).toArray()');

    const lessons = await db
      .collection('lesson')
      .find({})
      .toArray();

    logStep(req, 'RESULT', `MongoDB returned ${lessons.length} lesson(s).`);
    logStep(
      req,
      'RESULT',
      `Topics: ${lessons.map(lesson => lesson.topic).join(', ')}`
    );
    logStep(req, 'SEND', 'Sending lesson array to Vue/Postman as JSON.');

    res.json(lessons);
  } catch (error) {
    logStep(req, 'ERROR', `GET /lessons failed: ${error.message}`);

    res.status(500).json({
      error: 'Could not retrieve lessons'
    });
  }
});


// ============================================================
// SECTION 8 - POST /orders
// REQUIRED REST ROUTE.
//
// FRONTEND:
// app.js -> checkout()
//
// POSTMAN:
// 01 - Core REST Requirements -> POST New Order
//
// DATABASE:
// after_school -> order collection
//
// MONGODB OPERATION:
// insertOne(order)
// ============================================================
app.post('/orders', async (req, res) => {
  try {
    const {
      name,
      phone,
      lessonIDs,
      numberOfSpaces,
      items
    } = req.body;

    logStep(req, 'ROUTE', 'POST /orders');
    logStep(req, 'FRONTEND', 'Called by Vue checkout().');
    logStep(req, 'POSTMAN', '01 Core -> POST New Order');
    logStep(req, 'INPUT', `Customer phone: ${maskPhone(phone)}`);
    logStep(req, 'INPUT', `Lesson IDs: ${JSON.stringify(lessonIDs || [])}`);
    logStep(req, 'INPUT', `Number of spaces: ${numberOfSpaces}`);

    // Validate the minimum order fields required by the coursework.
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof phone !== 'string' ||
      !phone.trim() ||
      !Array.isArray(lessonIDs) ||
      lessonIDs.length === 0 ||
      !Number.isInteger(numberOfSpaces) ||
      numberOfSpaces <= 0
    ) {
      logStep(req, 'VALIDATION', 'Order rejected because required data is invalid.');

      return res.status(400).json({
        error: 'Invalid order data'
      });
    }

    const order = {
      name: name.trim(),
      phone: phone.trim(),
      lessonIDs,
      numberOfSpaces,
      items: Array.isArray(items) ? items : [],
      createdAt: new Date()
    };

    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: order');
    logStep(req, 'DATABASE', 'Operation: order.insertOne(order)');

    const result = await db
      .collection('order')
      .insertOne(order);

    logStep(req, 'RESULT', `Order inserted with ID: ${result.insertedId}`);
    logStep(req, 'SEND', 'Sending HTTP 201 with the new orderId.');

    res.status(201).json({
      message: 'Order saved',
      orderId: result.insertedId
    });
  } catch (error) {
    logStep(req, 'ERROR', `POST /orders failed: ${error.message}`);

    res.status(500).json({
      error: 'Could not save order'
    });
  }
});


// ============================================================
// SECTION 9 - PUT /lessons/:id
// REQUIRED REST ROUTE.
//
// FRONTEND:
// app.js -> checkout() after the order is submitted.
//
// POSTMAN:
// 01 Core -> PUT Lesson Space
// 01 Core -> PUT Lesson Price
//
// DATABASE:
// after_school -> lesson collection
//
// MONGODB OPERATION:
// findOneAndUpdate({ _id }, { $set: update })
//
// IMPORTANT COURSEWORK POINT:
// This SETS a field to a supplied value.
// It is NOT limited to increment/decrement.
// ============================================================
app.put('/lessons/:id', async (req, res) => {
  try {
    const allowedFields = [
      'topic',
      'location',
      'price',
      'space',
      'image'
    ];

    const update = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        update[field] = req.body[field];
      }
    }

    logStep(req, 'ROUTE', 'PUT /lessons/:id');
    logStep(req, 'FRONTEND', 'Used by Vue checkout() to save final spaces.');
    logStep(req, 'POSTMAN', '01 Core -> PUT Lesson Space / PUT Lesson Price');
    logStep(req, 'INPUT', `Lesson ID: ${req.params.id}`);
    logStep(req, 'INPUT', `Fields to set: ${JSON.stringify(update)}`);

    if (Object.keys(update).length === 0) {
      logStep(req, 'VALIDATION', 'No allowed lesson fields were supplied.');

      return res.status(400).json({
        error: 'No valid lesson attributes supplied'
      });
    }

    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: lesson');
    logStep(req, 'DATABASE', 'Operation: findOneAndUpdate() with $set');

    const lesson = await db
      .collection('lesson')
      .findOneAndUpdate(
        { _id: new ObjectId(req.params.id) },
        { $set: update },
        { returnDocument: 'after' }
      );

    if (!lesson) {
      logStep(req, 'RESULT', 'No lesson matched that ObjectId.');

      return res.status(404).json({
        error: 'Lesson not found'
      });
    }

    logStep(
      req,
      'RESULT',
      `Updated lesson: ${lesson.topic}; space=${lesson.space}; price=${lesson.price}`
    );
    logStep(req, 'SEND', 'Sending the updated lesson document as JSON.');

    res.json(lesson);
  } catch (error) {
    logStep(req, 'ERROR', `PUT /lessons/:id failed: ${error.message}`);

    res.status(400).json({
      error: 'Invalid lesson ID or update'
    });
  }
});


// ============================================================
// SECTION 10 - SEARCH CHALLENGE
// REQUIRED CHALLENGE - 6%.
//
// ROUTE:
// GET /search?q=
//
// FRONTEND:
// app.js -> searchLessons()
//
// POSTMAN:
// 02 - Challenge Tasks -> Search Lessons
//
// DATABASE:
// after_school -> lesson collection
//
// SEARCHES:
// topic, location, price and space.
//
// The search happens HERE in MongoDB, not by filtering in Vue.
// ============================================================
app.get('/search', async (req, res) => {
  try {
    const query = String(req.query.q || '').trim();

    logStep(req, 'ROUTE', 'GET /search?q=');
    logStep(req, 'FRONTEND', 'Called by Vue searchLessons().');
    logStep(req, 'POSTMAN', '02 Challenges -> Search Lessons');
    logStep(req, 'INPUT', `Search text: "${query}"`);
    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: lesson');

    if (!query) {
      logStep(req, 'DATABASE', 'Empty query -> lesson.find({}).toArray()');

      const lessons = await db
        .collection('lesson')
        .find({})
        .toArray();

      logStep(req, 'RESULT', `Returned all ${lessons.length} lessons.`);

      return res.json(lessons);
    }

    // Escape characters that have a special meaning in regular expressions.
    const safeQuery = query.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');

    logStep(
      req,
      'DATABASE',
      'Operation: lesson.find({ $or: topic, location, price, space })'
    );

    const lessons = await db
      .collection('lesson')
      .find({
        $or: [
          {
            topic: {
              $regex: safeQuery,
              $options: 'i'
            }
          },
          {
            location: {
              $regex: safeQuery,
              $options: 'i'
            }
          },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: '$price' },
                regex: safeQuery,
                options: 'i'
              }
            }
          },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: '$space' },
                regex: safeQuery,
                options: 'i'
              }
            }
          }
        ]
      })
      .toArray();

    logStep(req, 'RESULT', `Search returned ${lessons.length} lesson(s).`);
    logStep(
      req,
      'RESULT',
      lessons.length
        ? `Matched topics: ${lessons.map(lesson => lesson.topic).join(', ')}`
        : 'No matching lessons.'
    );
    logStep(req, 'SEND', 'Sending search result array to Vue/Postman.');

    res.json(lessons);
  } catch (error) {
    logStep(req, 'ERROR', `GET /search failed: ${error.message}`);

    res.status(500).json({
      error: 'Search failed'
    });
  }
});


// ============================================================
// SECTION 11 - TEACHERS CHALLENGE
// REQUIRED CHALLENGE - 8%.
//
// ROUTE:
// GET /teachers
//
// FRONTEND:
// app.js -> loadTeachers()
//
// POSTMAN:
// 02 Challenges -> GET Teachers
//
// DATABASE:
// after_school -> teacher collection
// ============================================================
app.get('/teachers', async (req, res) => {
  try {
    logStep(req, 'ROUTE', 'GET /teachers');
    logStep(req, 'FRONTEND', 'Called by Vue loadTeachers().');
    logStep(req, 'POSTMAN', '02 Challenges -> GET Teachers');
    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: teacher');
    logStep(req, 'DATABASE', 'Operation: teacher.find({}).toArray()');

    const teachers = await db
      .collection('teacher')
      .find({})
      .toArray();

    logStep(req, 'RESULT', `MongoDB returned ${teachers.length} teacher(s).`);
    logStep(
      req,
      'RESULT',
      `Teachers: ${teachers.map(t => `${t.firstName} ${t.lastName}`).join(', ')}`
    );

    res.json(teachers);
  } catch (error) {
    logStep(req, 'ERROR', `GET /teachers failed: ${error.message}`);

    res.status(500).json({
      error: 'Could not retrieve teachers'
    });
  }
});


// ============================================================
// SECTION 12 - TEACHER LESSONS
// Part of the Teachers challenge.
//
// ROUTE:
// GET /teachers/:id/lessons
//
// FRONTEND:
// app.js -> loadTeacherLessons()
//
// POSTMAN:
// 02 Challenges -> GET Teacher Lessons
//
// DATABASE FLOW:
// 1. teacher.findOne({ _id })
// 2. read teacher.lessonIDs
// 3. lesson.find({ _id: { $in: lessonIDs } })
// ============================================================
app.get('/teachers/:id/lessons', async (req, res) => {
  try {
    logStep(req, 'ROUTE', 'GET /teachers/:id/lessons');
    logStep(req, 'FRONTEND', 'Called after user selects a teacher.');
    logStep(req, 'POSTMAN', '02 Challenges -> GET Teacher Lessons');
    logStep(req, 'INPUT', `Teacher ID: ${req.params.id}`);
    logStep(req, 'DATABASE', 'Step 1 - Collection: teacher');
    logStep(req, 'DATABASE', 'Operation: teacher.findOne({ _id })');

    const teacher = await db
      .collection('teacher')
      .findOne({
        _id: new ObjectId(req.params.id)
      });

    if (!teacher) {
      logStep(req, 'RESULT', 'Teacher not found.');

      return res.status(404).json({
        error: 'Teacher not found'
      });
    }

    logStep(
      req,
      'RESULT',
      `Teacher found: ${teacher.firstName} ${teacher.lastName}`
    );
    logStep(
      req,
      'RESULT',
      `Associated lessonIDs: ${JSON.stringify(teacher.lessonIDs)}`
    );

    const lessonObjectIds = teacher.lessonIDs.map(
      id => new ObjectId(id)
    );

    logStep(req, 'DATABASE', 'Step 2 - Collection: lesson');
    logStep(req, 'DATABASE', 'Operation: lesson.find({ _id: { $in: [...] } })');

    const lessons = await db
      .collection('lesson')
      .find({
        _id: {
          $in: lessonObjectIds
        }
      })
      .toArray();

    logStep(req, 'RESULT', `Returned ${lessons.length} linked lesson(s).`);
    logStep(
      req,
      'RESULT',
      `Lesson topics: ${lessons.map(lesson => lesson.topic).join(', ')}`
    );

    res.json(lessons);
  } catch (error) {
    logStep(
      req,
      'ERROR',
      `GET /teachers/:id/lessons failed: ${error.message}`
    );

    res.status(400).json({
      error: 'Invalid teacher ID'
    });
  }
});


// ============================================================
// SECTION 13 - ENROLMENT CHALLENGE
// REQUIRED CHALLENGE - 6%.
//
// ROUTE:
// GET /enrolment/:lessonid
//
// POSTMAN:
// 02 Challenges -> GET Enrolment
//
// DATABASE:
// after_school -> order collection
//
// PURPOSE:
// Return the NUMBER OF SLOTS ALREADY PURCHASED for one lesson.
//
// This required challenge works independently of the extra
// "My Enrolments" feature below.
// ============================================================
app.get('/enrolment/:lessonid', async (req, res) => {
  try {
    const lessonId = req.params.lessonid;

    logStep(req, 'ROUTE', 'GET /enrolment/:lessonid');
    logStep(req, 'POSTMAN', '02 Challenges -> GET Enrolment');
    logStep(req, 'INPUT', `Lesson ID: ${lessonId}`);
    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: order');
    logStep(
      req,
      'DATABASE',
      'Operation: order.find({ lessonIDs: lessonId }).toArray()'
    );

    const orders = await db
      .collection('order')
      .find({
        lessonIDs: lessonId
      })
      .toArray();

    logStep(req, 'RESULT', `Matching order documents: ${orders.length}`);

    let enrolment = 0;

    for (const order of orders) {
      const item = Array.isArray(order.items)
        ? order.items.find(entry => entry.lessonId === lessonId)
        : null;

      const quantity = item
        ? Number(item.quantity) || 0
        : 1;

      enrolment += quantity;

      logStep(
        req,
        'CALCULATION',
        `Order ${order._id}: +${quantity}; running total=${enrolment}`
      );
    }

    logStep(req, 'RESULT', `Final purchased-slot enrolment: ${enrolment}`);
    logStep(req, 'SEND', 'Sending lessonId and enrolment number as JSON.');

    res.json({
      lessonId,
      enrolment
    });
  } catch (error) {
    logStep(
      req,
      'ERROR',
      `GET /enrolment/:lessonid failed: ${error.message}`
    );

    res.status(500).json({
      error: 'Could not calculate enrolment'
    });
  }
});


// ============================================================
// SECTION 14 - EXTRA: MY ENROLMENTS
// EXTRA FEATURE - not required for the 6% enrolment challenge.
//
// ROUTE:
// GET /my-enrolments?phone=
//
// FRONTEND:
// "My Enrolments" page -> loadMyEnrolments()
//
// POSTMAN:
// 04 Extras -> GET My Enrolments
//
// DATABASE FLOW:
// 1. order.find({ phone })
// 2. for each active item, lesson.findOne({ _id })
// 3. return the real Atlas-backed enrolment list
//
// IMPORTANT:
// No localStorage is used as the persistent source of truth.
// ============================================================
app.get('/my-enrolments', async (req, res) => {
  try {
    const phone = String(req.query.phone || '').trim();

    logStep(req, 'ROUTE', 'GET /my-enrolments?phone=');
    logStep(req, 'FRONTEND', 'Called by Vue loadMyEnrolments().');
    logStep(req, 'POSTMAN', '04 Extras -> GET My Enrolments');
    logStep(req, 'INPUT', `Phone lookup: ${maskPhone(phone)}`);

    if (!/^\d+$/.test(phone)) {
      logStep(req, 'VALIDATION', 'Phone must contain numbers only.');

      return res.status(400).json({
        error: 'Enter a valid phone number'
      });
    }

    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Step 1 - Collection: order');
    logStep(req, 'DATABASE', 'Operation: order.find({ phone }).toArray()');

    const orders = await db
      .collection('order')
      .find({ phone })
      .sort({ createdAt: -1 })
      .toArray();

    logStep(req, 'RESULT', `Orders found for that phone: ${orders.length}`);

    const enrolments = [];

    for (const order of orders) {
      const items = Array.isArray(order.items)
        ? order.items
        : [];

      for (const item of items) {
        const quantity = Number(item.quantity) || 0;

        // Quantity 0 means this lesson was fully de-enrolled.
        if (quantity <= 0) continue;

        logStep(req, 'DATABASE', 'Step 2 - Collection: lesson');
        logStep(
          req,
          'DATABASE',
          `Operation: lesson.findOne({ _id: ObjectId("${item.lessonId}") })`
        );

        const lesson = await db
          .collection('lesson')
          .findOne({
            _id: new ObjectId(item.lessonId)
          });

        if (!lesson) continue;

        enrolments.push({
          orderId: order._id,
          lessonId: lesson._id,
          topic: lesson.topic,
          location: lesson.location,
          price: lesson.price,
          image: lesson.image,
          quantity,
          availableSpace: lesson.space
        });

        logStep(
          req,
          'RESULT',
          `Added enrolment: ${lesson.topic} x ${quantity}`
        );
      }
    }

    logStep(
      req,
      'RESULT',
      `Returning ${enrolments.length} active enrolment entrie(s).`
    );
    logStep(req, 'SEND', 'Sending Atlas-backed enrolments to Vue/Postman.');

    res.json({
      phone,
      enrolments
    });
  } catch (error) {
    logStep(req, 'ERROR', `GET /my-enrolments failed: ${error.message}`);

    res.status(500).json({
      error: 'Could not load enrolments'
    });
  }
});


// ============================================================
// SECTION 15 - EXTRA: DE-ENROL ONE SPACE
// EXTRA FEATURE - not required for the coursework challenge.
//
// ROUTE:
// DELETE /enrolments/:orderId/:lessonId
//
// FRONTEND:
// My Enrolments -> deEnrol()
//
// POSTMAN:
// 04 Extras -> DELETE One Enrolment
//
// DATABASE FLOW:
// 1. order.findOne({ _id })
// 2. reduce/remove one quantity in order.items
// 3. order.updateOne(...)
// 4. lesson.findOne({ _id })
// 5. lesson.updateOne({ $set: { space: old + 1 } })
//
// RESULT:
// One purchased slot is removed and one lesson space becomes
// available again in Atlas.
// ============================================================
app.delete('/enrolments/:orderId/:lessonId', async (req, res) => {
  try {
    const { orderId, lessonId } = req.params;

    logStep(req, 'ROUTE', 'DELETE /enrolments/:orderId/:lessonId');
    logStep(req, 'FRONTEND', 'Called by Vue deEnrol().');
    logStep(req, 'POSTMAN', '04 Extras -> DELETE One Enrolment');
    logStep(req, 'INPUT', `Order ID: ${orderId}`);
    logStep(req, 'INPUT', `Lesson ID: ${lessonId}`);

    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Step 1 - Collection: order');
    logStep(req, 'DATABASE', 'Operation: order.findOne({ _id })');

    const order = await db
      .collection('order')
      .findOne({
        _id: new ObjectId(orderId)
      });

    if (!order) {
      logStep(req, 'RESULT', 'Order not found.');

      return res.status(404).json({
        error: 'Order not found'
      });
    }

    const items = Array.isArray(order.items)
      ? order.items.map(item => ({ ...item }))
      : [];

    const itemIndex = items.findIndex(
      item => item.lessonId === lessonId
    );

    if (itemIndex === -1) {
      logStep(req, 'RESULT', 'Lesson is not present in this order.');

      return res.status(404).json({
        error: 'Lesson not found in order'
      });
    }

    const oldQuantity = Number(items[itemIndex].quantity) || 0;

    if (oldQuantity <= 0) {
      return res.status(400).json({
        error: 'No purchased space remains to remove'
      });
    }

    // Decrease one purchased slot.
    if (oldQuantity === 1) {
      items.splice(itemIndex, 1);
    } else {
      items[itemIndex].quantity = oldQuantity - 1;
    }

    const newNumberOfSpaces = Math.max(
      0,
      Number(order.numberOfSpaces || 0) - 1
    );

    const newLessonIDs = items.map(item => item.lessonId);

    logStep(req, 'DATABASE', 'Step 2 - Collection: order');
    logStep(req, 'DATABASE', 'Operation: order.updateOne({ $set: ... })');

    await db
      .collection('order')
      .updateOne(
        { _id: new ObjectId(orderId) },
        {
          $set: {
            items,
            lessonIDs: newLessonIDs,
            numberOfSpaces: newNumberOfSpaces
          }
        }
      );

    logStep(
      req,
      'RESULT',
      `Order quantity changed from ${oldQuantity} to ${oldQuantity - 1}.`
    );

    logStep(req, 'DATABASE', 'Step 3 - Collection: lesson');
    logStep(req, 'DATABASE', 'Operation: lesson.findOne({ _id })');

    const lesson = await db
      .collection('lesson')
      .findOne({
        _id: new ObjectId(lessonId)
      });

    if (!lesson) {
      return res.status(404).json({
        error: 'Lesson not found'
      });
    }

    const restoredSpace = Number(lesson.space || 0) + 1;

    logStep(req, 'DATABASE', 'Step 4 - Collection: lesson');
    logStep(
      req,
      'DATABASE',
      `Operation: lesson.updateOne({ $set: { space: ${restoredSpace} } })`
    );

    await db
      .collection('lesson')
      .updateOne(
        { _id: new ObjectId(lessonId) },
        {
          $set: {
            space: restoredSpace
          }
        }
      );

    logStep(
      req,
      'RESULT',
      `Lesson "${lesson.topic}" space restored from ${lesson.space} to ${restoredSpace}.`
    );
    logStep(req, 'SEND', 'Sending de-enrol success response.');

    res.json({
      message: 'De-enrolled successfully',
      lessonId,
      remainingQuantity: oldQuantity - 1,
      restoredSpace
    });
  } catch (error) {
    logStep(req, 'ERROR', `DELETE enrolment failed: ${error.message}`);

    res.status(400).json({
      error: 'Could not de-enrol from lesson'
    });
  }
});


// ============================================================
// SECTION 16 - START SERVER
// Connect to MongoDB Atlas BEFORE Express starts accepting requests.
// ============================================================
async function start() {
  console.log('');
  console.log('============================================================');
  console.log('AFTERCLASS BACKEND STARTUP');
  console.log('============================================================');
  console.log('[STARTUP] Connecting using native MongoDB Node.js driver...');
  console.log('[STARTUP] Target database:', process.env.DB_NAME || 'after_school');

  await client.connect();

  db = client.db(
    process.env.DB_NAME || 'after_school'
  );

  console.log('[STARTUP] MongoDB Atlas connected successfully.');
  console.log('[STARTUP] Active database:', db.databaseName);

  app.listen(PORT, '0.0.0.0', () => {
    console.log('[STARTUP] Express server running on port', PORT);
    console.log('');
    console.log('[STARTUP] ROUTE / POSTMAN MAP');
    console.log('GET    /lessons                    -> 01 Core / GET All Lessons');
    console.log('POST   /orders                     -> 01 Core / POST New Order');
    console.log('PUT    /lessons/:id                -> 01 Core / PUT Lesson Space or Price');
    console.log('GET    /search?q=                  -> 02 Challenges / Search Lessons');
    console.log('GET    /teachers                   -> 02 Challenges / GET Teachers');
    console.log('GET    /teachers/:id/lessons       -> 02 Challenges / GET Teacher Lessons');
    console.log('GET    /enrolment/:lessonid        -> 02 Challenges / GET Enrolment');
    console.log('GET    /images/:filename           -> 03 Static Image Middleware');
    console.log('GET    /my-enrolments?phone=       -> 04 Extras / GET My Enrolments');
    console.log('GET    /live-logs                   -> EXTRA instant SSE log viewer');
    console.log('GET    /log-stream                  -> EXTRA SSE stream');
    console.log('DELETE /enrolments/:orderId/:lessonId -> 04 Extras / DELETE One Enrolment');
    console.log('');
    console.log('[STARTUP] Postman collection file:');
    console.log('postman/CST3144_AfterClass.postman_collection.json');
    console.log('[STARTUP] GitHub Postman collection:');
    console.log('https://github.com/Lvish10/CST3144-Backend/blob/main/postman/CST3144_AfterClass.postman_collection.json');
    console.log('============================================================');
  });
}

start().catch(error => {
  console.error('[STARTUP ERROR]', error.message);
  process.exit(1);
});
