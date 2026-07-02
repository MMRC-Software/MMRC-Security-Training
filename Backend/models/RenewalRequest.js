import mongoose from 'mongoose';

const renewalRequestSchema = new mongoose.Schema(
    {
        employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
        requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // internal_trainer
        validityMonths: { type: Number, required: true },
        status: {
            type: String,
            enum: ['pending', 'approved_by_head', 'card_issued', 'rejected'],
            default: 'pending',
        },
        approvedByHead: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // dept_head
        approvedAt: { type: Date },
        issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // security
        remarks: String,
    },
    { timestamps: true }
);

const RenewalRequest = mongoose.model('RenewalRequest', renewalRequestSchema);
export default RenewalRequest;