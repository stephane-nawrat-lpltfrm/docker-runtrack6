const express = require('express');
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  res.send('<h1>Hello from RUNTRACK 6!</h1><p>Node.js + Express in Docker</p>');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
