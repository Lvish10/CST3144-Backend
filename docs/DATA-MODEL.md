# Data Model

## Database
MongoDB Atlas database: `after_school`

## lesson
Minimum fields required by the coursework:
- `_id`
- `topic`
- `location`
- `price`
- `space`
- `image`

## teacher
- `_id`
- `firstName`
- `lastName`
- `lessonIDs`

Each teacher stores IDs of one or more lessons.

## order
- `_id`
- `name`
- `phone`
- `lessonIDs`
- `numberOfSpaces`
- `items`
- `createdAt`

`items` stores per-lesson quantities, allowing enrolment totals to be calculated.

Persistent application data comes from Atlas, not browser localStorage.
