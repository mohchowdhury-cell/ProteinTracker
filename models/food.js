var mongoose = require('mongoose');

// Create food schema
var foodSchema = new mongoose.Schema({
    name: String,
    protein: Number,
    calories: Number,
    date: Date
});

// Export food model
module.exports = mongoose.model('Food', foodSchema);