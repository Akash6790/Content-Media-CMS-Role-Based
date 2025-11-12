require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('express-async-errors'); // handle async errors
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const adminRoutes = require('./routes/admin');
const {errorHandler, notFound} = require('./middleware/error');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // serve uploaded files
app.use(cors());

// Swagger setup
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Content & Media CMS API",
      version: "1.0.0",
      description: "API documentation for the assignment"
    },
    servers: [{ url: "http://localhost:" + (process.env.PORT || 5000) }]
  },
  apis: ["./routes/*.js","./models/*.js"]
};
const specs = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/admin', adminRoutes);

// health
app.get('/', (req,res)=> res.json({ok:true, message:'API running'}));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/content_media_cms';

mongoose.connect(MONGO, {
  useNewUrlParser:true,
  useUnifiedTopology:true
}).then(()=> {
  console.log('MongoDB connected');
  app.listen(PORT, ()=> console.log('Server running on port', PORT));
}).catch(err => {
  console.error('DB connection error', err);
  process.exit(1);
});
