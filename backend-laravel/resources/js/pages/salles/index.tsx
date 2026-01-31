import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Trash, Edit, Plus } from 'lucide-react';

interface Restaurant {
    id: number;
    name: string;
}

interface Salle {
    id: number;
    name: string;
    restaurant_id: number;
    restaurant?: Restaurant;
    tables_count?: number;
}

interface Props {
    salles: Salle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Salles',
        href: '/salles',
    },
];

export default function Index({ salles }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this salle?')) {
            destroy(`/salles/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Salles" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Salles</h1>
                    <Link href="/salles/create">
                        <Button className="flex items-center gap-2">
                            <Plus size={16} />
                            Add Salle
                        </Button>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-sidebar-accent text-sidebar-foreground">
                            <tr>
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Restaurant</th>
                                <th className="p-4 font-medium">Tables</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border">
                            {salles.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-4 text-center text-muted-foreground">
                                        No salles found.
                                    </td>
                                </tr>
                            ) : (
                                salles.map((salle) => (
                                    <tr key={salle.id} className="hover:bg-sidebar-accent/50 transition-colors">
                                        <td className="p-4">{salle.name}</td>
                                        <td className="p-4">{salle.restaurant?.name || '-'}</td>
                                        <td className="p-4">{salle.tables_count || 0}</td>
                                        <td className="p-4 flex justify-end gap-2 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/salles/${salle.id}/edit`}>
                                                    <Button variant="outline" size="sm">
                                                        <Edit size={14} />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDelete(salle.id)}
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
