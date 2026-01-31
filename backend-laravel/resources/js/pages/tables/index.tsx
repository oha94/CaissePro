import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash, Edit, Plus } from 'lucide-react';

interface Restaurant {
    id: number;
    name: string;
}

interface Salle {
    id: number;
    name: string;
    restaurant: Restaurant;
}

interface Table {
    id: number;
    number: string;
    salle_id: number;
    status: 'available' | 'occupied' | 'reserved';
    salle?: Salle;
}

interface Props {
    tables: Table[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tables',
        href: '/tables',
    },
];

export default function Index({ tables }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this table?')) {
            destroy(`/tables/${id}`);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'available': return 'bg-green-500 hover:bg-green-600';
            case 'occupied': return 'bg-red-500 hover:bg-red-600';
            case 'reserved': return 'bg-yellow-500 hover:bg-yellow-600';
            default: return 'bg-gray-500';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tables" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Tables</h1>
                    <Link href="/tables/create">
                        <Button className="flex items-center gap-2">
                            <Plus size={16} />
                            Add Table
                        </Button>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-sidebar-accent text-sidebar-foreground">
                            <tr>
                                <th className="p-4 font-medium">Numéro</th>
                                <th className="p-4 font-medium">Salle</th>
                                <th className="p-4 font-medium">Restaurant</th>
                                <th className="p-4 font-medium">Statut</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border">
                            {tables.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-4 text-center text-muted-foreground">
                                        Aucune table trouvée.
                                    </td>
                                </tr>
                            ) : (
                                tables.map((table) => (
                                    <tr key={table.id} className="hover:bg-sidebar-accent/50 transition-colors">
                                        <td className="p-4">{table.number}</td>
                                        <td className="p-4">{table.salle?.name || '-'}</td>
                                        <td className="p-4">{table.salle?.restaurant?.name || '-'}</td>
                                        <td className="p-4">
                                            <Badge className={getStatusColor(table.status)}>
                                                {table.status}
                                            </Badge>
                                        </td>
                                        <td className="p-4 flex justify-end gap-2 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/tables/${table.id}/edit`}>
                                                    <Button variant="outline" size="sm">
                                                        <Edit size={14} />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDelete(table.id)}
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
