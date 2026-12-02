// ============================================================
// SECTION 1 - IMPORTS AND SETTINGS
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

// ============================================================
// SECTION 2 - JSON AND CORS MIDDLEWARE
// express.json() reads JSON request bodies.
// CORS allows the Vue frontend to call this Express API.
// ============================================================
app.use(express.json());

app.use((req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';

  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS');

  // Browser may send an OPTIONS preflight request before POST/PUT.
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

// ============================================================
// SECTION 3 - LOGGER MIDDLEWARE
// Coursework requirement: log EVERY request to the server console.
// These messages appear in the VS Code terminal and Render Runtime Logs.
// ============================================================
app.use((req, res, next) => {
  const start = Date.now();

  console.log('--------------------------------------------------');
  console.log('[REQUEST]');
  console.log('Method:', req.method);
  console.log('URL:', req.originalUrl);
  console.log('Time:', new Date().toISOString());

  // When the response finishes, show status and total duration.
  res.on('finish', () => {
    console.log('[RESPONSE]');
    console.log('Status:', res.statusCode);
    console.log('Duration:', Date.now() - start, 'ms');
    console.log('--------------------------------------------------');
  });

  next();
});

// ============================================================
// SECTION 4 - STATIC IMAGE MIDDLEWARE
// Coursework requirement: return lesson images or an error.
// Example: GET /images/math.svg
// ============================================================
app.use(
  '/images',
  express.static(path.join(__dirname, 'public', 'images'))
);

// If express.static() cannot find the image, this route returns 404.
app.use('/images', (req, res) => {
  console.log('[STATIC IMAGE] File not found:', req.path);

  res.status(404).json({
    error: 'Lesson image not found'
  });
});

// ============================================================
// SECTION 5 - SIMPLE ROOT STATUS
// Useful for checking that the hosted Express server is running.
// ============================================================
app.get('/', (req, res) => {
  res.json({
    message: 'After-school API is running'
  });
});

// ============================================================
// SECTION 6 - GET /lessons
// Coursework REST requirement.
// Returns every lesson from MongoDB Atlas as JSON.
// ============================================================
app.get('/lessons', async (req, res) => {
  try {
    console.log('[DATABASE] lesson.find({})');

    const lessons = await db
      .collection('lesson')
      .find({})
      .toArray();

    console.log('[DATABASE] Lessons returned:', lessons.length);

    res.json(lessons);
  } catch (error) {
    console.error('[ERROR] GET /lessons:', error.message);

    res.status(500).json({
      error: 'Could not retrieve lessons'
    });
  }
});

// ============================================================
// SECTION 7 - POST /orders
// Coursework REST requirement.
// Saves a new order in the MongoDB Atlas order collection.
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

    // Simple validation for the required order fields.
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

    console.log('[DATABASE] order.insertOne(...)');
    console.log('[DATABASE] Spaces purchased:', numberOfSpaces);

    const result = await db
      .collection('order')
      .insertOne(order);

    console.log('[DATABASE] Order saved:', result.insertedId.toString());

    res.status(201).json({
      message: 'Order saved',
      orderId: result.insertedId
    });
  } catch (error) {
    console.error('[ERROR] POST /orders:', error.message);

    res.status(500).json({
      error: 'Could not save order'
    });
  }
});

// ============================================================
// SECTION 8 - PUT /lessons/:id
// Coursework REST requirement.
// Can SET any allowed lesson attribute to a supplied value.
// It is not limited to increasing/decreasing space.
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

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        error: 'No valid lesson attributes supplied'
      });
    }

    console.log('[DATABASE] lesson.findOneAndUpdate(...)');
    console.log('[DATABASE] Lesson ID:', req.params.id);
    console.log('[DATABASE] New values:', update);

    const lesson = await db
      .collection('lesson')
      .findOneAndUpdate(
        { _id: new ObjectId(req.params.id) },
        { $set: update },
        { returnDocument: 'after' }
      );

    if (!lesson) {
      return res.status(404).json({
        error: 'Lesson not found'
      });
    }

    res.json(lesson);
  } catch (error) {
    console.error('[ERROR] PUT /lessons/:id:', error.message);

    res.status(400).json({
      error: 'Invalid lesson ID or update'
    });
  }
});

