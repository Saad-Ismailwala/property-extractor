require('dotenv').config();
const express = require('express');
const cors = require('cors');
const extractRoute = require('./routes/extract.route');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api', extractRoute);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
