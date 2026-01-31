import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';

import SallesManagement from './SallesManagement';
import TablesManagement from './TablesManagement';

const RestaurantForm = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('details'); // 'details', 'layout'

    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEditMode) {
            const fetchRestaurant = async () => {
                try {
                    const response = await api.get(`/restaurants/${id}`);
                    const { name, address, phone } = response.data;
                    setFormData({ name, address: address || '', phone: phone || '' });
                } catch (error) {
                    console.error('Error fetching restaurant:', error);
                }
            };
            fetchRestaurant();
        }
    }, [id, isEditMode]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditMode) {
                await api.put(`/restaurants/${id}`, formData);
            } else {
                await api.post('/restaurants', formData);
            }
            navigate('/restaurants');
        } catch (error) {
            console.error('Error saving restaurant:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto mt-10 px-4">
            <div className="mb-8 pl-4 border-l-4 border-violet-500">
                <h2 className="text-3xl font-bold text-slate-900">
                    {isEditMode ? formData.name || 'Modifier le Restaurant' : 'Nouveau Restaurant'}
                </h2>
                <p className="text-slate-500 mt-2">Gérez les informations et l'agencement.</p>
            </div>

            {isEditMode && (
                <div className="flex gap-4 mb-8 border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('details')}
                        className={`pb-4 text-sm font-semibold transition-colors relative ${activeTab === 'details' ? 'text-violet-600' : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Informations
                        {activeTab === 'details' && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-violet-600 rounded-t-full" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('layout')}
                        className={`pb-4 text-sm font-semibold transition-colors relative ${activeTab === 'layout' ? 'text-violet-600' : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Tables & Salles
                        {activeTab === 'layout' && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-violet-600 rounded-t-full" />
                        )}
                    </button>
                </div>
            )}

            {activeTab === 'details' ? (
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 max-w-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-800 ml-1">Nom de l'établissement</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="block w-full rounded-xl border-slate-200 bg-slate-50 p-4 text-slate-900 shadow-sm focus:border-violet-500 focus:ring-violet-500/20 transition-all outline-none focus:bg-white"
                                placeholder="Ex: Le Gourmet"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-800 ml-1">Adresse complète</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="block w-full rounded-xl border-slate-200 bg-slate-50 p-4 text-slate-900 shadow-sm focus:border-violet-500 focus:ring-violet-500/20 transition-all outline-none focus:bg-white"
                                placeholder="Ex: 12 Rue de la Paix, 75000 Paris"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-800 ml-1">Numéro de téléphone</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="block w-full rounded-xl border-slate-200 bg-slate-50 p-4 text-slate-900 shadow-sm focus:border-violet-500 focus:ring-violet-500/20 transition-all outline-none focus:bg-white"
                                placeholder="Ex: 01 23 45 67 89"
                            />
                        </div>

                        <div className="pt-6 flex items-center gap-4">
                            <Link to="/restaurants" className="flex-1 px-4 py-3.5 rounded-xl text-center text-sm font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 transition-colors">
                                Annuler
                            </Link>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-4 py-3.5 rounded-xl bg-violet-600 text-white font-bold text-sm shadow-lg shadow-violet-200 hover:bg-violet-700 hover:-translate-y-0.5 transition-all disabled:opacity-50"
                            >
                                {loading ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <SallesManagement restaurantId={id} />
                    <TablesManagement restaurantId={id} />
                </div>
            )}
        </div>
    );
};

export default RestaurantForm;
