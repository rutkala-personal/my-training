# Which issue waits for which

Written by the assembly line with the workflow of the backlog (src/plan.ts there). A change of the backlog writes it again.

109 open issues in 20 steps. 15 can be worked on at the same time now.
177 links join two issues that share no file. Without them it would be 33 at the same time and 7 steps, so each of these links needs a reason.

| Step | Issues at the same time |
| ---: | ---: |
| 1 | 15 |
| 2 | 9 |
| 3 | 11 |
| 4 | 8 |
| 5 | 5 |
| 6 | 4 |
| 7 | 3 |
| 8 | 7 |
| 9 | 9 |
| 10 | 7 |
| 11 | 4 |
| 12 | 5 |
| 13 | 4 |
| 14 | 4 |
| 15 | 2 |
| 16 | 1 |
| 17 | 1 |
| 18 | 1 |
| 19 | 4 |
| 20 | 5 |

## Step 1

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #30 | Form of what the user adds | 78 |  |
| #27 | Made-up v1 data of every kind | 68 |  |
| #38 | Days on the clock of the phone | 63 |  |
| #52 | Words in two languages | 53 |  |
| #57 | Form of the catalogue | 47 |  |
| #51 | Colours of zohelo | 34 |  |
| #68 | List of outside sources | 33 |  |
| #50 | Move between screens | 30 |  |
| #117 | Plan screen waits for the save | 14 |  |
| #116 | Session screen waits for the save | 11 |  |
| #26 | Script that guards the module borders | 6 |  |
| #72 | Match exercises between the sources | 3 |  |
| #65 | Settings of the host | 2 |  |
| #67 | Known faults of outside parts | 1 |  |
| #64 | The page talks only to its own address | 0 |  |

## Step 2

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #31 | Form of the new data | 77 | #30 |
| #36 | Read a v1 document safely | 60 | #27 |
| #58 | Load the catalogue | 38 | #57 |
| #69 | Bring in the exercise base | 31 | #68 |
| #77 | From a number to a colour and a word | 28 | #52 |
| #81 | Nearest muscle to a finger | 25 | #57 |
| #60 | Works without a connection | 16 | #51, #27 |
| #28 | Tests of what v1 does today | 11 | #27 |
| #29 | One command for all checks | 5 | #26 |

## Step 3

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #33 | Database on the phone | 65 | #31 |
| #37 | Plans and sessions from v1 | 62 | #31, #27 |
| #39 | Logs from v1 become sets | 62 | #31, #38, #27 |
| #40 | Compare before and after | 60 | #31, #27 |
| #44 | Which sets count as hard | 60 | #31 |
| #41 | Which version may open which data | 56 | #31 |
| #70 | 35 muscles in 16 groups | 30 | #69 |
| #59 | The exercise as the user sees it | 30 | #57, #31 |
| #86 | Search by any known name | 20 | #57, #58 |
| #32 | Check of the new data | 18 | #31 |
| #66 | Release and one step back | 1 | #29, #65 |

## Step 4

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #34 | Save whole or not at all | 62 | #33, #31 |
| #35 | Read only what a screen needs | 60 | #33, #31 |
| #76 | Load of muscles and groups | 20 | #44, #59 |
| #87 | Narrow the results | 19 | #59, #57 |
| #106 | Read a file before anything is replaced | 17 | #36, #37, #39, #40, #32, #27 |
| #97 | Proposals for typed exercises | 15 | #86, #57 |
| #48 | v1 screens see the new data | 12 | #31, #37, #39 |
| #71 | Shares from the grading | 3 | #70 |

## Step 5

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #45 | Sums for each week | 58 | #44, #31, #34 |
| #42 | Upgrade at the first opening | 57 | #36, #37, #39, #40, #34, #35 |
| #105 | Export everything of the user | 20 | #35, #31 |
| #49 | Changes of v1 screens reach the new data | 11 | #48, #34, #31 |
| #73 | Make the catalogue | 2 | #71, #72, #70, #68, #69, #57 |

## Step 6

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #46 | One place that holds the data | 55 | #33, #35, #42, #41, #45 |
| #107 | Replace all data in one step | 18 | #34, #45, #33 |
| #43 | Bring back the copy | 6 | #42, #34 |
| #74 | Bring in the clips | 1 | #68, #73 |

## Step 7

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #47 | Save first, then show | 54 | #34, #45, #46 |
| #115 | Try a restore before each release | 0 | #29, #105, #106, #107, #27 |
| #128 | Written steps for the operator | 0 | #66, #67, #73, #74 |

