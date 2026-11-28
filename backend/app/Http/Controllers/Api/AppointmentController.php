<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AppointmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Appointment::query();
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('service_id', 'like', '%' . $search . '%');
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
            'service_id' => 'required',
        ]);

        $item = Appointment::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Appointment created successfully',
            'data' => $item
        ], 201);
    }

    public function show(Appointment $appointment): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $appointment
        ]);
    }

    public function update(Request $request, Appointment $appointment): JsonResponse
    {
        $appointment->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Appointment updated successfully',
            'data' => $appointment
        ]);
    }

    public function destroy(Appointment $appointment): JsonResponse
    {
        $appointment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Appointment deleted successfully'
        ]);
    }

}
