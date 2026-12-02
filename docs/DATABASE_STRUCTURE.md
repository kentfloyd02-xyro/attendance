# ATTENDIFY — MongoDB Database Structure

## Collections & Key Indexes

1. **Authentication & RBAC**:
   - `users` (`email` unique, `institutionId + role`, `status`)
   - `roles` (`name + institutionId` unique)
   - `permissions` (`code` unique)
   - `refreshTokens` (`tokenHash` unique, TTL index on `expiresAt`)
   - `passwordResets` (`tokenHash` unique, TTL index on `expiresAt`)
   - `loginHistories` (`userId + createdAt`)
2. **Institution & Academics**:
   - `institutions` (`code` unique)
   - `departments` (`institutionId + code` unique)
   - `programs` (`institutionId + code` unique)
   - `yearLevels` (`institutionId + levelNumber` unique)
   - `sections` (`institutionId + code` unique)
   - `academicYears` (`institutionId + name` unique)
   - `semesters` (`institutionId + academicYearId + termNumber` unique)
   - `rooms` (`institutionId + code` unique)
   - `students` (`userId` unique, `qrCodeToken` unique, `institutionId + studentNumber` unique)
   - `teachers` (`userId` unique, `institutionId + employeeNumber` unique)
   - `subjects` (`institutionId + code` unique)
   - `enrollments`, `subjectEnrollments`, `teachingAssignments`, `classSchedules`
3. **Attendance Engine**:
   - `attendanceSettings` (`institutionId` unique)
   - `attendanceSessions` (`institutionId + date + status`)
   - `attendanceRecords` (`attendanceSessionId + studentId` unique compound index preventing duplicates)
   - `attendanceEvents`, `attendanceCorrections`, `attendanceDailySummaries` (`institutionId + studentId + date` unique)
   - `teacherAttendanceRecords` (strictly separated from student records)
   - `attendanceDevices`, `deviceLogs`
4. **Excuses, Notifications, Awards & Audit**:
   - `excuseSlips`, `excuseSlipReviews`
   - `guardians`, `studentGuardians`, `notifications`, `notificationDeliveries`
   - `awardTypes`, `studentAwards` (`institutionId + studentId + awardTypeId + periodKey` unique)
   - `auditLogs`, `reportExports`
