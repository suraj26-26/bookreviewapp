// const express = require('express');
// const router = express.Router();
// const multer = require('multer');
// const path = require('path');
// const Book = require('../models/book');

// // configure multer for file uploads
// const storage = multer.diskStorage({
//     destination: function (req, file, cb) {
//         cb(null, 'public/uploads');
//     },
//     filename: function ( req, file, cb) {
//         cb(null, Date.now() + path.extname(file.originalname))
//     }
// });

// const upload = multer({ storage: storage });

// router.post('/', upload.single('image'), async (req, res) => {
//     try {
//         const { name, author, year, genre, comments } = req.body;
//         const image = req.file ? `/uploads/${req.file.filename}` : null;

//         const book = new Book({ name, author, year,genre, comments, image });
//         await book.save();

//         res.status(201).json(book);

//     } catch (err) {
//         console.error('Error creating book:', err);
//         res.status(400).send(`Error creating book: ${err.message}`);
//     }
// });

// router.post('/check', async( req, res) => {
//     try {
//         const { name } = req.body;
//         const book = await Book.findOne({name: name});
//         if(book) {
//             return res.status(200).json({ exists: true });
//         }
//         return res.status(200).json({exists: false});
//     } catch(error) {
//         return res.status(500).json({error: 'An error occured while checking the book' });
//     }
// });

// router.get('/:id', async (req, res) => {
//     try{
//         const book = await Book.findById(req.params.id);
//         if(!book) {
//             return res.status(404).json({message: 'Book not found'});
//         }
//         res.json(book);
//     } catch(error){
//         res.status(500).json({message: 'Server Error'});
//     }
// });
// module.exports = router;

const express = require('express');
const router = express.Router();
const path = require('path');
const Book = require('../models/book');

// Cloudinary & multer setup
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary using environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Setup multer storage to upload to Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'book-review-app', // Folder in your Cloudinary account
    allowed_formats: ['jpg', 'jpeg', 'png'],
    public_id: (req, file) => Date.now().toString(), // Unique filename
  },
});

const upload = multer({ storage: storage });

// === Route to add a new book ===
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, author, year, genre, comments } = req.body;
    const image = req.file ? req.file.path : null; // Cloudinary URL

    const book = new Book({ name, author, year, genre, comments, image });
    await book.save();

    res.status(201).json(book);
  } catch (err) {
    console.error('Error creating book:', err);
    res.status(400).send(`Error creating book: ${err.message}`);
  }
});

// === Route to check if book exists by name ===
router.post('/check', async (req, res) => {
  try {
    const { name } = req.body;
    const book = await Book.findOne({ name: name });
     if(book) {
             return res.status(200).json({ exists: true });
         }

    return res.status(200).json({ exists: !!book });
  } catch (error) {
    return res.status(500).json({ error: 'An error occurred while checking the book' });
  }
});

// === Route to fetch a single book by ID ===
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
