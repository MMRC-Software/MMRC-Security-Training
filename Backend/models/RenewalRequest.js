import mongoose from 'mongoose';

const renewalRequestSchema = new mongoose.Schema(
    {
        employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
        requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // internal_trainer
        validityMonths: { type: Number, required: true },
        status: {
            type: String,
            enum: ['pending', 'verified_by_safety', 'card_issued', 'rejected'],
            default: 'pending',
        },
        verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // safety
        issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // security
        remarks: String,
    },
    { timestamps: true }
);

const RenewalRequest = mongoose.model('RenewalRequest', renewalRequestSchema);
export default RenewalRequest;