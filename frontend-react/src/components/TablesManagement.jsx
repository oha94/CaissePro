import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Edit, Trash2, X, Save, Square } from 'lucide-react';

const TablesManagement = ({ restaurantId }) => {
    const [tables, setTables] = useState([]);
    const [salles, setSalles] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [editingTable, setEditingTable] = useState(null);

    // Form states
    const [number, setNumber] = useState('');
    const [salleId, setSalleId] = useState('');
    const [status, setStatus] = useState('available');

    useEffect(() => {
        if (restaurantId) {
            fetchTables();
            fetchSalles();
        }
    }, [restaurantId]);

    const fetchTables = async () => {
        try {
            const response = await api.get(`/tables?restaurant_id=${restaurantId}`);
            setTables(response.data);
        } catch (error) {
            console.error('Error fetching tables:', error);
        }
    };

    const fetchSalles = async () => {
        try {
            const response = await api.get(`/salles?restaurant_id=${restaurantId}`);
            setSalles(response.data);
        } catch (error) {
            console.error('Error fetching salles:', error);
        }
    };

    const handleAddTable = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                number,
                salle_id: salleId && salleId !== "" ? parseInt(salleId) : null,
                status,
                restaurant_id: restaurantId
            };
            const response = await api.post('/tables', payload);
            // Refresh logic to get the full salle object if needed or just push
            // To be safe and simple, let's re-fetch or construct manually. 
            // The API response returns the table. 
            // We can push it, but we might want the salle name for display, 
            // so let's just refetch tables ideally, or find the salle in our list.
            const newTable = response.data;
            if (newTable.salle_id) {
                newTable.salle = salles.find(s => s.id === parseInt(newTable.salle_id));
            }
            setTables([...tables, newTable]);

            resetForm();
            setIsAdding(false);
        } catch (error) {
            console.error('Error adding table:', error);
        }
    };

    const handleUpdateTable = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                number,
                salle_id: salleId && salleId !== "" ? parseInt(salleId) : null,
                status
            };
            const response = await api.put(`/tables/${editingTable.id}`, payload);

            const updatedTable = response.data;
            if (updatedTable.salle_id) {
                updatedTable.salle = salles.find(s => s.id === parseInt(updatedTable.salle_id));
            }

            setTables(tables.map(t => t.id === editingTable.id ? updatedTable : t));
            setEditingTable(null);
            resetForm();
        } catch (error) {
            console.error('Error updating table:', error);
        }
    };

    const handleDeleteTable = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette table ?')) return;
        try {
            await api.delete(`/tables/${id}`);
            setTables(tables.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting table:', error);
        }
    };

    const startEdit = (table) => {
        setEditingTable(table);
        setNumber(table.number);
        setSalleId(table.salle_id || '');
        setStatus(table.status);
    };

    const resetForm = () => {
        setNumber('');
        setSalleId('');
        setStatus('available');
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Gestion des Tables</h3>
                <button
                    onClick={() => { setIsAdding(true); resetForm(); setEditingTable(null); }}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200"
                >
                    <Plus size={18} />
                    Nouvelle Table
                </button>
            </div>

            {(isAdding || editingTable) && (
                <form onSubmit={editingTable ? handleUpdateTable : handleAddTable} className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Numéro/Nom</label>
                            <input
                                type="text"
                                value={number}
                                onChange={(e) => setNumber(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                                placeholder="Ex: 12, A1, VIP..."
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Salle (Optionnel)</label>
                            <select
                                value={salleId}
                                onChange={(e) => setSalleId(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                            >
                                <option value="">Aucune salle</option>
                                {salles.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                            >
                                <option value="available">Disponible</option>
                                <option value="occupied">Occupée</option>
                                <option value="reserved">Réservée</option>
                            </select>
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700">
                                {editingTable ? 'Mettre à jour' : 'Ajouter'}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setIsAdding(false); setEditingTable(null); resetForm(); }}
                                className="px-4 py-2 text-slate-500 hover:text-slate-700"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-100 text-left">
                            <th className="py-3 px-4 font-semibold text-slate-600">Numéro</th>
                            <th className="py-3 px-4 font-semibold text-slate-600">Salle</th>
                            <th className="py-3 px-4 font-semibold text-slate-600">Status</th>
                            <th className="py-3 px-4 font-semibold text-slate-600 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tables.map(table => (
                            <tr key={table.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                <td className="py-3 px-4 font-medium text-slate-800">{table.number}</td>
                                <td className="py-3 px-4 text-slate-600">
                                    {table.salle ? (
                                        <span className="px-2 py-1 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium">
                                            {table.salle.name}
                                        </span>
                                    ) : (
                                        <span className="text-slate-400 italic text-sm">Aucune</span>
                                    )}
                                </td>
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${table.status === 'available' ? 'bg-emerald-50 text-emerald-600' :
                                        table.status === 'occupied' ? 'bg-red-50 text-red-600' :
                                            'bg-amber-50 text-amber-600'
                                        }`}>
                                        {table.status === 'available' ? 'Disponible' :
                                            table.status === 'occupied' ? 'Occupée' : 'Réservée'}
                                    </span>
                                </td>
                                <td className="py-3 px-4 flex justify-end gap-2">
                                    <button
                                        onClick={() => startEdit(table)}
                                        className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteTable(table.id)}
                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TablesManagement;
