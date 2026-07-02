import mongoose from 'mongoose';

const nominationSchema = new mongoose.Schema(
    {
        employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
        schedule: { type: mongoose.Schema.Types.ObjectId, ref: 'TrainingSchedule', required: true },
        trainingType: { type: String, enum: ['COA', 'PIC', 'Others'], required: true },
        marks: { type: Number, min: 0, max: 100 },
        nominatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        approvedByHead: { type: Boolean, default: false },
        approvedAt: { type: Date },
        sentToSecurity: { type: Boolean, default: false },
        status: {
            type: String,
            enum: ['nominated', 'approved', 'attended', 'absent', 'ready_for_card', 'card_issued', 'correction_requested'],
            default: 'nominated',
        },
        attendanceMarkedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        attendanceStatus: { type: String, enum: ['present', 'absent'] },
        photoUploadedByNominator: { type: Boolean, default: false },
        correctionRequest: {
            requestedFields: [String],
            remarks: String,
            requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            requestedAt: Date,
            resolved: { type: Boolean, default: false },
        },
        cardIssued: { type: Boolean, default: false },
        cardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Card' },
        // NEW: pass/fail flag
        isPassed: { type: Boolean, default: false },
    },
    { timestamps: true }
);

nominationSchema.index({ employee: 1, schedule: 1 }, { unique: true });

const Nomination = mongoose.model('Nomination', nominationSchema);
export default Nomination;