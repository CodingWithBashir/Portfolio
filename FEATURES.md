# Features

## Learner features

1. **Accounts.** Register, log in and log out. Passwords are hashed with scrypt. Sessions use an HTTP-only cookie that lasts 30 days. Login is rate-limited.
2. **Free enrolment.** One click to enrol in any published course.
3. **Lesson player.** Written lessons, PDF lessons and video lessons, each with a sidebar and previous/next buttons. Lesson files are only available to enrolled learners.
4. **Progress tracking.** Mark lessons complete or undo them. A progress bar shows how far through the course you are, and the dashboard links back to your next lesson.
5. **Automatic certificates.** A certificate is issued the moment the last lesson is completed. Each one gets a unique code.
6. **Certificate verification and printing.** Anyone can check a code at `/verify/CODE`. The page can be printed or saved as a PDF.
7. **Learner dashboard.** Shows your enrolled courses, progress for each, and your certificates.
8. **Ratings and reviews.** Enrolled learners can rate a course from 1 to 5 stars and leave a comment. Each person has one review, which they can edit.
9. **Project search.** Search projects by name, technology or role, and filter by category. Results update as you type.
10. **Newsletter.** Subscribe from the footer. Every email has a one-click unsubscribe link.

## Admin features

11. **Admin role.** The admin account is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Admin routes are blocked on both the server and the page level, so learners cannot reach them.
12. **Course management.** Create, edit, publish or unpublish, and delete courses. Set a cover image and a level and track.
13. **Lesson management.** Add, edit, delete and reorder lessons. Each lesson can be written text, a PDF or a video.
14. **File uploads.** Upload PDFs, MP4/WebM videos and PNG/JPG/WebP images, up to 500 MB each. Only the allowed types are accepted. Lesson files stay private, and cover images are public.
15. **Project management.** Add, edit, feature, hide and delete projects. Each project has a case study with the problem, approach and outcome.
16. **Inbox.** Read and delete contact-form messages. Mark them as read or unread.
17. **Review moderation.** Hide or show learner reviews without deleting them.
18. **Analytics overview.** Counts for learners, enrolments, completions, certificates, subscribers and unread messages, plus the most viewed pages. No cookies and no IP addresses are stored.
19. **Subscriber export.** See every subscriber, and download the active list as a CSV file. The CSV is protected against spreadsheet formula injection.

## Not included yet

- Sending newsletter emails. Subscribers are collected and exported, but sending needs an email provider.
- Password reset and email verification.
- Payments. All courses are free.
