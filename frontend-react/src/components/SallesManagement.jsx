import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';

const SallesManagement = ({ restaurantId }) => {
    const [salles, setSalles] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newSalleName, setNewSalleName] = useState('');
    const [editingSalle, setEditingSalle] = useState(null);
    const [editName, setEditName] = useState('');

    useEffect(() => {
        if (restaurantId) fetchSalles();
    }, [restaurantId]);

    const fetchSalles = async () => {
        try {
            // Updated to fetch salles for specific restaurant if backend supports filtering, 
            // but for now checking standard endpoint. 
            // Actually, querying ALL salles is bad if we have multiple restaurants. 
            // Better to filter by restaurant_id in backend.
            const response = await api.get(`/salles?restaurant_id=${restaurantId}`);
            setSalles(response.data);
        } catch (error) {
            console.error('Error fetching salles:', error);
        }
    };

    const handleAddSalle = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/salles', {
                name: newSalleName,
                restaurant_id: restaurantId
            });
            setSalles([...salles, response.data]);
            setNewSalleName('');
            setIsAdding(false);
        } catch (error) {
            console.error('Error adding salle:', error);
        }
    };

    const handleUpdateSalle = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(`/salles/${editingSalle.id}`, { name: editName });
            setSalles(salles.map(s => s.id === editingSalle.id ? response.data : s));
            setEditingSalle(null);
        } catch (error) {
            console.error('Error updating salle:', error);
        }
    };

    const handleDeleteSalle = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette salle ?')) return;
        try {
            await api.delete(`/salles/${id}`);
            setSalles(salles.filter(s => s.id !== id));
        } catch (error) {
            console.error('Error deleting salle:', error);
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Gestion des Salles</h3>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"
                >
                    <Plus size={18} />
                    Nouvelle Salle
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddSalle} className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-slate-600 mb-1">Nom de la salle</label>
                            <input
                                type="text"
                                value={newSalleName}
                                onChange={(e) => setNewSalleName(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                                placeholder="Ex: Terrasse, Salle Principale..."
                                required
                            />
                        </div>
                        <button type="submit" className="px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700">Enregistrer</button>
                        <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-500 hover:text-slate-700">Annuler</button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {salles.map(salle => (
                    <div key={salle.id} className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-shadow relative group">
                        {editingSalle?.id === salle.id ? (
                            <form onSubmit={handleUpdateSalle} className="flex gap-2">
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="flex-1 px-3 py-1 rounded-lg border border-slate-200 text-sm"
                                    autoFocus
                                />
                                <button type="submit" className="p-1 text-green-600 hover:bg-green-50 rounded-lg">
                                    <Save size={18} />
                                </button>
                                <button type="button" onClick={() => setEditingSalle(null)} className="p-1 text-red-500 hover:bg-red-50 rounded-lg">
                                    <X size={18} />
                                </button>
                            </form>
                        ) : (
                            <>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-slate-800">{salle.name}</h4>
                                        <p className="text-sm text-slate-500">{salle.tables?.length || 0} tables</p>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => { setEditingSalle(salle); setEditName(salle.name); }}
                                            className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSalle(salle.id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SallesManagement;
