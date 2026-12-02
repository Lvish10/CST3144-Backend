# Test Matrix

| Test | Expected |
|---|---|
| GET /health | 200 JSON status |
| GET /lessons | 200 and lesson array |
| GET /search?q=math | 200 and matching lessons |
| GET /teachers | 200 teacher array |
| GET /teachers/:id/lessons | 200 linked lessons |
| GET /enrolment/:lessonid | 200 enrolment number |
| POST /orders | 201 and orderId |
| PUT /lessons/:id | 200 and exact supplied field value |
| GET /images/math.svg | 200 image |
| GET /images/missing.svg | 404 JSON |
| GET /my-enrolments?phone=... | 200 enrolments array |
| DELETE /enrolments/:orderId/:lessonId | 200 and restored space |
| POST /client-events | 204 |
| Render Runtime Logs | request logger visible |
| Root live activity page | SSE activity visible |

Run destructive requests carefully because they modify real Atlas data.
