# Running my-training

For the person who releases the app. Every command runs in the folder of this repository, with Node 22 or newer, after `npm ci`.

Release commands read two things from the environment: `APP_ADDRESS`, the address of the app, and `CLOUDFLARE_API_TOKEN`, a key that may change Workers. The key is never written into a file here, a chat or a log.

## Before the first release: the sign-in

The app must never stand open to everyone, so an almost empty page goes first.

1. In `.assembly/config.json` take out the line `"released": false`. It told the assembly line that nobody has the app yet. No round starts from now on until step 7 is done.
2. Send the page that holds only the name of the app:
   ```sh
   node scripts/release.ts first
   ```
3. In the Cloudflare dashboard open **Workers & Pages**, choose `my-training` and turn on [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) for it, production and previews. Zero Trust has to be on in the account.
4. Let in one e-mail address only, your own, and set the sign-in to last one month.
5. Open the address in a private window. The sign-in page has to come, not the page with the name.
6. Send the app:
   ```sh
   node scripts/release.ts release
   ```
   The script stops while the address is open to everyone.
7. Send it a second time, go back once as in the chapter "Go back", and send it again. Write the day and the link to the run that shows it into `undoTried` in `.assembly/config.json`.

## Release

1. Take the newest version of the main branch:
   ```sh
   git switch main
   git pull
   npm ci
   ```
2. Build and send:
   ```sh
   npm run build
   node scripts/release.ts release
   ```
   It runs every check first. When one fails, or the sign-in is missing, nothing is sent.
3. Write down the version in the last line.
4. Open the app on the phone, close it, and open it again. The second opening runs the new version.

## Go back

1. Put the version before in its place:
   ```sh
   node scripts/release.ts back
   ```
2. Open the app on the phone twice and look at the last session.
3. If the app says that the data comes from a newer version, nothing is lost. Save the raw data as a file, and release a repaired newer version. An older one cannot read that data.

Never go back from the very first release: the version before it is the empty page, and the phone would keep the faulty app. Release a repaired version instead.

Going back changes the program only. The training data on the phone stays as it is.

## Update the exercise base

1. Write the new addresses and checksums into `content/sources.json`.
2. Fetch the base and the clips. A wrong checksum stops the script, and nothing is written. The second script needs `ffprobe`, a part of FFmpeg:
   ```sh
   node scripts/content/fetch-base.ts
   node scripts/content/fetch-clips.ts
   ```
3. Build the catalogue and look at what changed:
   ```sh
   node scripts/content/build.ts
   git diff --stat
   ```
4. Check the licence of every source again. If it changed, stop and ask.
5. Bring the change in as a pull request, then release.

## Restore from an export

1. On the phone, open **Files** and tap **Import**.
2. Choose the newest export. The app shows its day and numbers beside those on the phone.
3. If the phone holds anything newer, tap **Export first**.
4. Tap **Replace my data** and compare the numbers.
5. If the app calls the file damaged, nothing was changed. Take the export before it. The checks of reading and replacing a file run with:
   ```sh
   npm test
   ```

## Fix a known fault in 14 days

A serious fault in a part made by others is repaired within 14 days of the day it became known.

1. List the faults and the days left:
   ```sh
   node scripts/audit.ts
   ```
2. Raise the part to the repaired version in `package.json`, then:
   ```sh
   npm install
   npm run typecheck
   npm run build
   npm test
   npm run e2e
   ```
3. Bring the change in as a pull request, release, and run the list again.
4. No repaired version yet? Replace the part or take it out before the 14 days end.

## Try the upgrade on a copy of the real export

Do this before the first real use and before every release that changes what is stored. The real export never goes into this repository.

1. In the app in use now, export the data. Keep that file untouched and work with a copy.
2. Run the checks with made-up data first:
   ```sh
   npm test
   ```
3. Open the new version on the phone. On its first page tap **Bring my data from the old app** and choose the copy.
4. Compare the numbers before and after. Then open the last three sessions in both apps and compare every set.
5. If anything differs, stay with the old app. It still holds everything.

## End the product

1. On the phone, open **Files**, tap **Export**, and keep the file in two places.
2. Turn off the daily runs of this repository, then make sure that nothing waits to be sent:
   ```sh
   git status
   ```
3. Leave the app on the phone. The last version stays on the phone, opens without a connection, and can still export everything.
4. Only when no phone needs the app any more, delete the Worker `my-training` and its sign-in in the Cloudflare dashboard. This cannot be undone.
