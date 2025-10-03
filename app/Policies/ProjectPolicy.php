<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ProjectPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Project $project): bool
    {
        return $user->company_id === $project->company_id;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['owner', 'manager']);
    }

    public function update(User $user, Project $project): bool
    {
        return $user->company_id === $project->company_id &&
            in_array($user->role, ['owner', 'manager']);
    }

    public function delete(User $user, Project $project): bool
    {
        return $user->company_id === $project->company_id &&
            $user->role === 'owner';
    }
}
