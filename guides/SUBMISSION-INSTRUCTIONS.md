# CST3144 Coursework Submission Instructions

## 1. Submission Instructions

Your CW submission will consist of **a single ZIP file**.

The ZIP file must be **no more than 10 MB in size**, and it must contain the following elements:

- Your code in **2 folders**, respectively related to:
  - your **Vue.js App**;
  - your **Express.js App**.
    - **Do not include the `node_modules` folder**, otherwise the ZIP will be too big to submit.

- A **README file** with the following links:
  - **[Vue.js App]** the link to your GitHub Repository;
  - **[Vue.js App]** the link to your GitHub Pages from where the app can directly run;
  - **[Express.js App]** the link to your GitHub Repository;
  - **[Express.js App]** the link to the Render.com route that returns all the lessons.

- **All collections**, including the **`lesson`** and **`order`** collections, exported from your MongoDB Atlas.

  MongoDB Compass export guidance:  
  https://docs.mongodb.com/compass/current/import-export#export-data-froma-collection

- The requests you created in **Postman**.

  Postman export guidance:  
  https://learning.postman.com/docs/getting-started/importing-and-exporting/exporting-data

- A document declaring your use of **AI**, following the table **“Record and Acknowledgement of GenAI Use”** in the module handbook.

## Instructions for the text area when uploading your submission

Please include the **same information as requested for the README file**.

---

## Current Project Links

### Vue.js App

- GitHub Repository:  
  https://github.com/Lvish10/CST3144

- GitHub Pages:  
  https://lvish10.github.io/CST3144/

### Express.js App

- GitHub Repository:  
  https://github.com/Lvish10/CST3144-Backend

- Render route returning all lessons:  
  https://m01016510-after-school.onrender.com/lessons

---

## Recommended Final ZIP Structure

```text
CST3144-Submission/
|-- Vue-App/
|   |-- index.html
|   |-- style.css
|   |-- README.md
|   `-- .nojekyll
|
|-- Express-App/
|   |-- server.js
|   |-- seed.js
|   |-- export.js
|   |-- package.json
|   |-- package-lock.json
|   |-- public/
|   `-- postman/
|
|-- Database-Exports/
|   |-- lesson.json
|   |-- order.json
|   `-- teacher.json
|
|-- README.md
`-- AI-USE-DECLARATION.md
```

## Do Not Include

- `node_modules/`
- `.env`
- `.git/`
- passwords
- tokens
- unnecessary temporary files

## Final Checks Before Upload

- ZIP is **10 MB or less**.
- Vue code is in its own folder.
- Express code is in its own folder.
- `node_modules` is excluded.
- README contains all 4 required links.
- All MongoDB Atlas collections are exported.
- Postman requests are exported.
- AI-use declaration is included.
- Upload text area contains the same 4 links as the README.
