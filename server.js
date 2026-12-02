// ============================================================
// SECTION 1 - IMPORTS AND SETTINGS
// I keep the server in sections so I can search SECTION in VS Code and quickly find a route.
// ============================================================
// dotenv reads the private .env file and places values such as MONGODB_URI in process.env.
require('dotenv').config();

// require() loads the packages/modules needed by this server.
const express = require('express');

// path helps build a safe absolute path to public/images.
const path = require('path');

// MongoClient connects to Atlas; ObjectId converts URL string IDs to MongoDB IDs.
const { MongoClient, ObjectId } = require('mongodb');

// app is the Express application where middleware and routes are registered.
const app = express();

// Render provides PORT automatically. Locally I fall back to 3000.
const PORT = process.env.PORT || 3000;

// This is the native MongoDB driver connection used by the Express server.
const client = new MongoClient(process.env.MONGODB_URI);
let db;

// Give each request a small ID so I can follow one request from start to finish in Render logs.
let requestNumber = 0;



// ============================================================
// SECTION 2 - LOGGING HELPERS
// These small functions keep my Render log messages readable and consistent.
// ============================================================

// Example IDs: REQ-0001, REQ-0002, etc.
function nextRequestId() {
  requestNumber += 1;
  return `REQ-${String(requestNumber).padStart(4, '0')}`;
}

// Use the same request ID and a label such as DATABASE, RESULT or ERROR.
// Small helper so every route can print consistent [REQ-xxxx] labelled steps.
function logStep(req, label, message) {
  console.log(`[${req.requestId}] [${label}] ${message}`);
}

// I do not want a full phone number appearing in Render logs, so I mask most of it.
// Mask sensitive phone values before printing them in logs.
function maskPhone(phone) {
  const value = String(phone || '');

  if (value.length <= 2) return '**';

  return '*'.repeat(value.length - 2) + value.slice(-2);
}

// Do the same for a phone number passed in the URL query string.
// Also hide a phone value if it appears inside a query string such as ?phone=5900...
function safeRequestUrl(originalUrl) {
  return String(originalUrl).replace(
    /([?&]phone=)[^&]*/i,
    '$1********'
  );
}


// ============================================================
// SECTION 3 - JSON AND CORS
// express.json() lets Express read JSON bodies from Vue/Postman.
// The CORS headers allow my frontend (which is on another origin) to call this API.
// ============================================================
// Middleware: parse incoming application/json bodies and place the result in req.body.
app.use(express.json());

// CORS middleware: browsers block cross-origin API calls unless the backend explicitly allows them.
app.use((req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';

  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');

  // A browser may check permission with OPTIONS before sending POST, PUT or DELETE.
  // OPTIONS is a browser "preflight" check that may happen before POST/PUT/DELETE.
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});


// ============================================================
// SECTION 4 - REQUEST LOGGER
// This middleware runs before the routes and logs every request.
// Locally I see it in the VS Code terminal; when hosted I see the same output in Render Logs.
// ============================================================
app.use((req, res, next) => {
  const start = Date.now();

  req.requestId = nextRequestId();

  console.log('');
  console.log('============================================================');
  logStep(req, 'REQUEST', 'A request entered the Express server.');
  logStep(req, 'HTTP', `Method: ${req.method}`);
  logStep(req, 'HTTP', `URL: ${safeRequestUrl(req.originalUrl)}`);
  logStep(req, 'TIME', new Date().toISOString());

  // 'finish' runs after the response is sent, so I can also log the status and total time.
  // The finish event runs after Express has sent the response, so status/time can be logged.
  res.on('finish', () => {
    logStep(req, 'RESPONSE', `HTTP status: ${res.statusCode}`);
    logStep(req, 'TIME', `Completed in ${Date.now() - start} ms`);
    console.log('============================================================');
  });

  next();
});


// ============================================================
// SECTION 5 - LESSON IMAGES
// Express serves files from public/images at /images/filename.
// Example: GET /images/math.svg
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

// If the file was not found by express.static(), this next middleware returns a clear 404.
// This runs only if express.static() above could not find the requested image.
app.use('/images', (req, res) => {
  logStep(req, 'RESULT', `Image not found: ${req.path}`);

  res.status(404).json({
    error: 'Lesson image not found'
  });
});


// ============================================================
// SECTION 6 - ROOT STATUS
// A tiny route so I can quickly check that the hosted Express server is running.
// ============================================================
// Simple health/status route. It proves Express is running without querying Atlas.
app.get('/', (req, res) => {
  logStep(req, 'ROUTE', 'GET /');
  logStep(req, 'ACTION', 'Returning a simple API status message.');

  res.json({
    message: 'After-school API is running'
  });
});


