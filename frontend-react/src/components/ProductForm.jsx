import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { PhotoIcon, ArrowLeftIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import api from '../services/api';

const ProductForm = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        description: '',
        categorie_id: '',
        restaurant_id: '',
        image: null
    });
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        const fetchDependencies = async () => {
            // ... same fetch logic ...
            try {
                const [cats, rests] = await Promise.all([
                    api.get('/categories'),
                    api.get('/restaurants')
                ]);
                setCategories(cats.data);
                setRestaurants(rests.data);
            } catch (error) { console.error(error); }
        };
        fetchDependencies();

        if (isEditMode) {
            const fetchProduct = async () => {
                setLoading(true);
                try {
                    const response = await api.get(`/products/${id}`);
                    const prod = response.data;
                    setFormData({
                        name: prod.name,
                        price: prod.price,
                        description: prod.description || '',
                        categorie_id: prod.categorie_id,
                        restaurant_id: prod.restaurant_id,
                        image: null
                    });
                    if (prod.image_url) setImagePreview(prod.image_url);
                } catch (error) { console.error(error); }
                finally { setLoading(false); }
            };
            fetchProduct();
        }
    }, [id, isEditMode]);

    const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, image: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleDelete = async () => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
        setLoading(true);
        try {
            await api.delete(`/products/${id}`);
            navigate('/products');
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
        const data = new FormData();
        // ... append logic ...
        data.append('name', formData.name);
        data.append('price', formData.price);
        data.append('description', formData.description);
        data.append('categorie_id', formData.categorie_id);
        data.append('restaurant_id', formData.restaurant_id);
        if (formData.image) data.append('image', formData.image);
        if (isEditMode) data.append('_method', 'PUT');

        try {
            const url = isEditMode ? `/products/${id}` : '/products';
            await api.post(url, data, { headers: { 'Content-Type': 'multipart/form-data' } });
            navigate('/products');
        } catch (error) { console.error(error); }
        finally { setLoading(false); }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/products" className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-200 transition-colors shadow-sm">
                        <ArrowLeftIcon className="h-5 w-5" />
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                            {isEditMode ? 'Modifier le Produit' : 'Créer un Produit'}
                        </h2>
                        <p className="text-gray-500 text-sm">Remplissez les détails ci-dessous.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Image */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="card-modern p-6 text-center">
                        <h3 className="font-bold text-gray-900 mb-4 text-left">Image du produit</h3>
                        <div className="relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all bg-gray-50 aspect-square flex flex-col items-center justify-center">
                            {imagePreview ? (
                                <>
                                    <img src={imagePreview} alt="Aperçu" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <CloudArrowUpIcon className="h-10 w-10 text-white mb-2" />
                                        <span className="text-white font-bold text-sm">Changer l'image</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <PhotoIcon className="h-12 w-12 text-gray-300 mb-2 group-hover:text-indigo-500 transition-colors" />
                                    <span className="text-sm font-semibold text-gray-500 group-hover:text-indigo-600">Télécharger</span>
                                    <span className="text-xs text-gray-400 mt-1">PNG, JPG (Max 2MB)</span>
                                </>
                            )}
                            <input type="file" onChange={handleFileChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        </div>
                    </div>
                </div>

                {/* Right Column - Form */}
                <div className="lg:col-span-2">
                    <form onSubmit={handleSubmit} className="card-modern p-8 space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Nom du produit</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50 p-3.5 text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none text-sm font-medium"
                                    placeholder="Ex: Burger Deluxe"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide ml-1">Prix (FCFA)</label>
                                <input
                                    type="number"
                                    step="1"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50 p-3.5 text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none text-sm font-medium"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                className="block w-full rounded-xl border-gray-200 bg-gray-50 p-3.5 text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none text-sm font-medium resize-none"
                                placeholder="Décrivez le produit..."
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Catégorie</label>
                                <select
                                    name="categorie_id"
                                    value={formData.categorie_id}
                                    onChange={handleChange}
                                    required
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50 p-3.5 text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none text-sm font-medium cursor-pointer"
                                >
                                    <option value="">Sélectionner...</option>
                                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">Restaurant</label>
                                <select
                                    name="restaurant_id"
                                    value={formData.restaurant_id}
                                    onChange={handleChange}
                                    required
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50 p-3.5 text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none text-sm font-medium cursor-pointer"
                                >
                                    <option value="">Sélectionner...</option>
                                    {restaurants.map(rest => <option key={rest.id} value={rest.id}>{rest.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex items-center justify-end gap-3">
                            <Link to="/products" className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors">
                                Annuler
                            </Link>
                            {isEditMode && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={loading}
                                    className="px-5 py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-100 transition-colors disabled:opacity-70"
                                >
                                    Supprimer
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all disabled:opacity-70"
                            >
                                {loading ? 'Enregistrement...' : 'Enregistrer le produit'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductForm;
