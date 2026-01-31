import React, { useEffect, useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import api from '../services/api';

const ClientLayout = () => {
    const { restaurantId } = useParams();
    const [restaurant, setRestaurant] = useState(null);

    useEffect(() => {
        if (restaurantId) {
            // Save context for API calls if needed, though for public GETs we might pass it explicitly
            // But if we reuse components that rely on the header/localStorage, we can set it here too.
            // Ideally public API endpoints shouldn't require the header if the ID is in the URL, 
            // but for consistency with our backend scope logic, we might need to send it.
            // However, the backend Scope logic for 'request param' is what we might rely on for public routes?
            // Actually our scope checks Auth USER -> RestaurantID OR Header. 
            // We should ensure public calls send the header or we modify Scope to check Route param too.
            // Let's set it in localStorage for now to reuse our interceptor logic easily?
            // OR better: pass it explicitly in queries.
            // For now, let's just fetch the restaurant details to show in header.

            api.get(`/restaurants/${restaurantId}`)
                .then(res => setRestaurant(res.data))
                .catch(err => console.error("Restaurant not found", err));
        }
    }, [restaurantId]);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
            {/* Simple Clean Header */}
            <header className="bg-white px-6 py-4 shadow-sm sticky top-0 z-50">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-brand-600">
                            {restaurant ? restaurant.name : 'CaissePro'}
                        </h1>
                        {restaurant && (
                            <p className="text-xs text-slate-500 font-medium">{restaurant.address}</p>
                        )}
                    </div>
                    {/* Cart Icon could go here */}
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path fillRule="evenodd" d="M7.5 6v.75H5.513c-.96 0-1.764.724-1.902 1.679l-1.492 10.3c-.22 1.516.944 2.771 2.476 2.771h14.81c1.532 0 2.696-1.255 2.476-2.771l-1.492-10.3c-.138-.955-.942-1.679-1.902-1.679H16.5V6a4.5 4.5 0 10-9 0zM12 3a3 3 0 00-3 3v.75h6V6a3 3 0 00-3-3zm-3 8.25a3 3 0 013 3 3 3 0 013-3 1.5 1.5 0 010 3 4.5 4.5 0 11-9 0 1.5 1.5 0 010-3z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto p-6 pb-20">
                <Outlet context={{ restaurant }} />
            </main>
        </div>
    );
};

export default ClientLayout;