## Step 8

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #53 | Language that is remembered | 47 | #47, #52, #46 |
| #90 | Places and their equipment | 17 | #47, #58, #50, #52, #46 |
| #108 | Files on the phone | 14 | #105, #106, #107, #47, #52, #46 |
| #109 | Bring the data from the old app | 11 | #106, #107, #47, #52, #46 |
| #110 | When the data cannot be opened | 11 | #47, #52, #46, #105 |
| #111 | Go back to before the upgrade | 5 | #43, #47, #105, #46 |
| #114 | Line about the last export | 5 | #105, #47, #38, #46 |

## Step 9

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #54 | Text that exists in one language only | 31 | #53 |
| #78 | The figure, front and back | 26 | #51, #58, #57, #77, #53 |
| #56 | Loading, empty and error in both languages | 24 | #53, #52 |
| #92 | Looping demonstration | 16 | #52, #53 |
| #61 | Sign-in that has run out | 15 | #53, #60 |
| #55 | Switch for the language | 13 | #53 |
| #75 | Page with all credits | 11 | #68, #53, #52 |
| #104 | Sign-in in its own place | 10 | #52, #53 |
| #112 | Will the phone keep the data | 5 | #52, #53 |

## Step 10

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #79 | Muscles that cannot be seen | 25 | #70, #78 |
| #83 | Choose a muscle from a list | 23 | #58, #54 |
| #88 | Atlas with search | 18 | #86, #87, #58, #50, #47, #56, #54, #46 |
| #80 | List beside the figure | 17 | #77, #76, #54, #57 |
| #120 | Start of the app without Muse's kit | 11 | #61, #53, #47, #58, #50, #60, #46 |
| #63 | Clips of a list of exercises on the phone | 7 | #61, #60 |
| #62 | Clips answered from the phone | 2 | #61, #60 |

## Step 11

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #82 | Tap a muscle on the figure | 24 | #81, #78, #79 |
| #89 | Filters on the atlas | 17 | #83, #88 |
| #121 | The app runs on the new data | 10 | #116, #117, #47, #48, #49, #110, #109, #108, #46, #120, #28 |
| #113 | Erase everything | 5 | #107, #105, #47, #63, #46 |

## Step 12

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #91 | Atlas for the chosen place | 16 | #90, #88, #89 |
| #100 | Pick muscles with their share | 16 | #82, #83, #77, #78 |
| #93 | Exercise page with its muscles | 15 | #82, #80, #92, #59, #50, #56, #78 |
| #84 | Page of a muscle | 14 | #82, #83, #59, #50, #47, #78, #46 |
| #124 | Body of a session | 7 | #76, #82, #80, #59, #31, #78 |

## Step 13

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #94 | What to know about an exercise | 14 | #54, #57, #93 |
| #98 | Connect typed exercises to the atlas | 14 | #97, #91, #47, #35, #50, #88, #46 |
| #101 | Add an own exercise | 14 | #100, #47, #30, #50, #46 |
| #85 | Load on the page of a muscle | 11 | #76, #44, #31, #84 |

## Step 14

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #95 | Checked or not checked | 13 | #47, #38, #46, #93, #94 |
| #118 | Guide in both languages | 12 | #52, #54, #50, #55, #88, #84, #98, #90, #101, #108, #117 |
| #102 | Own exercises stand in the atlas | 11 | #101, #59, #88, #91 |
| #99 | Note that some exercises are not linked | 5 | #47, #50, #52, #98, #46 |

## Step 15

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #96 | Own history on the exercise page | 12 | #35, #33, #38, #93, #95 |
| #119 | How load is counted | 0 | #44, #118, #76 |

## Step 16

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #103 | Change the muscles of any exercise | 11 | #100, #59, #76, #93, #96 |

## Step 17

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #122 | Which screen belongs to which route | 10 | #50, #56, #102, #103, #98, #90, #101, #85, #75, #118, #88, #93, #84 |

## Step 18

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #123 | Four tabs and the guide button | 9 | #122, #55, #53, #104, #121 |

## Step 19

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #129 | Today with body, links and files | 4 | #123, #124, #99, #114, #61, #108, #112, #111, #113, #104, #121 |
| #125 | Body inside today's plans | 1 | #123, #124, #47, #50, #46, #117 |
| #131 | Clips of the present plans offline | 1 | #62, #123, #63, #47, #46, #122 |
| #127 | See the exercise while training | 0 | #123, #50, #58, #56, #116 |

## Step 20

| Issue | | Wait behind it | Waits for |
| --- | --- | ---: | --- |
| #134 | Remove the old guide | 0 | #123, #129, #118 |
| #126 | Add an exercise from the atlas | 0 | #123, #102, #88, #125 |
| #130 | Interrupted session steps back | 0 | #123, #129 |
| #132 | Check every screen for accessibility | 0 | #129, #131, #29, #28, #122 |
| #133 | Ten years of data and the clock | 0 | #129, #29, #33, #45 |
