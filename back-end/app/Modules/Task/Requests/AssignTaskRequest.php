<?php

namespace App\Modules\Task\Requests;

use App\Modules\Task\Enums\TaskPriority;
use App\Modules\Task\Enums\TaskRecurrence;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Assign one task to several experts in a single request.
 */
class AssignTaskRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'assignee_ids' => ['required', 'array', 'min:1'],
            'assignee_ids.*' => ['integer', 'exists:users,id'],
            'due_date' => ['required', 'date_format:Y-m-d'],
            'due_time' => ['nullable', 'date_format:H:i'],
            'recurrence' => ['nullable', Rule::in(TaskRecurrence::values())],
            'priority' => ['nullable', Rule::in(TaskPriority::values())],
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
            'assignee_ids.required' => 'انتخاب حداقل یک کارشناس الزامی است.',
            'assignee_ids.min' => 'انتخاب حداقل یک کارشناس الزامی است.',
            'assignee_ids.*.exists' => 'یکی از کارشناسان انتخاب‌شده معتبر نیست.',
            'due_date.required' => 'تاریخ سررسید الزامی است.',
            'due_date.date_format' => 'قالب تاریخ سررسید معتبر نیست.',
        ];
    }
}
