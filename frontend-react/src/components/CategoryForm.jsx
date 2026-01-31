import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';

const CategoryForm = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEditMode) {
            const fetchCategory = async () => {
                try {
                    const response = await api.get(`/categories/${id}`);
                    setName(response.data.name);
                } catch (error) {
                    console.error('Error fetching category:', error);
                }
            };
            fetchCategory();
        }
    }, [id, isEditMode]);

    const handleDelete = async () => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) return;
        setLoading(true);
        try {
            await api.delete(`/categories/${id}`);
            navigate('/categories');
        } catch (error) {
            console.error(error);
            alert('Erreur lors de la suppression');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditMode) {
                await api.put(`/categories/${id}`, { name });
            } else {
                await api.post('/categories', { name });
            }
            navigate('/categories');
        } catch (error) {
            console.error('Error saving category:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto mt-10">
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold text-gray-900">
                    {isEditMode ? 'Modifier la Catégorie' : 'Nouvelle Catégorie'}
                </h2>
                <p className="text-gray-500 mt-2">Créez une catégorie pour organiser vos produits.</p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 border border-gray-100">
                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-900 ml-1">Nom de la catégorie</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="block w-full rounded-xl border-gray-200 bg-gray-50 p-4 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-lg transition-all outline-none focus:bg-white"
                            placeholder="Ex: Entrées"
                        />
                    </div>

                    <div className="pt-4 flex items-center gap-4">
                        <Link to="/categories" className="flex-1 px-4 py-3.5 rounded-xl text-center text-sm font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors">
                            Annuler
                        </Link>
                        {isEditMode && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={loading}
                                className="flex-1 px-4 py-3.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-100 transition-colors disabled:opacity-50"
                            >
                                Supprimer
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 hover:shadow-indigo-600/40 hover:-translate-y-0.5 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CategoryForm;
