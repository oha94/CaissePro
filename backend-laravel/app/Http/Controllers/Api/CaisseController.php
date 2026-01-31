<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\CaisseSession;
use App\Models\Commande;
use App\Models\Payment;
use App\Models\Caisse;
use Illuminate\Support\Facades\DB;

class CaisseController extends Controller
{
    public function getStatus(Request $request)
    {
        $user = $request->user();
        $restaurantId = $user->restaurant_id;

        // Find active session for this user/restaurant
        $session = CaisseSession::where('user_id', $user->id)
            ->whereNull('closed_at')
            ->latest()
            ->first();

        return response()->json([
            'session' => $session
        ]);
    }

    public function openSession(Request $request)
    {
        $request->validate([
            'opening_balance' => 'required|numeric|min:0'
        ]);

        $user = $request->user();

        // Check if session already exists
        $existing = CaisseSession::where('user_id', $user->id)
            ->whereNull('closed_at')
            ->first();

        if ($existing) {
            return response()->json(['message' => 'Une session est déjà ouverte.'], 400);
        }

        // Find or create a default Caisse for the restaurant if not exists
        // In real app, user might select a specific register.
        $caisse = Caisse::firstOrCreate(
            ['restaurant_id' => $user->restaurant_id],
            ['name' => 'Caisse Principale']
        );

        $session = CaisseSession::create([
            'caisse_id' => $caisse->id,
            'user_id' => $user->id,
            'opened_at' => now(),
            'opening_balance' => $request->opening_balance,
        ]);

        return response()->json($session, 201);
    }

    public function closeSession(Request $request)
    {
        $request->validate([
            'closing_balance' => 'required|numeric|min:0'
        ]);

        $user = $request->user();

        $session = CaisseSession::where('user_id', $user->id)
            ->whereNull('closed_at')
            ->firstOrFail();

        $session->update([
            'closed_at' => now(),
            'closing_balance' => $request->closing_balance
        ]);

        return response()->json($session);
    }

