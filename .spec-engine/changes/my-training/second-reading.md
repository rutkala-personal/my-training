# Second reading of research.md

Read on 2026-12-29 by a reader who did not write the findings. The aim was to disprove them.

**Result: 41 hold, 13 weak, 0 refuted, 2 not opened.**

"Holds" means: the words or their clear sense stand on the page, and the page is good enough for the topic as marked. Pages were read through a web tool that shortens long quotes. Some copies were days or weeks old. Where it gave only part of the words, the reason says "part seen".

| id | verdict | reason |
|---|---|---|
| R-1 | holds | A maker describes its own feature. Good for "product", no proof of use. |
| R-2 | holds | It is a recovery percentage. BOD-04 rejects exactly that, so it is a counter-example, not a support. |
| R-3 | holds | Still a preprint (version 2); no published version found. Indirect sets count 0.5. ANA-03 fits. |
| R-4 | holds | Read in the [PDF](https://link.springer.com/content/pdf/10.1007/s40279-021-01619-2.pdf). It speaks of predicting growth. ATL-09 fits. |
| R-5 | holds | Has five exceptions. USE-02 cites it for all of WCAG 2.2 AA: one criterion cannot carry that. |
| R-6 | weak | Quote stands. The law does not cover purely personal use ([recital 18](https://gdpr-info.eu/recitals/no-18/)); training data is not clearly health data. |
| R-7 | weak | Quote not found. The page calls itself "Open Public Domain". Copy read was from 8 November, so the page may have changed. |
| R-8 | not opened | GitHub limited the tool three times. Our `content/sources.json` agrees on CC BY 4.0, but that is our own record. |
| R-9 | not opened | Same page as R-8. |
| R-10 | holds | Exact. It is about saved routines, not about planning. |
| R-11 | holds | Delphi, 100% agreed at the end; 21 coaches left. Names no amount. "Half the sets" in PLN-04 is ours. |
| R-12 | holds | Slide deck. The [paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823) is better: "≥10 sets/muscle group/wk". See PLN-07 below. |
| R-13 | holds | Exact. |
| R-14 | holds | Exact. |
| R-15 | weak | No "standard": one study, bench press, 103 mostly untrained college women. ANA-06 uses it for every exercise. |
| R-16 | holds | Sense confirmed, part seen. |
| R-17 | holds | Exact. |
| R-18 | holds | Sense confirmed. The page also says the logged weight does not carry over, which supports SWP-04. |
| R-19 | weak | A climbing blog retells a review; marked "standard". Cite [the review](https://pubmed.ncbi.nlm.nih.gov/35438660/): "excessive, random variation may compromise muscular gains". |
| R-20 | holds | Sense confirmed, part seen. |
| R-21 | holds | Local storage only; the database may hold far more. Same page: Safari deletes after seven days without use. |
| R-22 | holds | 81% agreed, and "only when training volume is reduced". PLN-04 meets that condition. |
| R-23 | holds | Exact, but the app has 10+ downloads: thin proof of what products do. |
| R-24 | holds | Exact. Page is from 2017; advice still fits. |
| R-25 | holds | Exact. |
| R-26 | holds | Exact. Licence is CC BY-ND, so an adapted copy of the list may not be shared. |
| R-27 | weak | The author gives it as the simple answer of an imagined reader, good only for even data. Nothing on dark mode. |
| R-28 | holds | Exact, read at the [short address](https://apps.apple.com/us/app/id430559374) of the same app. |
| R-29 | holds | Exact, but a running app. PLN-03 sets no such limit. |
| R-30 | holds | Quote stops before the rule: it must also work "without dragging". Part seen. |
| R-31 | weak | From 2009. ACSM [updated it in 2026](https://experts.mcmaster.ca/scholarly-works/3873753). It also needs one to two reps above target. |
| R-32 | holds | Growth only. The 2026 ACSM paper found no effect of short against long rest on strength. |
| R-33 | holds | Exact. On iPhone home-screen apps it works only [from iOS 18.4](https://bugs.webkit.org/show_bug.cgi?id=254545). |
| R-34 | holds | Level AA. Page is for WCAG 2.1; the product names 2.2. |
| R-35 | holds | Exact. Fewer reps need more taps on the same circle. |
| R-36 | holds | Exact. The page does not say how secondary muscles or warm-ups count. |
| R-37 | holds | Stands in a comment of 2008 by the author, about bullet graphs. Fits planned against done. |
| R-38 | weak | No author, no date, no user test. The page itself says recordings prove no effect. |
| R-39 | weak | A tool for Android apps. Does not carry over to a web page; no practice for web apps shown. |
| R-40 | holds | Exact. It says "consider". Changes to a work must be noted too. |
| R-41 | weak | Binds a controller who works on consent or contract. Here is none. Also the first version of the text. |
| R-42 | holds | Exact. One designer's advice. |
| R-43 | holds | Exact. Same page: do not overuse it, and offer undo where possible. |
| R-44 | holds | It is a guess by the browser ("heuristics like"), no promise. |
| R-45 | holds | Exact. |
| R-46 | holds | Exact. Written for health service pages. |
| R-47 | weak | Edition of 2006, [withdrawn and replaced in 2020](https://www.iso.org/standard/75258.html). The page itself says it is out of date. |
| R-48 | holds | Exact. Same source as R-46, so not a second proof. |
| R-49 | weak | Only the title of an article in a list. Shows that help exists, nothing about its content. |
| R-50 | holds | Exact. |
| R-51 | weak | Only the "if" half; the rule (same order on each page) is missing. Exact words not seen. |
| R-52 | holds | Exact. |
| R-53 | holds | Exact. Same small app as R-23. |
| R-54 | holds | Exact, from 2014. |
| R-55 | weak | Cut before "unless": four exceptions are lost, so it claims more than the rule. Exact words not seen. |
| R-56 | holds | Exact. |

No requirement cites R-6, R-10, R-20 or R-23 to R-56. Section 10 of the specification still says "R-1 to R-22".

## Specification and design against the findings and the draft list

**Contradictions, or claims beyond the source**
1. **PLN-07 (R-12).** Our count gives secondary muscles 0.5. The parts of the ACSM paper that were read do not say how such sets count. The line of 10 is fair as a start, but its count is ours; the guide should say so.
2. **PLN-07 against PLN-04.** A deload has half the sets, so in a growth block nearly every group turns "low". Neither the specification nor a task excludes deload cycles.
3. **PLN-04 (R-11).** "Half" is our choice inside a wide agreement. Mark it as proposal.
4. **SWP-05 (R-19).** The source warns of frequent change; the requirement says "gives no warning". That may be right, but the source is not its reason.
5. **ANA-06 (R-15).** Tested for bench press only. The chosen formula (Epley, only in the tasks) is the same sum as the study's "Welday", which held before and after training. The study itself does not name Epley.
6. **SET-06 (R-31).** The step is free. 2 to 10% would be a sensible start value, but its source is the older edition.
7. **A-12 against R-33.** Oldest phone is Safari 16.4; the screen can stay on in an iPhone home-screen app only from 18.4.
8. **`elements.md` against A-13.** CORE-01, 02, 03 and 11 say "nothing is behind a sign-in". The app is behind Cloudflare's sign-in.
9. **Design, risk "Apple's exception was not confirmed".** There is evidence: WebKit wrote in 2020 that home-screen apps "have their own counter of days of use" and that it does not expect their data to be deleted ([quoted here](https://mjtsai.com/blog/2020/03/26/safari-13-1-third-party-cookie-blocking-and-7-day-script-writeable-storage/)). In a normal Safari tab the seven days count.

**Missing**
1. **Two windows open at once (OFF-14).** Found in no requirement, design part or task.
2. **Screen stays on (R-33, OFF-22).** Only in the task for the rest timer, not in the specification or design.
3. **Which version runs, and that a new one waits (OFF-06).** The design says when it starts (section 8, Offline); nothing tells the user. Only the sign-in case has a note (CORE-038).
4. **How to put it on the home screen (OFF-02).** CMP-01 demands the home screen; nothing explains the way. On iPhone this matters most, because of point 9 above.
5. **What deletes the data (OFF-15).** FIL-03 and FIL-05 cover the copy and a refusal. No text says that clearing the browser or losing the phone deletes all.
6. **Messages read aloud (R-34).** Covered in general by USE-02, and v1 parts do it. No task checks it for "saved" and "rest is over"; the script tool will hardly find it.

**Looked missing, but is covered**
- Moving without dragging (R-30): cycle days are set by tap, plan and session lists have move up and down (tasks).
- Help in the same place (R-51): design section 8, Guide button on every main screen.
- Refusing other addresses (OFF-18): task CORE-039, with more than `connect-src`.
- Older program, newer data (OFF-13): FND-04. Storage full (OFF-09): FIL-04, REL-01. Strict saving (OFF-11): A-4.
- Cut-out of the screen (OFF-19): task CORE-028. Going back one screen (OFF-20): the present code handles it, but no requirement says so.
- Names of languages without flags (R-25): the task for the switch uses "Polski" and "English".

## Draft list offline-app.json

The quotes were seen on their pages, some only in part. The weak side is the fit of some quotes.

**Wrong or too strong**
- **OFF-06:** the source says tell the user and let them choose the moment. "Which version runs" is not in it.
- **OFF-12:** the quote supports tests only, not the copy from before.
- **OFF-16:** the quote is about ownership. The same essay has a better point: with ownership comes the duty to make backups.
- **OFF-17:** the quote is about work that outlives the maker of the software, not about moving to another phone.
- **OFF-18:** `connect-src` covers script requests only. Pictures and forms need `default-src`, `img-src` and `form-action`, so "refuses every address" is too much for this source.
- **OFF-04:** the source means one page shown without a connection, not a note in each place.

**Double with the general list**
- OFF-16 with backup, OFF-12 partly with the way back, OFF-17 with export of data.
- OFF-10 and OFF-11 can be one element. OFF-19 is partly accessibility (page fits every size).

**Missing**
- **Deletion after days without use:** Safari, seven days, see the page of R-21. OFF-08 speaks only of low storage.
- **Data belongs to one address:** a new address of the app starts empty. The storage rules on the page of R-21 count by address; the consequence is my conclusion.
- **Sign-in in front of an offline app:** the app must keep running when that sign-in ends. Our design has it as a risk.
- **Browser and home-screen app may not share data on iPhone:** from general knowledge, not checked.
- **Raw data can be saved when the app itself fails:** our design has it; the list does not.

## Not checked
- The page of R-8 and R-9, and the present state of the page of R-7.
- Exact words of R-30, R-51 and R-55; only their sense was seen. R-2, R-16, R-18, R-20 and R-41 were seen in part or as sense.
- The last part of six long pages, among them the deload study, the ACSM paper and the database standard.
- The wording of the general list: only its numbers in `elements.md` were seen.
- The tasks were searched by words, not read whole. "In no task" means the search found none.
- No product was opened or tried.

## Answer to each note
The table above speaks of the findings as they stood when they were read. Changed since:

- R-6: now the exception for purely personal use. R-7: now the page that holds the quoted words.
- R-15: now called practice, with the abstract as source; R-59 adds squat, deadlift and others. R-57 is the standard for Analysis.
- R-19: now the review itself, called practice. R-58 is the standard for Swaps: there is too little data for a rule.
- R-27: now about the dark background. The design already turns the scale round there.
- R-31: now the edition of 2026. It says that steady progress is no duty, so the size of a step has no standard and stays the user's choice (SET-06).
- R-38, R-39, R-41, R-47, R-49, R-51, R-55: better source or the missing half of the rule.
- R-24, R-28, R-33: same point from a page that the script may be able to open. R-44: WebKit's own words about web apps on the home screen.
- R-8 and R-9: opened later the same day; both quotes stand there word for word, and the script finds them too.
- The rest stays. R-2 is an example that this product does not follow (BOD-04).

The notes on the specification are answered in `comparison.md`; those on the draft list were worked into the list.

## Opened by hand
The last run of the script (29 December 2026) left two kinds of trouble. It could not open 15 pages: refused, not found, or a PDF. On 4 pages it did not find the words: R-4, R-15, R-19, R-56. The words of those four were seen there through a web tool the same day. The pages of PubMed Central (R-11, R-22, R-31, R-57, R-58) failed in one run and passed in the next without a change, so a single run does not settle it; why was not looked into. The 15 pages were opened through the same web tool: R-2 and R-20 in part or by sense, the others with the quoted words.
