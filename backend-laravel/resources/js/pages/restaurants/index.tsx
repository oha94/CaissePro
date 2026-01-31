import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Trash, Edit, Plus } from 'lucide-react';

interface Restaurant {
    id: number;
    name: string;
    address: string;
    phone: string;
}

interface Props {
    restaurants: Restaurant[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Restaurants',
        href: '/restaurants',
    },
];

export default function Index({ restaurants }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this restaurant?')) {
            destroy(`/restaurants/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Restaurants" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Restaurants</h1>
                    <Link href="/restaurants/create">
                        <Button className="flex items-center gap-2">
                            <Plus size={16} />
                            Add Restaurant
                        </Button>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-sidebar-accent text-sidebar-foreground">
                            <tr>
                                <th className="p-4 font-medium">Nom</th>
                                <th className="p-4 font-medium">Adresse</th>
                                <th className="p-4 font-medium">Téléphone</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border">
                            {restaurants.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-4 text-center text-muted-foreground">
                                        Aucun restaurant trouvé.
                                    </td>
                                </tr>
                            ) : (
                                restaurants.map((restaurant) => (
                                    <tr key={restaurant.id} className="hover:bg-sidebar-accent/50 transition-colors">
                                        <td className="p-4">{restaurant.name}</td>
                                        <td className="p-4">{restaurant.address}</td>
                                        <td className="p-4">{restaurant.phone}</td>
                                        <td className="p-4 flexjustify-end gap-2 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/restaurants/${restaurant.id}/edit`}>
                                                    <Button variant="outline" size="sm">
                                                        <Edit size={14} />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDelete(restaurant.id)}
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
