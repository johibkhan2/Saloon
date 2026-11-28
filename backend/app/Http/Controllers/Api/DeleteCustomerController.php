<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DeleteCustomer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DeleteCustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DeleteCustomer::query();
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('title', 'like', '%' . $search . '%');
        }
        $perPage = (int) $request->input('per_page', 15);
        $perPage = min(max($perPage, 5), 100);
        $page = (int) $request->input('page', 1);
        $items = $query->latest()->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => $items->items(),
            'pagination' => [
                'total' => $items->total(),
                'count' => $items->count(),
                'per_page' => $items->perPage(),
                'current_page' => $items->currentPage(),
                'total_pages' => $items->lastPage(),
                'has_more_pages' => $items->hasMorePages()
            ],
            'total' => $items->total(),
            'current_page' => $items->currentPage(),
            'last_page' => $items->lastPage(),
            'per_page' => $items->perPage()
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'amount' => 'nullable|numeric',
            'assigned_person' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'target_date' => 'nullable|date',
            'status' => 'nullable|string|max:255',
        ]);

        $item = DeleteCustomer::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'DeleteCustomer created successfully',
            'data' => $item
        ], 201);
    }

    public function show(DeleteCustomer $deletecustomer): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $deletecustomer]);
    }

    public function update(Request $request, DeleteCustomer $deletecustomer): JsonResponse
    {
        $deletecustomer->update($request->all());
        return response()->json(['success' => true, 'message' => 'DeleteCustomer updated successfully', 'data' => $deletecustomer]);
    }

    public function destroy(DeleteCustomer $deletecustomer): JsonResponse
    {
        $deletecustomer->delete();
        return response()->json(['success' => true, 'message' => 'DeleteCustomer deleted successfully']);
    }
}
