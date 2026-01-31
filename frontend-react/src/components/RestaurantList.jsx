import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrashIcon, PencilSquareIcon, MapPinIcon, PhoneIcon, PlusIcon } from '@heroicons/react/24/outline';
import api from '../services/api';

const RestaurantList = () => {
    const [user, setUser] = useState(null);
    const [restaurants, setRestaurants] = useState([]);

    useEffect(() => {
        fetchUserInfo();
        fetchRestaurants();
    }, []);

    const fetchUserInfo = async () => {
        try {
            const res = await api.get('/user');
            setUser(res.data);
        } catch (e) {
            console.error("Failed to fetch user");
        }
    };

    const fetchRestaurants = async () => {
        try {
            const response = await api.get('/restaurants');
            setRestaurants(response.data);
        } catch (error) {
            console.error('Error fetching restaurants:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr ?')) {
            try {
                await api.delete(`/restaurants/${id}`);
                setRestaurants(restaurants.filter(r => r.id !== id));
            } catch (error) {
                console.error('Error deleting restaurant:', error);
            }
        }
    };

    const isAdmin = user?.role?.name === 'Admin';
    const isManager = user?.role?.name === 'Manager';

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center bg-white/50 backdrop-blur-sm p-4 rounded-[2rem] border border-white/50 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-teal-900 ml-2">
                        {isManager ? 'Mon Restaurant' : 'Gestion des Restaurants'}
                    </h2>
                </div>
                {isAdmin && (
                    <Link to="/restaurants/new" className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-teal-200 hover:bg-teal-700 transition-all hover:-translate-y-0.5">
                        <PlusIcon className="h-5 w-5" />
                        <span>Nouveau</span>
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map((restaurant) => (
                    <div key={restaurant.id} className="glass-card p-6 group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center text-3xl shadow-sm border border-teal-100 group-hover:bg-teal-600 transition-colors duration-300">
                                🏪
                            </div>
                            <div className="flex gap-2">
                                <Link to={`/restaurants/${restaurant.id}/edit`} className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-colors">
                                    <PencilSquareIcon className="h-5 w-5" />
                                </Link>
                                {isAdmin && (
                                    <button onClick={() => handleDelete(restaurant.id)} className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <h3 className="text-xl font-bold text-gray-900 mb-2">{restaurant.name}</h3>

                        {/* Display Managers if Admin */}
                        {isAdmin && restaurant.users && restaurant.users.length > 0 && (
                            <div className="mb-4 text-xs bg-indigo-50 text-indigo-700 p-2 rounded-lg border border-indigo-100">
                                <span className="font-bold block mb-1">Gérant(s):</span>
                                {restaurant.users.map(u => (
                                    <div key={u.id}>• {u.name} ({u.email})</div>
                                ))}
                            </div>
                        )}

                        {isAdmin && (!restaurant.users || restaurant.users.length === 0) && (
                            <div className="mb-4 text-xs bg-orange-50 text-orange-700 p-2 rounded-lg border border-orange-100">
                                <span className="font-bold">Aucun gérant assigné</span>
                            </div>
                        )}

                        <div className="space-y-3 pt-2 border-t border-dashed border-gray-100">
                            <div className="flex items-start text-sm text-gray-500 bg-white/50 p-2 rounded-lg">
                                <MapPinIcon className="h-5 w-5 mr-3 text-teal-500 shrink-0" />
                                <span>{restaurant.address || 'Adresse inconnue'}</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-500 bg-white/50 p-2 rounded-lg">
                                <PhoneIcon className="h-5 w-5 mr-3 text-teal-500 shrink-0" />
                                <span>{restaurant.phone || 'Non renseigné'}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {restaurants.length === 0 && (
                <div className="text-center py-20 bg-white/40 rounded-[2.5rem] border border-dashed border-gray-300">
                    <p className="text-gray-500 font-medium">Aucun restaurant trouvé.</p>
                </div>
            )}
        </div>
    );
};

export default RestaurantList;
