<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = Customer::latest()->paginate(15);
        return response()->json(['success' => true, 'data' => $items->items(), 'total' => $items->total()]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'booking_date' => 'nullable|date',
            'booking_slot' => 'nullable|string|max:100',
        ]);
        $item = Customer::create($request->all());
        return response()->json(['success' => true, 'data' => $item], 201);
    }

    public function show(Customer $customer): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $customer]);
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $customer->update($request->all());
        return response()->json(['success' => true, 'data' => $customer]);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        $customer->delete();
        return response()->json(['success' => true, 'message' => 'Deleted successfully']);
    }
}
