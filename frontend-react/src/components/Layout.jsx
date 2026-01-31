import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
    Squares2X2Icon,
    ShoppingBagIcon,
    TagIcon,
    BuildingStorefrontIcon,
    ArrowRightOnRectangleIcon,
    MagnifyingGlassIcon,
    BellIcon,
    DocumentTextIcon, // Used for Ventes
    Cog6ToothIcon,
    ChevronUpDownIcon,
    UsersIcon
} from '@heroicons/react/24/solid';
import api from '../services/api';

const Layout = () => {
    // ... (keep existing state)
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [restaurants, setRestaurants] = useState([]);
    const [currentRestaurant, setCurrentRestaurant] = useState(null);

    useEffect(() => {
        // ... existing useEffect ...
        const fetchContext = async () => {
            try {
                // Fetch current user
                const userRes = await api.get('/user');
                const currentUser = userRes.data;
                setUser(currentUser);

                const response = await api.get('/restaurants');
                setRestaurants(response.data);

                const storedId = localStorage.getItem('caissepro_restaurant_id');
                const isAdmin = currentUser.role && currentUser.role.name === 'Admin';
                const isManager = currentUser.role && currentUser.role.name === 'Manager';

                if (storedId) {
                    if (storedId === 'all' && isAdmin) {
                        setCurrentRestaurant({ id: 'all', name: 'Vue Globale', address: 'Administration' });
                    } else {
                        const found = response.data.find(r => r.id === parseInt(storedId));
                        if (found) setCurrentRestaurant(found);
                        else if (isAdmin) selectRestaurant({ id: 'all', name: 'Vue Globale', address: 'Administration' });
                        else if (response.data.length > 0) selectRestaurant(response.data[0]);
                    }
                } else if (response.data.length > 0) {
                    // Default
                    if (isAdmin) {
                        selectRestaurant({ id: 'all', name: 'Vue Globale', address: 'Administration' });
                    } else {
                        selectRestaurant(response.data[0]);
                    }
                }
            } catch (error) {
                console.error("Failed to load context", error);
            }
        };
        fetchContext();
    }, []);

    // ... (keep selectRestaurant and handleRestaurantChange and handleLogout)

    const selectRestaurant = (restaurant) => {
        setCurrentRestaurant(restaurant);
        localStorage.setItem('caissepro_restaurant_id', restaurant.id);
        window.location.reload();
    };

    const handleRestaurantChange = (e) => {
        const value = e.target.value;
        if (value === 'all') {
            selectRestaurant({ id: 'all', name: 'Vue Globale', address: 'Administration' });
            return;
        }

        const rId = parseInt(value);
        const r = restaurants.find(rest => rest.id === rId);
        if (r) {
            selectRestaurant(r);
        }
    };

    const handleLogout = async () => {
        localStorage.removeItem('caissepro_restaurant_id');
        window.location.href = '/login';
    };

    let navigation = [
        { name: 'Dashboard', href: '/', icon: Squares2X2Icon },
        { name: 'Ventes', href: '/sales', icon: DocumentTextIcon, managerOnly: true },
        { name: 'Produits', href: '/products', icon: ShoppingBagIcon },
        { name: 'Catégories', href: '/categories', icon: TagIcon },
        { name: 'Restaurants', href: '/restaurants', icon: BuildingStorefrontIcon, adminOnly: true }, // Marked adminOnly explicitly
        { name: 'Équipe', href: '/users', icon: UsersIcon },
        { name: 'Caisse', href: '/caisse', icon: BuildingStorefrontIcon },
    ];

    // Filter navigation
    if (user && user.role) {
        const roleName = user.role.name;

        // Specific logic for Manager: Restore/Rename 'Restaurants' before filtering
        if (roleName === 'Manager') {
            const restItem = navigation.find(i => i.href === '/restaurants');
            if (restItem) {
                restItem.name = 'Mon Restaurant';
                delete restItem.adminOnly; // Unmark so it passes the filter
            }
        }

        // Hide Admin items if not Admin
        if (roleName !== 'Admin') {
            navigation = navigation.filter(item => !item.adminOnly);
        }

        // Hide Manager items if not Manager AND not Admin (so only Admin and Manager see them)
        if (roleName !== 'Manager' && roleName !== 'Admin') {
            navigation = navigation.filter(item => !item.managerOnly);
        }
    }

    const isAdmin = user?.role?.name === 'Admin';

    return (
        <div className="flex h-screen w-full bg-[#FAFAFA] text-slate-600 font-sans overflow-hidden">
            {/* Soft Sidebar */}
            <aside className="w-[280px] flex flex-col p-6 z-20 h-full">
                <div className="mb-8">
                    <div className="flex items-center gap-3 px-2 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-lg shadow-brand-500/20">
                            <span className="font-bold text-sm">CP</span>
                        </div>
                        <span className="text-lg font-bold text-slate-800 tracking-tight">CaissePro</span>
                    </div>

                    {/* Context Switcher - Only visible/editable efficiently if Admin or multiple restaurants */}
                    <div className="relative">
                        <select
                            disabled={!isAdmin}
                            className={`w-full appearance-none bg-white border border-slate-200 text-slate-700 py-3 pl-4 pr-10 rounded-2xl font-bold text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm ${isAdmin ? 'cursor-pointer' : 'cursor-default bg-slate-50 text-slate-500'}`}
                            value={currentRestaurant?.id || ''}
                            onChange={handleRestaurantChange}
                        >
                            <option value="" disabled>Choisir un restaurant...</option>
                            {isAdmin && <option value="all">🌍 Vue Globale (Tous)</option>}
                            {restaurants.map(r => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                        </select>
                        {isAdmin && <ChevronUpDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {navigation.map((item) => {
                        const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                className={`flex items-center px-5 py-4 rounded-[1.25rem] transition-all duration-300 group font-medium ${isActive
                                    ? 'bg-white text-brand-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
                                    : 'text-slate-500 hover:bg-white hover:text-slate-700'
                                    }`}
                            >
                                <item.icon className={`h-6 w-6 mr-4 transition-colors ${isActive ? 'text-brand-500' : 'text-slate-300 group-hover:text-brand-400'}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-6 border-t border-dashed border-slate-200 space-y-2">
                    <button
                        onClick={handleLogout}
                        className="flex items-center px-5 py-3 rounded-2xl text-slate-500 hover:bg-white hover:text-slate-800 transition-colors w-full font-medium text-sm"
                    >
                        <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3 text-slate-300" />
                        Déconnexion
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full bg-white rounded-l-[3rem] shadow-[-20px_0_60px_rgba(0,0,0,0.02)] overflow-hidden">
                <header className="h-24 px-10 flex items-center justify-between flex-shrink-0">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            {navigation.find(item => item.href === location.pathname || (item.href !== '/' && location.pathname.startsWith(item.href)))?.name || 'Tableau de bord'}
                        </h2>
                        {currentRestaurant && (
                            <p className="text-sm text-brand-500 font-medium mt-1">
                                {currentRestaurant.name} • {currentRestaurant.address || 'Gérant'}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="pl-6 border-l border-slate-100 flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-slate-700">{user?.name || 'Utilisateur'}</p>
                                <p className="text-xs text-slate-400">{user?.role?.name || 'Rôle'}</p>
                            </div>
                            <img
                                src={`https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=8b5cf6&color=fff&rounded=true`}
                                alt="Profile"
                                className="w-10 h-10 rounded-full shadow-md shadow-brand-500/20"
                            />
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-auto px-10 pb-10 scroll-smooth">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
