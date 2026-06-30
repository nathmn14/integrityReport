const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const config = require('./config');
const reportsRoutes = require('./routes/reports.routes');
const errorMiddleware = require('./middleware/error.middleware');

const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: config.corsOrigin,
  methods: ['GET', 'POST'],
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use('/api', reportsRoutes);

app.use(express.static(config.clientDir));

app.get('*', (_req, res) => {
  res.sendFile(path.join(config.clientDir, 'index.html'));
});

app.use(errorMiddleware);

app.listen(config.port, () => {
  console.log(`Serveur démarré sur http://localhost:${config.port}`);
});
