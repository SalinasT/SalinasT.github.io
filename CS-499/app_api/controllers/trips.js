// const mongoose = require('mongoose');
// const Trip = mongoose.model('trips');
const Trip = require('../models/travlr');

const TRIP_CODE_REGEX = /^[A-Z0-9-]{3,20}$/;

const tripsList = async (req, res) => {
    try {
        const trips = await Trip.find({}).exec();
        if (!trips) {
            return res.status(404).json({ message: 'No trips found.' });
        }
        return res.status(200).json(trips);
    } catch (err) {
        return res.status(500).json({ message: 'Database query failed.' });
    }
};

// GET /api/trips/:tripCode
const tripsFindByCode = async (req, res) => {
    const code = String(req.params.tripCode || '').trim().toUpperCase();

    if (!TRIP_CODE_REGEX.test(code)) {
        return res.status(400).json({ message: 'Invalid trip code format.' });
    }

    try {
        const trip = await Trip.find({ code }).exec();
        if (!trip || trip.length === 0) {
            return res.status(404).json({ message: 'Trip not found.' });
        }
        return res.status(200).json(trip);
    } catch (err) {
        return res.status(500).json({ message: 'Database query failed.' });
    }
};

// POST /api/trips
const tripsAddTrip = async (req, res) => {
    try {
        
        const newTrip = new Trip({
            code: req.body.code,
            name: req.body.name,
            length: req.body.length,
            start: req.body.start,
            resort: req.body.resort,
            perPerson: req.body.perPerson,
            image: req.body.image,
            description: req.body.description
        });

        const savedTrip = await newTrip.save();
        return res.status(201).json(savedTrip);
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'StrictModeError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            return res.status(409).json({ message: 'A trip with that code already exists.' });
        }
        return res.status(500).json({ message: 'Failed to create trip.' });
    }
};

// PUT /api/trips/:tripCode
const tripsUpdateTrip = async (req, res) => {
    const code = String(req.params.tripCode || '').trim().toUpperCase();

    if (!TRIP_CODE_REGEX.test(code)) {
        return res.status(400).json({ message: 'Invalid trip code format.' });
    }

    try {
        const updatedTrip = await Trip.findOneAndUpdate(
            { code },
            {
                code: req.body.code,
                name: req.body.name,
                length: req.body.length,
                start: req.body.start,
                resort: req.body.resort,
                perPerson: req.body.perPerson,
                image: req.body.image,
                description: req.body.description
            },
            { new: true, runValidators: true } 
        ).exec();

        if (!updatedTrip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }
        return res.status(200).json(updatedTrip);
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'StrictModeError') {
            return res.status(400).json({ message: err.message });
        }
        return res.status(500).json({ message: 'Failed to update trip.' });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip
};