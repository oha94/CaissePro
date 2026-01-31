import { Head, useForm, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Restaurant {
    id: number;
    name: string;
}

interface Categorie {
    id: number;
    name: string;
}

interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
    restaurant_id: number;
    categorie_id: number;
    image: string | null;
}

interface Props {
    product: Product;
    restaurants: Restaurant[];
    categories: Categorie[];
}

export default function Edit({ product, restaurants, categories }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Products',
            href: '/products',
        },
        {
            title: 'Edit',
            href: `/products/${product.id}/edit`,
        },
    ];

    const { data, setData, post, processing, errors } = useForm({
        _method: 'put',
        name: product.name,
        price: product.price.toString(),
        description: product.description || '',
        image: null as File | null,
        categorie_id: product.categorie_id,
        restaurant_id: product.restaurant_id,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/products/${product.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Product" />

            <div className="max-w-2xl mx-auto p-4">
                <div className="rounded-xl border border-sidebar-border bg-sidebar p-6 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">Edit Product</h2>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="restaurant_id">Restaurant</Label>
                                <select
                                    id="restaurant_id"
                                    value={data.restaurant_id}
                                    onChange={(e) => setData('restaurant_id', Number(e.target.value))}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    required
                                >
                                    <option value="">Select Restaurant</option>
                                    {restaurants.map((r) => (
                                        <option key={r.id} value={r.id}>{r.name}</option>
                                    ))}
                                </select>
                                {errors.restaurant_id && <p className="text-sm text-red-500">{errors.restaurant_id}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="categorie_id">Category</Label>
                                <select
                                    id="categorie_id"
                                    value={data.categorie_id}
                                    onChange={(e) => setData('categorie_id', Number(e.target.value))}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                {errors.categorie_id && <p className="text-sm text-red-500">{errors.categorie_id}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                            />
                            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price">Price</Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                value={data.price}
                                onChange={(e) => setData('price', e.target.value)}
                                required
                            />
                            {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="image">Image (Leave empty to keep current)</Label>
                            {product.image && (
                                <div className="mb-2">
                                    <img src={`/storage/${product.image}`} alt="Current" className="w-20 h-20 object-cover rounded" />
                                </div>
                            )}
                            <Input
                                id="image"
                                type="file"
                                onChange={(e) => setData('image', e.target.files ? e.target.files[0] : null)}
                                accept="image/*"
                            />
                            {errors.image && <p className="text-sm text-red-500">{errors.image}</p>}
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={processing}>
                                Update Product
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
