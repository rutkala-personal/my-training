# Report of the link check

The framework's script (`src/review/quotes.ts`, commit 41289e7) ran twice on GitHub on 29 December 2026, around 22:02 UTC. A quote that passed in one run counts as found. R-11 and R-22 passed in a run about 15 minutes earlier with the version before (b4b883e), not in these two.

**61 findings: 41 found by the script, 20 seen another way, 0 seen by nobody.**

"Seen another way" means: a Claude session opened the page with its web tool on 29 December 2026 and read the words there. That tool answers through a small model and sometimes from a stored copy, so it is weaker proof than the script.

| Finding | Why the script could not confirm it |
|---|---|
| R-2, R-10, R-12, R-13, R-14, R-20, R-36, R-39, R-47, R-49 | the page refuses it (403) |
| R-28, R-35, R-38 | the page answers "not found" (404) |
| R-26 | no answer |
| R-59 | a PDF it cannot read |
| R-4 | a PDF; the script did not find the words |
| R-15, R-19, R-60, R-61 | the page opened, the script did not find the words; why is not known |

R-2 and R-20 were seen in part or by sense by the second reader, and in full by the first session.

## First run
```
not checked: R-2: 403: https://help.fitbod.me/hc/en-us/articles/360006269014-Muscle-Recovery
not checked: R-10: 403: https://help.hevyapp.com/hc/en-us/articles/34953606698903-Build-a-Workout-Program-Create-Organize-Routines
not checked: R-11: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/
not checked: R-12: 403: https://www.acsm.org/wp-content/uploads/2026/03/Pronouncement-ppt-deck_resistance-training-ps.pdf
not checked: R-13: 403: https://help.hevyapp.com/hc/en-us/articles/34896293707927-Set-Types-in-Hevy-Explained-Drop-Sets-Warm-Up-Sets-and-More
not checked: R-14: 403: https://www.hevyapp.com/features/exercise-programming-options/
not checked: R-20: 403: https://help.hevyapp.com/hc/en-us/articles/35687878672663-Tutorial-Log-Previous-Workouts-and-Import-CSV
not checked: R-22: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/
not checked: R-26: fetch failed: https://fipat.library.dal.ca/ta2/
not checked: R-28: 404: https://apps.apple.com/us/app/id430559374
not checked: R-31: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823
not checked: R-35: 404: https://support.stronglifts.com/article/23-sets-reps
not checked: R-36: 403: https://www.hevyapp.com/features/sets-per-muscle-group-per-week/
not checked: R-38: 404: https://support.stronglifts.com/article/128-replace-exercises
not checked: R-39: 403: https://www.npmjs.com/package/rollup-license-plugin
not checked: R-47: 403: https://www.iso.org/standard/75258.html?browse=ics
not checked: R-49: 403: https://help.fitbod.me/hc/en-us/articles/360004429814
not checked: R-57: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823
not checked: R-58: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823
not checked: R-59: cannot read application/pdf: https://arxiv.org/pdf/2603.17495v1.pdf
R-4: the quoted words are not on the page: https://link.springer.com/content/pdf/10.1007/s40279-021-01619-2.pdf
R-15: the quoted words are not on the page: https://pubmed.ncbi.nlm.nih.gov/18714230/
R-19: the quoted words are not on the page: https://pubmed.ncbi.nlm.nih.gov/35438660/
R-60: the quoted words are not on the page: https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/TA98%20EN/04.5.01%20TA98%20EN.htm
R-61: the quoted words are not on the page: https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/TA98%20EN/04.3.01%20TA98%20EN.htm
61 findings, 5 faults, 20 not checked
```

## Second run
```
not checked: R-2: 403: https://help.fitbod.me/hc/en-us/articles/360006269014-Muscle-Recovery
not checked: R-10: 403: https://help.hevyapp.com/hc/en-us/articles/34953606698903-Build-a-Workout-Program-Create-Organize-Routines
not checked: R-11: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/
not checked: R-12: 403: https://www.acsm.org/wp-content/uploads/2026/03/Pronouncement-ppt-deck_resistance-training-ps.pdf
not checked: R-13: 403: https://help.hevyapp.com/hc/en-us/articles/34896293707927-Set-Types-in-Hevy-Explained-Drop-Sets-Warm-Up-Sets-and-More
not checked: R-14: 403: https://www.hevyapp.com/features/exercise-programming-options/
not checked: R-16: the page came back almost empty: https://www.hevyapp.com/features/track-workouts/
not checked: R-20: 403: https://help.hevyapp.com/hc/en-us/articles/35687878672663-Tutorial-Log-Previous-Workouts-and-Import-CSV
not checked: R-22: the page came back almost empty: https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/
not checked: R-26: fetch failed: https://fipat.library.dal.ca/ta2/
not checked: R-28: 404: https://apps.apple.com/us/app/id430559374
not checked: R-35: 404: https://support.stronglifts.com/article/23-sets-reps
not checked: R-36: 403: https://www.hevyapp.com/features/sets-per-muscle-group-per-week/
not checked: R-37: the page came back almost empty: https://www.perceptualedge.com/blog/?p=217
not checked: R-38: 404: https://support.stronglifts.com/article/128-replace-exercises
not checked: R-39: 403: https://www.npmjs.com/package/rollup-license-plugin
not checked: R-47: 403: https://www.iso.org/standard/75258.html?browse=ics
not checked: R-49: 403: https://help.fitbod.me/hc/en-us/articles/360004429814
not checked: R-59: cannot read application/pdf: https://arxiv.org/pdf/2603.17495v1.pdf
R-4: the quoted words are not on the page: https://link.springer.com/content/pdf/10.1007/s40279-021-01619-2.pdf
R-15: the quoted words are not on the page: https://pubmed.ncbi.nlm.nih.gov/18714230/
R-19: the quoted words are not on the page: https://pubmed.ncbi.nlm.nih.gov/35438660/
R-56: the quoted words are not on the page: https://developers.google.com/identity/branding-guidelines
R-60: the quoted words are not on the page: https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/TA98%20EN/04.5.01%20TA98%20EN.htm
R-61: the quoted words are not on the page: https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/TA98%20EN/04.3.01%20TA98%20EN.htm
61 findings, 6 faults, 19 not checked
```
