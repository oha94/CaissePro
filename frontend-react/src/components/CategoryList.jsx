import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrashIcon, PencilSquareIcon, PlusIcon, TagIcon } from '@heroicons/react/24/outline';
import api from '../services/api';

const CategoryList = () => {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
            try {
                await api.delete(`/categories/${id}`);
                setCategories(categories.filter(c => c.id !== id));
            } catch (error) {
                console.error('Error deleting category:', error);
            }
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Catégories</h2>
                    <p className="text-gray-500 mt-1">Organisez votre menu.</p>
                </div>
                <Link to="/categories/new" className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all">
                    <PlusIcon className="h-5 w-5" />
                    <span>Nouvelle Catégorie</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map((category) => (
                    <div key={category.id} className="card-modern p-6 flex flex-col justify-between group hover:border-indigo-200 transition-all">
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm">
                                <TagIcon className="h-6 w-6" />
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Link to={`/categories/${category.id}/edit`} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                    <PencilSquareIcon className="h-5 w-5" />
                                </Link>
                                <button onClick={() => handleDelete(category.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                    <TrashIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900 text-lg mb-1">{category.name}</h3>
                            <p className="text-xs text-gray-400 font-mono uppercase tracking-wide">ID: {category.id}</p>
                        </div>
                    </div>
                ))}
            </div>
            {categories.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                    <p className="text-gray-500">Aucune catégorie existante.</p>
                </div>
            )}
        </div>
    );
};

export default CategoryList;
