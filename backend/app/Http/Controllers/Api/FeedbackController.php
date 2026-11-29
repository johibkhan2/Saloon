<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class FeedbackController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Feedback::query();
        $perPage = min(max((int) $request->input('per_page', 15), 5), 100);
        $items = $query->latest()->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $items->items(),
            'total' => $items->total(),
            'current_page' => $items->currentPage(),
            'last_page' => $items->lastPage()
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $item = Feedback::create($request->all());
        return response()->json(['success' => true, 'data' => $item], 201);
    }

    public function show(Feedback $item): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function update(Request $request, Feedback $item): JsonResponse
    {
        $item->update($request->all());
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function destroy(Feedback $item): JsonResponse
    {
        $item->delete();
        return response()->json(['success' => true, 'message' => 'Feedback deleted successfully']);
    }
}
