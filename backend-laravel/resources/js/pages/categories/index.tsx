import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Trash, Edit, Plus } from 'lucide-react';

interface Restaurant {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
    restaurant_id: number;
    restaurant?: Restaurant;
}

interface Props {
    categories: Category[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Categories',
        href: '/categories',
    },
];

export default function Index({ categories }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            destroy(`/categories/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categories" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Categories</h1>
                    <Link href="/categories/create">
                        <Button className="flex items-center gap-2">
                            <Plus size={16} />
                            Add Category
                        </Button>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-sidebar-accent text-sidebar-foreground">
                            <tr>
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Restaurant</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border">
                            {categories.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="p-4 text-center text-muted-foreground">
                                        No categories found.
                                    </td>
                                </tr>
                            ) : (
                                categories.map((category) => (
                                    <tr key={category.id} className="hover:bg-sidebar-accent/50 transition-colors">
                                        <td className="p-4">{category.name}</td>
                                        <td className="p-4">{category.restaurant?.name || '-'}</td>
                                        <td className="p-4 flex justify-end gap-2 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/categories/${category.id}/edit`}>
                                                    <Button variant="outline" size="sm">
                                                        <Edit size={14} />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDelete(category.id)}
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
