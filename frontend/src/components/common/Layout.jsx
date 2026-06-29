import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = ({ children }) => {
    const [open, setOpen] = useState(false);

    const toggleDrawer = () => setOpen(prev => !prev);
    const closeDrawer = () => setOpen(false);

    return (
        <div className="min-h-screen bg-white flex overflow-x-hidden">

            {/* Overlay */}
            {open && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
                    onClick={closeDrawer}
                />
            )}

            {/* Sidebar */}
            <div
                className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50
                transform transition-transform duration-300 ease-in-out
                ${open ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <Sidebar onClose={closeDrawer} />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen">
                <Topbar toggleDrawer={toggleDrawer} />

                <main className="p-6 bg-white flex-1">
                    {children}
                </main>
            </div>

        </div>
    );
};

export default Layout;