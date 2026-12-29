# How the training data gets into the new app

The old app (v1) and the new one have different addresses. A browser keeps data for each address apart, so the new app starts empty and cannot reach the old data. The data moves by one file. Nothing is sent through a server.

## Steps on the phone
1. **Old app:** finish or close a running session. On Today, under "Your data file", tap **Export file**. The phone saves `my-training-<date>.json`. Note the line with the numbers of plans, exercises, sessions and logs.
2. **New app:** open its address in the browser and sign in once with the code from the e-mail. This needs a connection.
3. **Put it on the home screen** and open it there. On an iPhone this has to come before step 4, because the installed app has a storage of its own there. On Android, Chrome and the installed app share one ([web.dev](https://web.dev/articles/webapks)).
4. The first page offers **Bring my data from the old app**. Choose the file.
5. The app checks the whole file, counts plans, exercises, sessions, logs and notes before and after, and stores all of it or nothing.
6. Compare the numbers with step 1. From now on, train only in the new app. The old app keeps its data untouched; later entries there would need a second import, which replaces everything in the new one.
7. Make the first export in the new app.

## What protects the data
- The old app is only read. If anything goes wrong, it is still complete.
- The untouched v1 text is kept in the new app as a copy from before the upgrade (FND-02).
- Requirements: FND-01, FND-02, FIL-02, FIL-09, FIL-10, VER-02. Tasks: FILE-001 to FILE-005, FILE-007.
- The sign-in guards only the way to the program. The data on the phone does not depend on it: without a connection, or when the sign-in has ended, the stored app opens as usual (ACC-02). This was tried on the owner's Android phone with the trial page, not with real data.

## Not tried yet
- **The export of the old app on the owner's phone.** The code saves a normal download; whether the place where v1 runs allows it on that phone is not known. It can be tried today, costs nothing and leaves a copy.
- The whole way with the real file. VER-02 demands it before the first real use; the file never goes into the repository.
- The phone's model. The owner writes from Android; the iPhone steps are there in case that changes.
- The final address. `OPS-04` says that it must be meant to last; the design step names it.
