<?php
// Role-based permissions. Defaults here; the super admin (ADMIN_EMAIL) can override per role from the desk.
declare(strict_types=1);

const PERMISSIONS = [
  ['id' => 'classroom.view', 'label' => 'See Classroom classes, work and announcements'],
  ['id' => 'classroom.manage', 'label' => 'Create classes, assignments, announcements; invite students'],
  ['id' => 'calendar.view', 'label' => 'See the class schedule (Google Calendar)'],
  ['id' => 'calendar.manage', 'label' => 'Schedule classes with Google Meet links'],
  ['id' => 'academy.enroll', 'label' => 'Add or remove academy courses on own dashboard'],
  ['id' => 'tools.gmail', 'label' => 'Email people from the portal (opens Gmail)'],
  ['id' => 'attendance.view', 'label' => 'See attendance (own, or linked child)'],
  ['id' => 'attendance.mark', 'label' => 'Mark attendance for classes they teach'],
  ['id' => 'leave.apply', 'label' => 'Apply for leave'],
  ['id' => 'leave.approve', 'label' => "Approve or reject a linked child's leave"],
  ['id' => 'leave.view', 'label' => 'See approved and pending leaves of all students'],
  ['id' => 'desk.demos', 'label' => 'See and update demo requests'],
  ['id' => 'desk.people', 'label' => 'Create accounts, change roles and link parents to students'],
  ['id' => 'desk.courses', 'label' => 'Add, edit and hide academy courses'],
  ['id' => 'desk.fees', 'label' => 'Create fee invoices and mark them paid'],
  ['id' => 'fees.view', 'label' => 'See fees (own, or linked child)'],
  ['id' => 'notes.view', 'label' => 'See progress notes (own, or linked child)'],
  ['id' => 'notes.write', 'label' => 'Write progress notes for students'],
  ['id' => 'resources.view', 'label' => 'Read the Resources Center (chapter notes)'],
  ['id' => 'resources.manage', 'label' => 'Add and edit Resources Center notes'],
  ['id' => 'lms.manage', 'label' => 'Build online courses and tests, grant access, see orders'],
];
const ROLES = ['student', 'parent', 'teacher', 'admin'];

function perm_ids(): array { return array_column(PERMISSIONS, 'id'); }
function default_perms(string $role): array {
  $teacher = ['classroom.view', 'classroom.manage', 'calendar.view', 'calendar.manage', 'tools.gmail', 'attendance.mark', 'leave.view', 'notes.view', 'notes.write', 'resources.view', 'resources.manage'];
  return match ($role) {
    'student' => ['classroom.view', 'calendar.view', 'academy.enroll', 'tools.gmail', 'attendance.view', 'leave.apply', 'fees.view', 'notes.view', 'resources.view'],
    'parent' => ['classroom.view', 'calendar.view', 'tools.gmail', 'attendance.view', 'leave.approve', 'fees.view', 'notes.view', 'resources.view'],
    'teacher' => $teacher,
    'admin' => array_merge($teacher, ['desk.demos', 'desk.people', 'desk.courses', 'desk.fees', 'fees.view', 'lms.manage']),
    default => [],
  };
}
function perms_for(string $role): array {
  $row = q1('SELECT perms FROM role_permissions WHERE role=?', [$role]);
  if (!$row) return default_perms($role);
  $list = json_decode((string) $row['perms'], true);
  return is_array($list) ? array_values(array_intersect($list, perm_ids())) : default_perms($role);
}
function all_perms(): array { $o = []; foreach (ROLES as $r) $o[$r] = perms_for($r); return $o; }
function is_super_admin(array $u): bool { return is_admin_email($u['email']); }
function effective_perms(array $u): array { return is_super_admin($u) ? perm_ids() : perms_for($u['role']); }
/** Load the user and check one permission. */
function allowed(string $perm): array {
  $user = require_user();
  $perms = effective_perms($user);
  if (!in_array($perm, $perms, true)) throw new HttpError(403, 'Your role does not have permission for this. Ask the academy.');
  return [$user, $perms];
}
