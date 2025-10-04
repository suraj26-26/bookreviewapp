const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    name: { type: String, required: true },
    author: { type: String, required: true },
    year: { type: Number, required: true },
    genre: { type: String, required: true },
    comments: { type: String, required: true },
    image: { type: String }
});

module.exports = mongoose.model('Book', bookSchema);