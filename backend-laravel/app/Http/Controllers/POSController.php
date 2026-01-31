<?php

namespace App\Http\Controllers;

use App\Models\Categorie;
use App\Models\Produit;
use App\Models\Table;
use App\Models\Commande;
use App\Models\LigneCommande;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class POSController extends Controller
{
    public function index()
    {
        return Inertia::render('pos/index', [
            'categories' => Categorie::with('produits')->get(),
            'tables' => Table::where('status', '!=', 'reserved')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'table_id' => 'required|exists:tables,id',
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:produits,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        try {
            DB::beginTransaction();

            $total = 0;
            $itemsData = [];

            foreach ($validated['items'] as $item) {
                $product = Produit::find($item['id']);
                $lineTotal = $product->price * $item['quantity'];
                $total += $lineTotal;

                $itemsData[] = [
                    'product' => $product,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                    'total' => $lineTotal
                ];
            }

            $order = Commande::create([
                'table_id' => $validated['table_id'],
                'user_id' => auth()->id(),
                'status' => 'pending',
                'total' => $total,
            ]);

            foreach ($itemsData as $data) {
                LigneCommande::create([
                    'commande_id' => $order->id,
                    'produit_id' => $data['product']->id,
                    'quantity' => $data['quantity'],
                    'price' => $data['price'],
                    'total' => $data['total'],
                ]);
            }

            $table = Table::find($validated['table_id']);
            $table->update(['status' => 'occupied']);

            DB::commit();

            return redirect()->back();

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Error: ' . $e->getMessage()]);
        }
    }
}
