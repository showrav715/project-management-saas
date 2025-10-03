<?php

namespace App\Listeners;

use App\Events\TaskCompleted;
use App\Notifications\TaskCompletedNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class SendTaskCompletedNotifications
{
    /**
     * Create the event listener.
     */
    public function __construct()
    {
        Log::info('SendTaskCompletedNotifications listener created.');
    }

    /**
     * Handle the event.
     */
   public function handle(TaskCompleted $event): void
    {
        foreach ($event->task->assignedUsers as $user) {
            $user->notify(new TaskCompletedNotification($event->task));
        }
    }
}
