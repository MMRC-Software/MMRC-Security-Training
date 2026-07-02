import mongoose from 'mongoose';

const trainingScheduleSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: String,
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        location: { type: String, required: true },
        coaCapacity: { type: Number, default: 0 },
        picCapacity: { type: Number, default: 0 },
        othersCapacity: { type: Number, default: 0 },
        nominationStartDate: { type: Date, required: true },
        nominationEndDate: { type: Date, required: true },
        // NEW FIELDS for PIC grading
        picTotalMarks: { type: Number, default: 100 },
        picPassingMarks: { type: Number, default: 40 },
        status: {
            type: String,
            enum: ['draft', 'nomination_open', 'nomination_closed', 'in_progress', 'completed', 'cancelled'],
            default: 'draft',
        },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

const TrainingSchedule = mongoose.model('TrainingSchedule', trainingScheduleSchema);
export default TrainingSchedule;