    public function getPendingOrders(Request $request)
    {
        // Get orders that are not paid
        // Assuming 'served' or 'pending' are billable. 'completed' or 'paid' are done.
        $orders = Commande::with(['table', 'items.produit'])
            ->where('restaurant_id', $request->user()->restaurant_id)
            ->whereIn('status', ['pending', 'served'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    public function processPayment(Request $request, $commandeId)
    {
        $request->validate([
            'payment_method' => 'required|string|in:cash,card,wave,orange_money,mtn_money,moov_money',
            'amount' => 'required|numeric|min:0'
        ]);

        $user = $request->user();
        $session = CaisseSession::where('user_id', $user->id)
            ->whereNull('closed_at')
            ->first();

        if (!$session) {
            return response()->json(['message' => 'Aucune session de caisse ouverte.'], 400);
        }

        $commande = Commande::where('restaurant_id', $user->restaurant_id)->findOrFail($commandeId);

        if ($commande->status === 'paid') {
            return response()->json(['message' => 'Commande déjà payée.'], 400);
        }

        try {
            DB::beginTransaction();

            Payment::create([
                'commande_id' => $commande->id,
                'caisse_session_id' => $session->id,
                'amount' => $request->amount, // Usually full amount, but could be partial
                'payment_method' => $request->payment_method
            ]);

            // For now, assume full payment closes the order
            $commande->update([
                'status' => 'paid',
                'total' => $commande->items->sum('total') // Ensure total is accurate or rely on stored total
            ]);

            // Clean up table status
            if ($commande->table) {
                $commande->table->update(['status' => 'free']);
            }

            DB::commit();
            return response()->json(['message' => 'Paiement effectué', 'commande' => $commande]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur lors du paiement: ' . $e->getMessage()], 500);
        }
    }
    public function createOrder(Request $request)
    {
        $user = $request->user();
        $session = CaisseSession::where('user_id', $user->id)
            ->whereNull('closed_at')
            ->first();

        if (!$session) {
            return response()->json(['message' => 'Aucune session de caisse ouverte.'], 400);
        }

        // Remove duplicate validation block (lines 168-175 in original were duplicates/conflict)
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:produits,id',
            'items.*.quantity' => 'required|integer|min:1',
            // Payment fields are now optional for "Order Taking"
            'payment_method' => 'nullable|string|in:cash,card,wave,orange_money,mtn_money,moov_money',
            'amount' => 'nullable|numeric|min:0',
            'table_id' => 'nullable|exists:tables,id'
        ]);

        try {
            DB::beginTransaction();

            // Calculate total and prepare items data
            $totalOrder = 0;
            $ligneCommandesData = [];

            foreach ($request->items as $itemData) {
                $produit = \App\Models\Produit::find($itemData['id']);
                // Check if product belongs to restaurant
                if ($produit->restaurant_id !== $user->restaurant_id) {
                    throw new \Exception("Produit invalide pour ce restaurant.");
                }

                $lineTotal = $produit->price * $itemData['quantity'];
                $totalOrder += $lineTotal;

                $ligneCommandesData[] = [
                    'produit_id' => $produit->id,
                    'quantity' => $itemData['quantity'],
                    'price' => $produit->price,
                    'total' => $lineTotal
                ];
            }

            // Determine status: if payment provided -> paid, else -> pending
            // BUT: simple Counter orders (no table) usually imply immediate payment, unless we allow 'pending counter order'?
            // For now, if table_id is set and no payment -> pending. 
            // If counter (no table) and no payment -> likely an error or 'pick up later', let's set pending too.
            $status = $request->payment_method ? 'paid' : 'pending';

            // Create Order
            $commande = Commande::create([
                'user_id' => $user->id,
                'restaurant_id' => $user->restaurant_id,
                'table_id' => $request->table_id ?? null,
                'status' => $status,
                'total' => $totalOrder
            ]);

            // Create Line Items
            foreach ($ligneCommandesData as $data) {
                $commande->items()->create($data);
            }

            // Handle Payment if provided
            if ($request->payment_method) {
                Payment::create([
                    'commande_id' => $commande->id,
                    'caisse_session_id' => $session->id,
                    'amount' => $request->amount,
                    'payment_method' => $request->payment_method
                ]);
            } else {
                // If pending and table, set table busy
                if ($commande->table_id) {
                    \App\Models\Table::where('id', $commande->table_id)->update(['status' => 'busy']);
                }
            }

            DB::commit();
            return response()->json(['message' => 'Commande créée avec succès', 'commande' => $commande]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur lors de la commande: ' . $e->getMessage()], 500);
        }
    }

    public function payTable(Request $request, \App\Models\Table $table)
    {
        $request->validate([
            'payment_method' => 'required|string|in:cash,card,wave,orange_money,mtn_money,moov_money',
            'amount' => 'required|numeric|min:0'
        ]);

        $user = $request->user();
        $session = CaisseSession::where('user_id', $user->id)
            ->whereNull('closed_at')
            ->first();

        if (!$session) {
            return response()->json(['message' => 'Aucune session de caisse ouverte.'], 400);
        }

        // Find all pending orders for this table
        $orders = Commande::where('table_id', $table->id)
            ->where('restaurant_id', $user->restaurant_id)
            ->whereIn('status', ['pending', 'served'])
            ->get();

        if ($orders->isEmpty()) {
            return response()->json(['message' => 'Aucune commande à payer pour cette table.'], 400);
        }

        try {
            DB::beginTransaction();

            // For each order, create a payment record
            foreach ($orders as $order) {
                Payment::create([
                    'commande_id' => $order->id,
                    'caisse_session_id' => $session->id,
                    'amount' => $order->total,
                    'payment_method' => $request->payment_method
                ]);

                $order->update(['status' => 'paid']);
            }

            // Free the table
            $table->update(['status' => 'available']);

            DB::commit();
            return response()->json(['message' => 'Table encaissée avec succès', 'orders_count' => $orders->count()]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur lors du paiement: ' . $e->getMessage()], 500);
        }
    }


    public function getSalesHistory(Request $request)
    {
        $user = $request->user();
        if ($user->role->name !== 'Admin' && $user->role->name !== 'Manager') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $query = Commande::where('restaurant_id', $user->restaurant_id)
            ->where('status', 'paid')
            ->with(['items.produit', 'payments', 'table', 'user'])
            ->orderBy('created_at', 'desc');

        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('created_at', [$request->start_date . ' 00:00:00', $request->end_date . ' 23:59:59']);
        } elseif ($request->has('date')) {
            $query->whereDate('created_at', $request->date);
        } else {
            // Default: Today if no params? Or recent 100?
            // Let's keep recent 100 as fallback if nothing is sent, but UI will send range usually.
            $query->take(100);
        }

        $sales = $query->get();

        return response()->json($sales);
    }
}
