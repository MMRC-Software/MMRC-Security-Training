import RenewalRequest from '../models/RenewalRequest.js';
import Employee from '../models/Employee.js';
import Card from '../models/Card.js';

// Internal Trainer requests renewal for employees
export const requestRenewal = async (req, res) => {
    try {
        const { employeeIds, validityMonths } = req.body;
        if (!employeeIds || !Array.isArray(employeeIds) || !validityMonths) {
            return res.status(400).json({ message: 'employeeIds and validityMonths required' });
        }
        const internalTrainer = req.user;
        const deptId = internalTrainer.department;

        // Check that all employees belong to the department and have a card already
        const employees = await Employee.find({ _id: { $in: employeeIds }, department: deptId });
        if (employees.length !== employeeIds.length) {
            return res.status(400).json({ message: 'Some employees not found or not in your department' });
        }
        // Verify they have a card
        const cards = await Card.find({ employee: { $in: employeeIds } });
        const cardEmployeeIds = cards.map(c => c.employee.toString());
        const missing = employeeIds.filter(id => !cardEmployeeIds.includes(id.toString()));
        if (missing.length) {
            return res.status(400).json({ message: `Employees without card: ${missing.join(', ')}` });
        }

        // Create renewal requests
        const requests = await Promise.all(employeeIds.map(async (empId) => {
            const existing = await RenewalRequest.findOne({ employee: empId, status: { $in: ['pending', 'verified_by_safety'] } });
            if (existing) {
                return { employee: empId, status: 'already_pending' };
            }
            const request = await RenewalRequest.create({
                employee: empId,
                requestedBy: internalTrainer._id,
                validityMonths,
                status: 'pending',
            });
            return request;
        }));
        res.status(201).json(requests);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get pending renewals (for safety)
export const getPendingRenewals = async (req, res) => {
    try {
        const renewals = await RenewalRequest.find({ status: 'pending' })
            .populate('employee', 'firstName lastName email department')
            .populate('requestedBy', 'name');
        res.json(renewals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Safety verifies renewal
export const verifyRenewal = async (req, res) => {
    try {
        const { renewalId } = req.params;
        const { verified } = req.body; // true/false
        const renewal = await RenewalRequest.findById(renewalId);
        if (!renewal) return res.status(404).json({ message: 'Renewal not found' });
        if (renewal.status !== 'pending') {
            return res.status(400).json({ message: 'Renewal already processed' });
        }
        if (verified) {
            renewal.status = 'verified_by_safety';
            renewal.verifiedBy = req.user._id;
        } else {
            renewal.status = 'rejected';
            renewal.remarks = req.body.remarks || 'Rejected by Safety';
        }
        await renewal.save();
        res.json(renewal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Security issues renewed card (updates existing card with new validity)
export const issueRenewedCard = async (req, res) => {
    try {
        const { renewalId } = req.params;
        const renewal = await RenewalRequest.findById(renewalId).populate('employee');
        if (!renewal) return res.status(404).json({ message: 'Renewal not found' });
        if (renewal.status !== 'verified_by_safety') {
            return res.status(400).json({ message: 'Renewal not verified by safety' });
        }
        const card = await Card.findOne({ employee: renewal.employee._id });
        if (!card) return res.status(404).json({ message: 'Card not found' });
        // Update card: add renewal entry and extend validity
        card.renewals.push({
            renewalDate: new Date(),
            validityMonths: renewal.validityMonths,
            issuingAuthority: req.user.name || 'Security',
        });
        card.validityMonths = renewal.validityMonths; // or add to existing? We'll just update.
        await card.save();
        renewal.status = 'card_issued';
        renewal.issuedBy = req.user._id;
        await renewal.save();
        res.json({ card, renewal });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get renewal requests made by this internal trainer
export const getMyRenewalRequests = async (req, res) => {
    try {
        const requests = await RenewalRequest.find({ requestedBy: req.user._id })
            .populate('employee', 'firstName lastName email')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};