// ============================================================
// SECTION 7 - GET /lessons
// Used by loadLessons() in the Vue page and by the Postman GET All Lessons request.
// It reads every document from the Atlas 'lesson' collection and returns them as JSON.
// ============================================================
// GET means "read". This route returns every lesson document as JSON.
app.get('/lessons', async (req, res) => {
  try {
    logStep(req, 'ROUTE', 'GET /lessons');
    logStep(req, 'FRONTEND', 'Called by Vue loadLessons().');
    logStep(req, 'POSTMAN', '01 Core -> GET All Lessons');
    logStep(req, 'DATABASE', 'Database: after_school');
    logStep(req, 'DATABASE', 'Collection: lesson');
    logStep(req, 'DATABASE', 'Operation: lesson.find({}).toArray()');

    // find({}) means no filter, so every lesson matches.
    // MongoDB find() returns a cursor; toArray() turns it into a JavaScript array.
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
// checkout() sends the completed order here.
// This route checks the important fields, then saves one new document in the Atlas 'order' collection.
// ============================================================
// POST is used to create a new resource. Here it creates one order document.
app.post('/orders', async (req, res) => {
  try {
    // Destructuring takes the fields sent in the frontend/Postman JSON body.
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

    // Do a basic check before saving so an empty/invalid order is not written to Atlas.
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

    // Build the exact document that will be inserted into the order collection.
    const order = {
      name: name.trim(),
      phone: phone.trim(),
      lessonIDs,
      numberOfSpaces,
      items: Array.isArray(items) ? items : [],
      // Save the server time so orders can later be sorted newest first.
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
// checkout() uses this route to save the new available space.
// Postman also uses it to prove that another allowed field, such as price, can be set directly.
// $set is important here because I am saving the value supplied in the request, not only adding/subtracting.
// ============================================================
// PUT updates an existing lesson. :id is a route parameter available as req.params.id.
app.put('/lessons/:id', async (req, res) => {
  try {
    // Only these lesson attributes may be changed. This avoids blindly saving arbitrary request fields.
    const allowedFields = [
      'topic',
      'location',
      'price',
      'space',
      'image'
    ];

    // Build a new update object using only fields that were actually supplied.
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
        // URL IDs arrive as strings; ObjectId converts the string to MongoDB's _id type.
        { _id: new ObjectId(req.params.id) },

        // $set assigns the supplied values directly instead of only increasing/decreasing.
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
// SECTION 10 - SEARCH
// searchLessons() sends one query string here.
// I search topic, location, price and space in MongoDB so the search is genuinely backend-based.
// ============================================================
app.get('/search', async (req, res) => {
  try {
    // Query-string values come from req.query. Convert to string and trim whitespace.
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

    // Escape special regex characters so normal user text is treated safely as search text.
    const safeQuery = query.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');

    logStep(
      req,
      'DATABASE',
      'Operation: lesson.find({ $or: topic, location, price, space })'
    );

    const lessons = await db
      .collection('lesson')
      .find({
        // $or means a lesson matches when any one of these search conditions matches.
        $or: [
          {
            topic: {
              // $regex performs partial text matching; i makes it case-insensitive.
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
            // price is numeric, so convert it to text before applying the same text search.
            $expr: {
              $regexMatch: {
                input: { $toString: '$price' },
                regex: safeQuery,
                options: 'i'
              }
            }
          },
          {
            // Same idea for availability/space.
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
// SECTION 11 - TEACHERS
// loadTeachers() uses this route to fill the teacher dropdown.
// The names and linked lesson IDs come from the Atlas 'teacher' collection.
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
// SECTION 12 - LESSONS FOR ONE TEACHER
// First I find the selected teacher, then use that teacher's lessonIDs to fetch the matching lesson documents.
// This shows the relationship between the teacher and lesson collections.
// ============================================================
app.get('/teachers/:id/lessons', async (req, res) => {
  try {
    logStep(req, 'ROUTE', 'GET /teachers/:id/lessons');
    logStep(req, 'FRONTEND', 'Called after user selects a teacher.');
    logStep(req, 'POSTMAN', '02 Challenges -> GET Teacher Lessons');
    logStep(req, 'INPUT', `Teacher ID: ${req.params.id}`);
    logStep(req, 'DATABASE', 'Step 1 - Collection: teacher');
    logStep(req, 'DATABASE', 'Operation: teacher.findOne({ _id })');

    // First read the teacher document so I can get its stored lessonIDs array.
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

    // Teacher lesson IDs are stored as strings; map() converts each one to ObjectId for lesson._id matching.
    const lessonObjectIds = teacher.lessonIDs.map(
      id => new ObjectId(id)
    );

    logStep(req, 'DATABASE', 'Step 2 - Collection: lesson');
    logStep(req, 'DATABASE', 'Operation: lesson.find({ _id: { $in: [...] } })');

    const lessons = await db
      .collection('lesson')
      .find({
        _id: {
          // $in means match any lesson whose _id appears in this array.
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
// SECTION 13 - ENROLMENT
// Given one lesson ID, this route looks through saved orders and adds up how many spaces were purchased.
// This is separate from the My Enrolments extra below.
// ============================================================
app.get('/enrolment/:lessonid', async (req, res) => {
  try {
    // :lessonid comes from the URL and identifies the lesson whose purchased slots we count.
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

    // Start from zero and add each matching order's quantity to get total purchased slots.
    let enrolment = 0;

    for (const order of orders) {
      // Newer orders keep quantities in items[]. If items is missing, the fallback below supports older orders.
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
// SECTION 14 - MY ENROLMENTS (EXTRA)
// The user enters the same phone used at checkout.
// I find those orders in Atlas, then look up the lesson details so the frontend can show readable enrolment cards.
// This is database-backed; localStorage is not used as the saved source.
// ============================================================
app.get('/my-enrolments', async (req, res) => {
  try {
    // Phone is supplied in the query string and is used only as the lookup key for this coursework extra.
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
      // -1 sorts newest orders first.
      .sort({ createdAt: -1 })
      .toArray();

    logStep(req, 'RESULT', `Orders found for that phone: ${orders.length}`);

    // Build a frontend-friendly result by combining order quantities with current lesson details.
    const enrolments = [];

    for (const order of orders) {
      const items = Array.isArray(order.items)
        ? order.items
        : [];

      for (const item of items) {
        const quantity = Number(item.quantity) || 0;

        // Ignore an item if its saved quantity has reached zero.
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

        // Return only the fields the My Enrolments page needs to display.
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
// SECTION 15 - DE-ENROL ONE SPACE (EXTRA)
// I first update the saved order to remove one purchased space.
// Then I add one space back to the lesson document so another user can book it.
// ============================================================
app.delete('/enrolments/:orderId/:lessonId', async (req, res) => {
  try {
    // Both values are path parameters from /enrolments/:orderId/:lessonId.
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

    // Copy items before changing them so the in-memory order object is not modified directly.
    const items = Array.isArray(order.items)
      ? order.items.map(item => ({ ...item }))
      : [];

    // findIndex() tells me which purchased lesson entry must be changed.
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

    // If there was only one, remove that lesson item; otherwise reduce its quantity by one.
    if (oldQuantity === 1) {
      items.splice(itemIndex, 1);
    } else {
      items[itemIndex].quantity = oldQuantity - 1;
    }

    const newNumberOfSpaces = Math.max(
      0,
      Number(order.numberOfSpaces || 0) - 1
    );

    // Rebuild lessonIDs so it stays consistent with the remaining active items.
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

    // Removing one purchased slot makes one lesson space available again.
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
// Connect to Atlas first. Only after the database connection succeeds do I start the Express server.
// ============================================================
async function start() {
  console.log('');
  console.log('============================================================');
  console.log('AFTERCLASS BACKEND STARTUP');
  console.log('============================================================');
  console.log('[STARTUP] Connecting using native MongoDB Node.js driver...');
  console.log('[STARTUP] Target database:', process.env.DB_NAME || 'after_school');

  // Wait for Atlas first. If the database connection fails, the web server should not pretend to be ready.
  await client.connect();

  db = client.db(
    process.env.DB_NAME || 'after_school'
  );

  console.log('[STARTUP] MongoDB Atlas connected successfully.');
  console.log('[STARTUP] Active database:', db.databaseName);

  // Start accepting HTTP requests only after db has been assigned.
  // 0.0.0.0 is needed for hosted environments such as Render.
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
    console.log('DELETE /enrolments/:orderId/:lessonId -> 04 Extras / DELETE One Enrolment');
    console.log('');
    console.log('[STARTUP] Postman collection file:');
    console.log('postman/CST3144_AfterClass.postman_collection.json');
    console.log('[STARTUP] GitHub Postman collection:');
    console.log('https://github.com/Lvish10/CST3144-Backend/blob/main/postman/CST3144_AfterClass.postman_collection.json');
    console.log('============================================================');
  });
}

// Catch startup failures such as an invalid Atlas URI and stop the process with a non-zero exit code.
start().catch(error => {
  console.error('[STARTUP ERROR]', error.message);
  process.exit(1);
});
