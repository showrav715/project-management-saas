<?php
namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    public function index(): JsonResponse
    {
        $tasks = Task::with(['project', 'creator', 'assignedUsers'])->get();
        return response()->json($tasks);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', Task::class);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'project_id' => 'required|exists:projects,id',
            'due_date' => 'nullable|date',
        ]);

        $task = Task::create([
            ...$validated,
            'company_id' => auth()->user()->company_id,
            'created_by' => auth()->id(),
            'status' => 'pending',
        ]);

        return response()->json($task->load(['project', 'assignedUsers']), 201);
    }

    public function show(Task $task): JsonResponse
    {
        Gate::authorize('view', $task);

        $task->load(['project', 'creator', 'assignedUsers']);
        return response()->json($task);
    }

    public function update(Request $request, Task $task): JsonResponse
    {
        Gate::authorize('update', $task);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:pending,in_progress,completed',
            'due_date' => 'nullable|date',
        ]);

        $task->update($validated);

        return response()->json($task->load(['project', 'assignedUsers']));
    }

    public function destroy(Task $task): JsonResponse
    {
        Gate::authorize('delete', $task);

        $task->delete();
        return response()->json(null, 204);
    }

       public function assignUsers(Request $request, Task $task): JsonResponse
    {
        Gate::authorize('assignUsers', $task);

        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
        ]);

        // Use transaction to ensure data consistency
        DB::transaction(function () use ($task, $request) {
            // Sync users with company_id
            $syncData = [];
            foreach ($request->user_ids as $userId) {
                $syncData[$userId] = [
                    'company_id' => auth()->user()->company_id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
            
            $task->assignedUsers()->sync($syncData);
        });

        return response()->json($task->load('assignedUsers'));
    }

    public function getProjectTasks(Project $project): JsonResponse
    {
        Gate::authorize('view', $project);

        $tasks = $project->tasks()->with(['creator', 'assignedUsers'])->get();
        return response()->json($tasks);
    }
}
