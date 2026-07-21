import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Mail, Lock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const ManageUsers = ({ targetRole }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/users/dept');
            const filtered = res.data.data.filter(u => u.role === targetRole);
            setUsers(filtered);
        } catch (err) {
            // Error handled globally by interceptor
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
        setIsCreating(false);
    }, [targetRole]);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const loadingToast = toast.loading(`Creating ${targetRole}...`);
        try {
            await api.post('/users/dept', { email, password, role: targetRole });
            toast.success(`${targetRole} created successfully!`, { id: loadingToast });
            setEmail('');
            setPassword('');
            setIsCreating(false);
            fetchUsers();
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/users/dept/${id}`);
            toast.success('User deleted successfully');
            setUsers(users.filter(u => u._id !== id));
        } catch (err) {}
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Manage {targetRole}s</h1>
                    <p className="text-slate-500 mt-1">Add, view, and remove {targetRole.toLowerCase()}s in your department.</p>
                </div>
                <button
                    onClick={() => setIsCreating(!isCreating)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all font-semibold shadow-lg shadow-indigo-200"
                >
                    {isCreating ? <X size={20} /> : <Plus size={20} />}
                    {isCreating ? 'Cancel' : `Add ${targetRole}`}
                </button>
            </div>

            <AnimatePresence>
                {isCreating && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h3 className="text-lg font-bold text-slate-800 mb-4">Create New {targetRole}</h3>
                            <form onSubmit={handleCreateUser} className="flex flex-col md:flex-row gap-5 items-end">
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="email" required
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            value={email} onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="password" required minLength="6"
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            value={password} onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="w-full md:w-auto bg-slate-900 text-white px-8 py-2.5 rounded-xl hover:bg-slate-800 active:scale-95 transition-all font-bold">
                                    Save User
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-sm font-bold text-slate-600 uppercase tracking-wider">
                        <th className="p-5">User Email</th>
                        <th className="p-5 hidden md:table-cell">Department</th>
                        <th className="p-5 hidden sm:table-cell">Joined</th>
                        <th className="p-5 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                    {loading ? (
                        <tr><td colSpan="4" className="text-center p-10 text-slate-500 font-medium">Loading {targetRole.toLowerCase()}s...</td></tr>
                    ) : users.length === 0 ? (
                        <tr><td colSpan="4" className="text-center p-10 text-slate-500 font-medium">No {targetRole.toLowerCase()}s found. Start by adding one above.</td></tr>
                    ) : (
                        users.map((u, i) => (
                            <motion.tr
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                key={u._id} className="hover:bg-slate-50/50 transition-colors group"
                            >
                                <td className="p-5 font-semibold text-slate-800 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs uppercase">
                                        {u.email[0]}
                                    </div>
                                    {u.email}
                                </td>
                                <td className="p-5 text-slate-600 font-medium hidden md:table-cell">
                                    <span className="bg-slate-100 px-3 py-1 rounded-lg text-xs">{u.department}</span>
                                </td>
                                <td className="p-5 text-slate-500 text-sm hidden sm:table-cell">
                                    {new Date(u.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                </td>
                                <td className="p-5 flex justify-end">
                                    <button
                                        onClick={() => handleDelete(u._id)}
                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                        title="Delete User"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </motion.tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

export default ManageUsers;