import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema({
    trainingName: { type: String, required: true },
    dateTime: { type: Date, required: true },
    nominationStartDate: { type: Date, required: true },
    nominationLastDate: { type: Date, required: true },
    trainerName: { type: String, required: true },
    location: { type: String, required: true },
    capacity: { type: Number, required: true },
    enrolledCount: { type: Number, default: 0 },
    type: { type: String, enum: ['COA', 'PIC', 'Others'], required: true },
    status: { type: String, enum: ['Upcoming', 'Completed'], default: 'Upcoming' }
}, { timestamps: true });

export default mongoose.model('Schedule', scheduleSchema);