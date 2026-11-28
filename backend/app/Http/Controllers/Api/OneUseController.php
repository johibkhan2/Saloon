<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OneUse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class OneUseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = OneUse::query();
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('oneuse_title', 'like', '%' . $search . '%');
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
            'oneuse_title' => 'required|string|max:255',
            'quantity' => 'nullable|integer',
            'assigned_person' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'target_date' => 'nullable|date',
            'status' => 'nullable|string|max:255',
        ]);

        $item = OneUse::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'OneUse created successfully',
            'data' => $item
        ], 201);
    }

    public function show(OneUse $oneuse): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $oneuse]);
    }

    public function update(Request $request, OneUse $oneuse): JsonResponse
    {
        $oneuse->update($request->all());
        return response()->json(['success' => true, 'message' => 'OneUse updated successfully', 'data' => $oneuse]);
    }

    public function destroy(OneUse $oneuse): JsonResponse
    {
        $oneuse->delete();
        return response()->json(['success' => true, 'message' => 'OneUse deleted successfully']);
    }
}
