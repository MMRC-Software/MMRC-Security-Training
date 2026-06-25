import mongoose from 'mongoose';

const trainingScheduleSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: String,
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        location: { type: String, required: true },
        capacity: { type: Number, required: true, min: 1 },
        nominationStartDate: { type: Date, required: true },
        nominationEndDate: { type: Date, required: true },
        status: {
            type: String,
            enum: ['draft', 'nomination_open', 'nomination_closed', 'in_progress', 'completed', 'cancelled'],
            default: 'draft',
        },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // trainer
    },
    { timestamps: true }
);

const TrainingSchedule = mongoose.model('TrainingSchedule', trainingScheduleSchema);
export default TrainingSchedule;