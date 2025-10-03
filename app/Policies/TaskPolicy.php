<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class TaskPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Task $task): bool
    {
        return $user->company_id === $task->company_id;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['owner', 'manager']);
    }

    public function update(User $user, Task $task): bool
    {
        return $user->company_id === $task->company_id &&
            (in_array($user->role, ['owner', 'manager']) ||
                $task->assignedUsers->contains($user->id));
    }

    public function delete(User $user, Task $task): bool
    {
        return $user->company_id === $task->company_id &&
            in_array($user->role, ['owner', 'manager']);
    }

    public function assignUsers(User $user, Task $task): bool
    {
        return $user->company_id === $task->company_id &&
            in_array($user->role, ['owner', 'manager']);
    }
}
