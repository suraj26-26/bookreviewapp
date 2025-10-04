
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/bookReview', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: 'mongodb://127.0.0.1:27017/bookReview' })
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Models
const Book = require('./models/book');
const User = require('./models/user');

// Routes
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');

app.use('/', authRoutes);
app.use('/books', bookRoutes);

// Middleware to protect routes
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

// Login Page
app.get('/login', (req, res) => {
    res.render('login');
});

// Register Page
app.get('/register', (req, res) => {
    res.render('register');
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).send('Could not log out.');
        }
        res.clearCookie('connect.sid');
        res.redirect('/login?loggedOut=true');
    });
});

// Home Page - Protected
app.get('/', requireLogin, async (req, res) => {
    try {
        const books = await Book.find();
        res.render('index', { books });
    } catch (error) {
        res.status(500).send('Error loading homepage');
    }
});

// Server Listen
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});







// app.js
// require('dotenv').config(); // Load variables from .env

// const express = require('express');
// const mongoose = require('mongoose');
// const session = require('express-session');
// const MongoStore = require('connect-mongo');
// const path = require('path');
// const bodyParser = require('body-parser');
// const { v2: cloudinary } = require('cloudinary');
// const multer = require('multer');
// const { CloudinaryStorage } = require('multer-storage-cloudinary');

// const app = express();

// // --------------------------------------------------
// // ✅ MongoDB Connection (from .env)
// // --------------------------------------------------
// mongoose.connect(process.env.MONGODB_URI, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true
// }).then(() => console.log('✅ MongoDB connected'))
//   .catch(err => console.error('❌ MongoDB connection error:', err));

// // --------------------------------------------------
// // ✅ Cloudinary Configuration (from .env)
// // --------------------------------------------------
// cloudinary.config({
//     cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//     api_key: process.env.CLOUDINARY_API_KEY,
//     api_secret: process.env.CLOUDINARY_API_SECRET
// });

// // --------------------------------------------------
// // ✅ Multer Storage Configuration
// // --------------------------------------------------
// const storage = new CloudinaryStorage({
//     cloudinary: cloudinary,
//     params: {
//         folder: 'book-reviews',
//         allowed_formats: ['jpg', 'jpeg', 'png'],
//         transformation: [{ width: 800, height: 600, crop: 'limit' }],
//     },
// });
// const upload = multer({ storage });

// // --------------------------------------------------
// // ✅ Middleware
// // --------------------------------------------------
// app.use(express.static(path.join(__dirname, 'public')));
// app.use(express.urlencoded({ extended: true }));
// app.use(bodyParser.json());

// app.use(session({
//     secret: process.env.SESSION_SECRET || 'default_secret',
//     resave: false,
//     saveUninitialized: false,
//     store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI })
// }));

// app.set('view engine', 'ejs');
// app.set('views', path.join(__dirname, 'views'));

// // --------------------------------------------------
// // ✅ Models
// // --------------------------------------------------
// const Book = require('./models/book');
// const User = require('./models/user');

// // --------------------------------------------------
// // ✅ Routes
// // --------------------------------------------------
// const authRoutes = require('./routes/auth');
// const bookRoutes = require('./routes/books');

// app.use('/', authRoutes);
// app.use('/books', bookRoutes);

// // --------------------------------------------------
// // ✅ Middleware to protect routes
// // --------------------------------------------------
// function requireLogin(req, res, next) {
//     if (!req.session.userId) {
//         return res.redirect('/login');
//     }
//     next();
// }

// // --------------------------------------------------
// // ✅ Upload Route (image to Cloudinary)
// // --------------------------------------------------
// app.post('/upload', requireLogin, upload.single('image'), (req, res) => {
//     try {
//         if (!req.file) {
//             return res.status(400).json({ error: 'No image uploaded' });
//         }

//         const imageUrl = req.file.path;
//         res.status(200).json({
//             message: '✅ Image uploaded successfully!',
//             imageUrl,
//             publicId: req.file.filename
//         });
//     } catch (error) {
//         console.error('❌ Upload Error:', error);
//         res.status(500).json({ error: 'Image upload failed' });
//     }
// });

// // --------------------------------------------------
// // ✅ Login/Register/Logout Routes
// // --------------------------------------------------
// app.get('/login', (req, res) => res.render('login'));
// app.get('/register', (req, res) => res.render('register'));

// app.get('/logout', (req, res) => {
//     req.session.destroy(err => {
//         if (err) {
//             console.error('Logout error:', err);
//             return res.status(500).send('Could not log out.');
//         }
//         res.clearCookie('connect.sid');
//         res.redirect('/login?loggedOut=true');
//     });
// });

// // --------------------------------------------------
// // ✅ Home Page (Protected)
// // --------------------------------------------------
// app.get('/', requireLogin, async (req, res) => {
//     try {
//         const books = await Book.find();
//         res.render('index', { books });
//     } catch (error) {
//         res.status(500).send('Error loading homepage');
//     }
// });

// // --------------------------------------------------
// // ✅ Start Server
// // --------------------------------------------------
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//     console.log(`🚀 Server running at http://localhost:${PORT}`);
// });
