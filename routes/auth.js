var express = require('express');
var router = express.Router();
var passport = require('passport');
var LocalStrategy = require('passport-local');
var GitHubStrategy = require('passport-github2').Strategy;
var GoogleStrategy = require('passport-google-oauth20').Strategy;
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

// GitHub authentication
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(new GitHubStrategy({
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: 'https://proteintracker.onrender.com/auth/github/callback',
        state: true
    }, function(accessToken, refreshToken, profile, done) {
        return done(null, {
            id: profile.id,
            username: profile.username,
            provider: 'github'
        });
    }));
}

// Google authentication
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: 'https://proteintracker.onrender.com/auth/google/callback',
        state: true
    }, function(accessToken, refreshToken, profile, done) {
        return done(null, {
            id: profile.id,
            username: profile.displayName,
            provider: 'google'
        });
    }));
}

// Save user session
passport.serializeUser(function(user, done) {
    if (user.provider === 'github' || user.provider === 'google') {
        return done(null, user);
    }

    done(null, user.id);
});

passport.deserializeUser(async function(id, done) {
    try {
        if (id.provider === 'github' || id.provider === 'google') {
            return done(null, id);
        }

        var user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err);
    }
});

// GitHub login
router.get('/auth/github', passport.authenticate('github'));

router.get('/auth/github/callback', passport.authenticate('github', {
    successRedirect: '/foods',
    failureRedirect: '/login'
}));

// Google login
router.get('/auth/google', passport.authenticate('google', {
    scope: ['profile', 'email']
}));

router.get('/auth/google/callback', passport.authenticate('google', {
    successRedirect: '/foods',
    failureRedirect: '/login'
}));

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
