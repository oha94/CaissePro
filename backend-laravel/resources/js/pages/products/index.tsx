import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Trash, Edit, Plus } from 'lucide-react';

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
    image: string | null;
    restaurant?: Restaurant;
    categorie?: Categorie;
}

interface Props {
    products: Product[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Products',
        href: '/products',
    },
];

export default function Index({ products }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this product?')) {
            destroy(`/products/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Products</h1>
                    <Link href="/products/create">
                        <Button className="flex items-center gap-2">
                            <Plus size={16} />
                            Add Product
                        </Button>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-sidebar-accent text-sidebar-foreground">
                            <tr>
                                <th className="p-4 font-medium">Image</th>
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Price</th>
                                <th className="p-4 font-medium">Category</th>
                                <th className="p-4 font-medium">Restaurant</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border">
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-4 text-center text-muted-foreground">
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id} className="hover:bg-sidebar-accent/50 transition-colors">
                                        <td className="p-4">
                                            {product.image ? (
                                                <img
                                                    src={`/storage/${product.image}`}
                                                    alt={product.name}
                                                    className="w-12 h-12 object-cover rounded"
                                                />
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
                                                    No Img
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">{product.name}</td>
                                        <td className="p-4 font-mono">{product.price} €</td>
                                        <td className="p-4">{product.categorie?.name || '-'}</td>
                                        <td className="p-4">{product.restaurant?.name || '-'}</td>
                                        <td className="p-4 flex justify-end gap-2 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/products/${product.id}/edit`}>
                                                    <Button variant="outline" size="sm">
                                                        <Edit size={14} />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDelete(product.id)}
                                                >
                                                    <Trash size={14} />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
