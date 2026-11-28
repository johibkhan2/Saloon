<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Stylist;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class StylistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Stylist::query();
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('name', 'like', '%' . $search . '%');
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
            'name' => 'required',
        ]);

        $item = Stylist::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Stylist created successfully',
            'data' => $item
        ], 201);
    }

    public function show(Stylist $stylist): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $stylist
        ]);
    }

    public function update(Request $request, Stylist $stylist): JsonResponse
    {
        $stylist->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Stylist updated successfully',
            'data' => $stylist
        ]);
    }

    public function destroy(Stylist $stylist): JsonResponse
    {
        $stylist->delete();

        return response()->json([
            'success' => true,
            'message' => 'Stylist deleted successfully'
        ]);
    }

}
