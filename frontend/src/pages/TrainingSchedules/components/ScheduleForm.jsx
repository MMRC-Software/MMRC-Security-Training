import { useState, useEffect } from 'react';
import * as trainingService from '../../../services/trainingService';

const ScheduleForm = ({ initialData, onClose }) => {
    const [form, setForm] = useState({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        location: '',
        coaCapacity: 0,
        picCapacity: 0,
        othersCapacity: 0,
        picTotalMarks: 100,        // <-- new
        picPassingMarks: 40,       // <-- new
        nominationStartDate: '',
        nominationEndDate: '',
        createdBy: '',
    });

    useEffect(() => {
        if (initialData) {
            setForm({
                ...initialData,
                startDate: initialData.startDate?.slice(0, 16),
                endDate: initialData.endDate?.slice(0, 16),
                nominationStartDate: initialData.nominationStartDate?.slice(0, 16),
                nominationEndDate: initialData.nominationEndDate?.slice(0, 16),
                coaCapacity: initialData.coaCapacity || 0,
                picCapacity: initialData.picCapacity || 0,
                othersCapacity: initialData.othersCapacity || 0,
                picTotalMarks: initialData.picTotalMarks || 100,
                picPassingMarks: initialData.picPassingMarks || 40,
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setForm({
            ...form,
            [name]: type === 'number' ? Number(value) : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const total = (form.coaCapacity || 0) + (form.picCapacity || 0) + (form.othersCapacity || 0);
        if (total === 0) {
            alert('At least one capacity must be greater than 0');
            return;
        }
        // Validate PIC marks
        if (form.picTotalMarks <= 0 || form.picPassingMarks < 0 || form.picPassingMarks > form.picTotalMarks) {
            alert('PIC Passing Marks must be between 0 and PIC Total Marks');
            return;
        }
        if (initialData?._id) {
            await trainingService.updateSchedule(initialData._id, form);
        } else {
            await trainingService.createSchedule(form);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md overflow-y-auto max-h-screen">
                <h3 className="text-lg font-bold mb-4">{initialData ? 'Edit' : 'Add'} Schedule</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="Title"
                        className="w-full border p-2 rounded mt-2"
                        required
                    />
                    <input
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Description"
                        className="w-full border p-2 rounded mt-2"
                    />
                    <input
                        name="startDate"
                        type="datetime-local"
                        value={form.startDate}
                        onChange={handleChange}
                        className="w-full border p-2 rounded mt-2"
                        required
                    />
                    <input
                        name="endDate"
                        type="datetime-local"
                        value={form.endDate}
                        onChange={handleChange}
                        className="w-full border p-2 rounded mt-2"
                        required
                    />
                    <input
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="Location"
                        className="w-full border p-2 rounded mt-2"
                        required
                    />

                    <hr className="my-3" />
                    <h4 className="font-semibold">Capacities by Training Type</h4>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                        <div>
                            <label className="block text-xs font-medium">COA</label>
                            <input
                                name="coaCapacity"
                                type="number"
                                value={form.coaCapacity}
                                onChange={handleChange}
                                min="0"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium">PIC</label>
                            <input
                                name="picCapacity"
                                type="number"
                                value={form.picCapacity}
                                onChange={handleChange}
                                min="0"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium">Others</label>
                            <input
                                name="othersCapacity"
                                type="number"
                                value={form.othersCapacity}
                                onChange={handleChange}
                                min="0"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                    </div>

                    <hr className="my-3" />
                    <h4 className="font-semibold">PIC Exam Settings</h4>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                            <label className="block text-xs font-medium">Total Marks</label>
                            <input
                                name="picTotalMarks"
                                type="number"
                                value={form.picTotalMarks}
                                onChange={handleChange}
                                min="1"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium">Passing Marks</label>
                            <input
                                name="picPassingMarks"
                                type="number"
                                value={form.picPassingMarks}
                                onChange={handleChange}
                                min="0"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                    </div>

                    <hr className="my-3" />
                    <h4 className="font-semibold">Nomination Window</h4>
                    <input
                        name="nominationStartDate"
                        type="datetime-local"
                        value={form.nominationStartDate}
                        onChange={handleChange}
                        className="w-full border p-2 rounded mt-2"
                        required
                    />
                    <input
                        name="nominationEndDate"
                        type="datetime-local"
                        value={form.nominationEndDate}
                        onChange={handleChange}
                        className="w-full border p-2 rounded mt-2"
                        required
                    />
                    <input
                        name="createdBy"
                        value={form.createdBy}
                        onChange={handleChange}
                        placeholder="Created By (Name)"
                        className="w-full border p-2 rounded mt-2"
                        required
                    />

                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ScheduleForm;