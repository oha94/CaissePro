import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const UserForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role_id: '',
        restaurant_id: '',
    });
    const [roles, setRoles] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchMetadata();
        if (isEdit) {
            fetchUser();
        }
    }, [id]);

    const fetchMetadata = async () => {
        try {
            const [rolesRes, restosRes] = await Promise.all([
                api.get('/roles'),
                api.get('/restaurants')
            ]);
            setRoles(rolesRes.data);
            setRestaurants(restosRes.data);

            // Set default restaurant to current context if creating
            const contextRestoId = localStorage.getItem('caissepro_restaurant_id');
            if (!isEdit && contextRestoId) {
                setFormData(prev => ({ ...prev, restaurant_id: contextRestoId }));
            }
        } catch (error) {
            console.error("Error loading metadata", error);
        }
    };

    const fetchUser = async () => {
        try {
            const response = await api.get(`/users/${id}`);
            const { name, email, role_id, restaurant_id } = response.data;
            setFormData({ name, email, password: '', role_id: role_id || '', restaurant_id: restaurant_id || '' });
        } catch (error) {
            console.error("Error fetching user", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const dataToSend = { ...formData };
            if (!dataToSend.password) delete dataToSend.password; // Don't send empty password on edit
            if (!dataToSend.restaurant_id) dataToSend.restaurant_id = null; // Send null explicitly if empty

            if (isEdit) {
                await api.put(`/users/${id}`, dataToSend);
            } else {
                await api.post('/users', dataToSend);
            }
            navigate('/users');
        } catch (error) {
            console.error("Error saving user", error);
            alert("Erreur lors de l'enregistrement");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">{isEdit ? 'Modifier' : 'Nouveau'} Membre</h1>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Nom complet</label>
                    <input
                        type="text"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                    <input
                        type="email"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        {isEdit ? 'Nouveau mot de passe (laisser vide pour conserver)' : 'Mot de passe'}
                    </label>
                    <input
                        type="password"
                        required={!isEdit}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                        minLength={8}
                    />
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Rôle</label>
                        <select
                            required
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800 appearance-none cursor-pointer"
                            value={formData.role_id}
                            onChange={e => setFormData({ ...formData, role_id: e.target.value })}
                        >
                            <option value="">Sélectionner...</option>
                            {roles.map(role => (
                                <option key={role.id} value={role.id}>{role.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Restaurant</label>
                        <select
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-slate-800 appearance-none cursor-pointer"
                            value={formData.restaurant_id}
                            onChange={e => setFormData({ ...formData, restaurant_id: e.target.value })}
                        >
                            <option value="">-- Aucun (Global) --</option>
                            {restaurants.map(r => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-1">Laissez vide pour un accès global (Admin seulement).</p>
                    </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/users')}
                        className="px-6 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-50 transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-brand-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserForm;