// ============================================================
// SECTION 9 - SEARCH CHALLENGE
// GET /search?q=
// Search happens in Express/MongoDB, not by filtering in Vue.
// Searches topic, location, price and space.
// ============================================================
app.get('/search', async (req, res) => {
  try {
    const query = String(req.query.q || '').trim();

    // Empty search returns every lesson.
    if (!query) {
      const lessons = await db
        .collection('lesson')
        .find({})
        .toArray();

      return res.json(lessons);
    }

    // Escape special regex characters entered by the user.
    const safeQuery = query.replace(/[.*+?^$()|[]\\{}]/g, '\\$&');

    console.log('[DATABASE] Searching lesson collection for:', query);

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

    console.log('[DATABASE] Search matches:', lessons.length);

    res.json(lessons);
  } catch (error) {
    console.error('[ERROR] GET /search:', error.message);

    res.status(500).json({
      error: 'Search failed'
    });
  }
});

// ============================================================
// SECTION 10 - TEACHERS CHALLENGE
// GET /teachers returns every teacher.
// ============================================================
app.get('/teachers', async (req, res) => {
  try {
    console.log('[DATABASE] teacher.find({})');

    const teachers = await db
      .collection('teacher')
      .find({})
      .toArray();

    res.json(teachers);
  } catch (error) {
    console.error('[ERROR] GET /teachers:', error.message);

    res.status(500).json({
      error: 'Could not retrieve teachers'
    });
  }
});

// ============================================================
// SECTION 11 - TEACHER LESSONS
// GET /teachers/:id/lessons
// Finds one teacher, then retrieves all lessons in lessonIDs.
// ============================================================
app.get('/teachers/:id/lessons', async (req, res) => {
  try {
    console.log('[DATABASE] teacher.findOne(...)');

    const teacher = await db
      .collection('teacher')
      .findOne({
        _id: new ObjectId(req.params.id)
      });

    if (!teacher) {
      return res.status(404).json({
        error: 'Teacher not found'
      });
    }

    const lessonObjectIds = teacher.lessonIDs.map(
      id => new ObjectId(id)
    );

    console.log('[DATABASE] lesson.find({ _id: { $in: [...] } })');

    const lessons = await db
      .collection('lesson')
      .find({
        _id: {
          $in: lessonObjectIds
        }
      })
      .toArray();

    res.json(lessons);
  } catch (error) {
    console.error('[ERROR] GET /teachers/:id/lessons:', error.message);

    res.status(400).json({
      error: 'Invalid teacher ID'
    });
  }
});

// ============================================================
// SECTION 12 - ENROLMENT CHALLENGE
// GET /enrolment/:lessonid
// Returns how many slots have already been purchased.
// ============================================================
app.get('/enrolment/:lessonid', async (req, res) => {
  try {
    const lessonId = req.params.lessonid;

    console.log('[DATABASE] Finding orders containing lesson:', lessonId);

    const orders = await db
      .collection('order')
      .find({
        lessonIDs: lessonId
      })
      .toArray();

    let enrolment = 0;

    for (const order of orders) {
      // Current order format stores quantity for each lesson.
      const item = Array.isArray(order.items)
        ? order.items.find(entry => entry.lessonId === lessonId)
        : null;

      if (item) {
        enrolment += Number(item.quantity) || 0;
      } else {
        // Simple fallback for older orders.
        enrolment += 1;
      }
    }

    console.log('[DATABASE] Enrolment total:', enrolment);

    res.json({
      lessonId,
      enrolment
    });
  } catch (error) {
    console.error('[ERROR] GET /enrolment/:lessonid:', error.message);

    res.status(500).json({
      error: 'Could not calculate enrolment'
    });
  }
});

// ============================================================
// SECTION 13 - START SERVER
// Connect to Atlas first, then start Express.
// ============================================================
async function start() {
  console.log('Connecting to MongoDB Atlas...');

  await client.connect();

  db = client.db(
    process.env.DB_NAME || 'after_school'
  );

  console.log('MongoDB connected:', db.databaseName);

  app.listen(PORT, '0.0.0.0', () => {
    console.log('Express server running on port', PORT);
    console.log('Required routes:');
    console.log('GET  /lessons');
    console.log('POST /orders');
    console.log('PUT  /lessons/:id');
    console.log('GET  /search?q=');
    console.log('GET  /teachers');
    console.log('GET  /teachers/:id/lessons');
    console.log('GET  /enrolment/:lessonid');
    console.log('GET  /images/:filename');
  });
}

start().catch(error => {
  console.error('Server failed to start:', error.message);
  process.exit(1);
});
