import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Restaurant {
    id: number;
    name: string;
    address: string;
    phone: string;
}

interface Props {
    restaurant: Restaurant;
}

export default function Edit({ restaurant }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Restaurants',
            href: '/restaurants',
        },
        {
            title: 'Edit',
            href: `/restaurants/${restaurant.id}/edit`,
        },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: restaurant.name,
        address: restaurant.address,
        phone: restaurant.phone,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/restaurants/${restaurant.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Restaurant" />

            <div className="max-w-2xl mx-auto p-4">
                <div className="rounded-xl border border-sidebar-border bg-sidebar p-6 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">Edit Restaurant</h2>

                    <form onSubmit={submit} className="space-y-4">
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
                            <Label htmlFor="address">Address</Label>
                            <Input
                                id="address"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                required
                            />
                            {errors.address && <p className="text-sm text-red-500">{errors.address}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                required
                            />
                            {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={processing}>
                                Update Restaurant
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
