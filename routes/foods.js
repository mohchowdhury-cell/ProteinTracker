var express = require('express');
var router = express.Router();
var Food = require('../models/food');

// Check if user is logged in
function isLoggedIn(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/login');
}

// Display all foods
router.get('/', async function(req, res, next) {
    try {
        var foods = await Food.find();
        res.render('foods/index', {
            title: 'Food List',
            foods: foods
        });
    } catch (err) {
        next(err);
    }
});

// Show add food page
router.get('/add', isLoggedIn, function(req, res) {
    res.render('foods/add', { title: 'Add Food' });
});

// Add food to MongoDB
router.post('/add', isLoggedIn, async function(req, res, next) {
    try {
        await Food.create({
            name: req.body.name,
            protein: req.body.protein,
            calories: req.body.calories,
            date: req.body.date
        });

        res.redirect('/foods');
    } catch (err) {
        next(err);
    }
});

// Show edit food page
router.get('/edit/:id', isLoggedIn, async function(req, res, next) {
    try {
        var food = await Food.findById(req.params.id);
        res.render('foods/edit', {
            title: 'Edit Food',
            food: food
        });
    } catch (err) {
        next(err);
    }
});

// Update food in MongoDB
router.post('/edit/:id', isLoggedIn, async function(req, res, next) {
    try {
        await Food.findByIdAndUpdate(req.params.id, {
            name: req.body.name,
            protein: req.body.protein,
            calories: req.body.calories,
            date: req.body.date
        });

        res.redirect('/foods');
    } catch (err) {
        next(err);
    }
});

// Delete food from MongoDB
router.post('/delete/:id', isLoggedIn, async function(req, res, next) {
    try {
        await Food.findByIdAndDelete(req.params.id);
        res.redirect('/foods');
    } catch (err) {
        next(err);
    }
});

module.exports = router;
