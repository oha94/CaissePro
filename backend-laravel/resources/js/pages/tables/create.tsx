import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Restaurant {
    id: number;
    name: string;
}

interface Salle {
    id: number;
    name: string;
    restaurant: Restaurant;
}

interface Props {
    salles: Salle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tables',
        href: '/tables',
    },
    {
        title: 'Create',
        href: '/tables/create',
    },
];

export default function Create({ salles }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        number: '',
        salle_id: '',
        status: 'available',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/tables');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Table" />

            <div className="max-w-2xl mx-auto p-4">
                <div className="rounded-xl border border-sidebar-border bg-sidebar p-6 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">New Table</h2>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="salle_id">Salle</Label>
                            <select
                                id="salle_id"
                                value={data.salle_id}
                                onChange={(e) => setData('salle_id', e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                required
                            >
                                <option value="">Select Salle</option>
                                {salles.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} ({s.restaurant?.name})
                                    </option>
                                ))}
                            </select>
                            {errors.salle_id && <p className="text-sm text-red-500">{errors.salle_id}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="number">Table Number/Name</Label>
                            <Input
                                id="number"
                                value={data.number}
                                onChange={(e) => setData('number', e.target.value)}
                                required
                            />
                            {errors.number && <p className="text-sm text-red-500">{errors.number}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                required
                            >
                                <option value="available">Available</option>
                                <option value="occupied">Occupied</option>
                                <option value="reserved">Reserved</option>
                            </select>
                            {errors.status && <p className="text-sm text-red-500">{errors.status}</p>}
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={processing}>
                                Create Table
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
