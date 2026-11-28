<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appoinment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AppoinmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Appoinment::query();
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
            'one_to_many' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|string|max:255',
        ]);

        $item = Appoinment::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Appoinment created successfully',
            'data' => $item
        ], 201);
    }

    public function show(Appoinment $appoinment): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $appoinment]);
    }

    public function update(Request $request, Appoinment $appoinment): JsonResponse
    {
        $appoinment->update($request->all());
        return response()->json(['success' => true, 'message' => 'Appoinment updated successfully', 'data' => $appoinment]);
    }

    public function destroy(Appoinment $appoinment): JsonResponse
    {
        $appoinment->delete();
        return response()->json(['success' => true, 'message' => 'Appoinment deleted successfully']);
    }
}
