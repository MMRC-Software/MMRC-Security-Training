import RenewalRequest from '../models/RenewalRequest.js';
import Employee from '../models/Employee.js';
import Card from '../models/Card.js';

// Internal Trainer requests renewal for employees (COA only)
export const requestRenewal = async (req, res) => {
    try {
        const { employeeIds, validityMonths } = req.body;
        if (!employeeIds || !Array.isArray(employeeIds) || !validityMonths) {
            return res.status(400).json({ message: 'employeeIds and validityMonths required' });
        }
        const internalTrainer = req.user;
        const deptId = internalTrainer.department;

        const employees = await Employee.find({ _id: { $in: employeeIds }, department: deptId });
        if (employees.length !== employeeIds.length) {
            return res.status(400).json({ message: 'Some employees not found or not in your department' });
        }

        const cards = await Card.find({ employee: { $in: employeeIds } });
        const cardMap = {};
        cards.forEach(c => cardMap[c.employee.toString()] = c);

        const missing = [], notCOA = [];
        employeeIds.forEach(id => {
            const idStr = id.toString();
            if (!cardMap[idStr]) missing.push(idStr);
            else if (cardMap[idStr].trainingType !== 'COA') notCOA.push(idStr);
        });

        if (missing.length) return res.status(400).json({ message: `Employees without card: ${missing.join(', ')}` });
        if (notCOA.length) return res.status(400).json({ message: `Only COA cards can be renewed. Invalid: ${notCOA.join(', ')}` });

        const requests = await Promise.all(employeeIds.map(async (empId) => {
            const existing = await RenewalRequest.findOne({
                employee: empId,
                status: { $in: ['pending', 'approved_by_head'] }
            });
            if (existing) return { employee: empId, status: 'already_pending' };
            return await RenewalRequest.create({
                employee: empId,
                requestedBy: internalTrainer._id,
                validityMonths,
                status: 'pending',
            });
        }));
        res.status(201).json(requests);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Department Head: get pending renewals
export const getPendingRenewalsForHead = async (req, res) => {
    try {
        const deptHead = req.user;
        const deptId = deptHead.department;
        // Only get renewals for employees in this department
        const renewals = await RenewalRequest.find({ status: 'pending' })
            .populate({
                path: 'employee',
                match: { department: deptId },
                select: 'firstName lastName email department'
            })
            .populate('requestedBy', 'name')
            .populate('approvedByHead', 'name')
            .populate('issuedBy', 'name');
        // Filter out null employees (not in department)
        const filtered = renewals.filter(r => r.employee !== null);
        res.json(filtered);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Department Head approves renewal
export const approveRenewal = async (req, res) => {
    try {
        const { renewalId } = req.params;
        const { approved } = req.body; // true/false
        const deptHead = req.user;
        const renewal = await RenewalRequest.findById(renewalId).populate('employee');
        if (!renewal) return res.status(404).json({ message: 'Renewal not found' });
        if (renewal.employee.department.toString() !== deptHead.department.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        if (renewal.status !== 'pending') {
            return res.status(400).json({ message: 'Renewal already processed' });
        }
        if (approved) {
            renewal.status = 'approved_by_head';
            renewal.approvedByHead = deptHead._id;
            renewal.approvedAt = new Date();
            renewal.remarks = req.body.remarks || 'Approved by Head';
        } else {
            renewal.status = 'rejected';
            renewal.remarks = req.body.remarks || 'Rejected by Head';
        }
        await renewal.save();
        res.json(renewal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Security: get renewals approved by Head (ready for issuance)
export const getApprovedRenewals = async (req, res) => {
    try {
        const renewals = await RenewalRequest.find({ status: 'approved_by_head' })
            .populate('employee', 'firstName lastName email')
            .populate('requestedBy', 'name')
            .populate('approvedByHead', 'name')
            .sort({ updatedAt: -1 });
        res.json(renewals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Security issues renewed card
export const issueRenewedCard = async (req, res) => {
    try {
        const { renewalId } = req.params;
        const renewal = await RenewalRequest.findById(renewalId).populate('employee');
        if (!renewal) return res.status(404).json({ message: 'Renewal not found' });
        if (renewal.status !== 'approved_by_head') {
            return res.status(400).json({ message: 'Renewal not approved by Head' });
        }
        const card = await Card.findOne({ employee: renewal.employee._id });
        if (!card) return res.status(404).json({ message: 'Card not found' });

        card.renewals.push({
            renewalDate: new Date(),
            validityMonths: renewal.validityMonths,
            issuingAuthority: req.user.name || 'Security',
        });
        card.validityMonths = renewal.validityMonths;
        await card.save();

        renewal.status = 'card_issued';
        renewal.issuedBy = req.user._id;
        await renewal.save();

        res.json({ card, renewal });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Internal Trainer: get my requests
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

// Get employees in the internal trainer's department that have COA cards
export const getEmployeesWithCOACards = async (req, res) => {
    try {
        const internalTrainer = req.user;
        const deptId = internalTrainer.department;
        // Find employees in department
        const employees = await Employee.find({ department: deptId });
        // Find cards for these employees, filter COA
        const cards = await Card.find({ employee: { $in: employees.map(e => e._id) }, trainingType: 'COA' });
        const cardEmployeeIds = cards.map(c => c.employee.toString());
        const eligible = employees.filter(e => cardEmployeeIds.includes(e._id.toString()));
        res.json(eligible);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};