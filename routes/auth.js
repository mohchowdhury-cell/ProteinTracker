var express = require('express');
var router = express.Router();
var passport = require('passport');
var LocalStrategy = require('passport-local');
var crypto = require('crypto');
var User = require('../models/user');

// Verify username and password
passport.use(new LocalStrategy(async function(username, password, done) {
    try {
        var user = await User.findOne({ username: username });

        if (!user) {
            return done(null, false);
        }

        var hash = crypto.pbkdf2Sync(password, user.salt, 310000, 32, 'sha256').toString('hex');

        if (hash !== user.password) {
            return done(null, false);
        }

        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

// Save user session
passport.serializeUser(function(user, done) {
    done(null, user.id);
});

passport.deserializeUser(async function(id, done) {
    try {
        var user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err);
    }
});

// Show registration page
router.get('/register', function(req, res) {
    res.render('register', { title: 'Register' });
});

// Register a new user
router.post('/register', async function(req, res, next) {
    try {
        var salt = crypto.randomBytes(16).toString('hex');
        var hash = crypto.pbkdf2Sync(req.body.password, salt, 310000, 32, 'sha256').toString('hex');

        await User.create({
            username: req.body.username,
            password: hash,
            salt: salt
        });

        res.redirect('/login');
    } catch (err) {
        next(err);
    }
});

// Show login page
router.get('/login', function(req, res) {
    res.render('login', { title: 'Login' });
});

// Login user
router.post('/login', passport.authenticate('local', {
    successRedirect: '/foods',
    failureRedirect: '/login'
}));

// Logout user
router.post('/logout', function(req, res, next) {
    req.logout(function(err) {
        if (err) {
            return next(err);
        }

        res.redirect('/');
    });
});

module.exports = router;
