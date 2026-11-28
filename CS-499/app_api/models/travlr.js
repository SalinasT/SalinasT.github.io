const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, 'Trip code is required'],
            unique: true,
            uppercase: true,
            trim: true,
            match: [/^[A-Z0-9-]{3,20}$/, 'Trip code must be 3-20 alphanumeric characters or hyphens']
        },
        name: {
            type: String,
            required: [true, 'Trip name is required'],
            trim: true,
            minlength: [3, 'Trip name must be at least 3 characters'],
            maxlength: [100, 'Trip name cannot exceed 100 characters']
        },
        length: {
            type: String,
            required: [true, 'Trip length is required'],
            trim: true,
            maxlength: [50, 'Trip length cannot exceed 50 characters']
        },
        start: {
            type: Date,
            required: [true, 'Start date is required']
        },
        resort: {
            type: String,
            required: [true, 'Resort name is required'],
            trim: true,
            maxlength: [100, 'Resort name cannot exceed 100 characters']
        },
        perPerson: {
            type: Number,
            required: [true, 'Price per person is required'],
            min: [0, 'Price per person cannot be negative'],
            max: [100000, 'Price per person exceeds allowed maximum']
        },
        image: {
            type: String,
            required: [true, 'Image filename is required'],
            trim: true,
            match: [/^[\w-]+\.(jpg|jpeg|png|webp)$/i, 'Image must be a valid filename (.jpg, .png, .webp)']
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
            minlength: [10, 'Description must be at least 10 characters'],
            maxlength: [2000, 'Description cannot exceed 2000 characters']
        }
    },
    {
        timestamps: true,
        strict: 'throw' 
    }
);

const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;