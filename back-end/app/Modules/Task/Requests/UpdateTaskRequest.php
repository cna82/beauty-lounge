<?php

namespace App\Modules\Task\Requests;

use App\Modules\Task\Enums\TaskPriority;
use App\Modules\Task\Enums\TaskRecurrence;
use App\Modules\Task\Enums\TaskStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'assignee_id' => ['sometimes', 'required', 'integer', 'exists:users,id'],
            'due_date' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'due_time' => ['nullable', 'date_format:H:i'],
            'recurrence' => ['nullable', Rule::in(TaskRecurrence::values())],
            'priority' => ['nullable', Rule::in(TaskPriority::values())],
            'status' => ['sometimes', Rule::in(TaskStatus::values())],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'عنوان وظیفه الزامی است.',
            'assignee_id.exists' => 'کارشناس انتخاب‌شده معتبر نیست.',
            'due_date.date_format' => 'قالب تاریخ سررسید معتبر نیست.',
        ];
    }
}
