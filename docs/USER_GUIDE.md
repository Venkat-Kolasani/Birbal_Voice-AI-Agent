# Run an interview and prepare a brief

**Use fictional details in the default demo.** It has no login. The interview screen and the raw owner view are not access-controlled on a shared deployment. A share link opens redacted versions without requiring a sign-in.

## 1. Start

- **See an example:** open `/start?demo=1` and select **Play demo**. It plays a fictional interview without using AI or microphone credentials.
- **Type:** open **Start an interview**, pick a language, then select **Type instead**. Follow the questions in the chat.
- **Speak:** select **Start interview**, allow the microphone, and wait for Birbal's opening question. If microphone permission or sound fails, select **Type instead** in the same interview. Check the transcript and re-enter any unfinished answer.

Auto handles Hindi/English code-switching. English, Hindi, and Kannada can be selected explicitly. The brief is in English.

## 2. Describe what happened

Start with the last time you saw the problem. For example: “Yesterday a return stalled after I uploaded the label, so I entered it by hand.” Separate what you saw from what someone told you. If you don't know something, say so and name the team or role who might know, if you have one.

**Birbal's Notes** fills in as you talk. The note-taker works in the background, so notes can arrive after the next question. Its labels distinguish **Seen** (observed), **Heard** (second-hand), **Guessed** (inferred), and **Wished** (desired outcome). These are the model's classifications, not independent verification.

If a read-back gets a number or detail wrong, correct it. Select **End & review** when ready. A refresh can resume a saved demo interview; keep its interview URL private. Don't assume an unfinished or recently spoken answer has been saved.

## 3. Review and redact

| View | What to check |
|---|---|
| **For me** | The owner-facing summary. Open the quote buttons and check the wording against what you actually said. |
| **For builders** | The incident, impact, where to start, data to request, and open questions. Remove sensitive details before handing it to a teammate. |
| **For everyone** | The short teaser. Make sure it is suitable for the broadest audience. |

Use **Share as is**, **Hide name**, or **Remove** for flagged items. **Hide name** generalizes the detail instead of reproducing the original. Unanswered privacy choices default to hiding the detail. You can edit the problem statement. Check both shareable previews: **Safe to share** means the automated check found no known match, not that the output is guaranteed free of sensitive facts or paraphrases.

## 4. Approve and hand off

In the demo, **Approve and share** allows redacted downloads and creates a read-only link. Approval can also post to the demo problem board or create a GitHub issue if those integrations are configured. Review both shareable versions before approving. Give the builder the redacted link or the builder brief, not the interview URL or **For me** export. Edits can invalidate in-app approval but don't recall prior downloads or posts.

The proposed [private typing pilot](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/2) instead uses an invited email account, a private list of the owner's interviews, and an approved redacted download rather than a public link or automatic post. Voice is not part of that pilot. See the [pilot privacy notice change](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/3) for what is shown before Start.

## What leaves the app

Speech recognition providers can receive audio; Talker and Scribe providers can receive unredacted interview text, and a speech synthesis provider receives Birbal's replies. The later AI wording pass receives redacted text. **Approving a brief controls its in-app release, not the earlier processing that creates it.** The default demo writes records and approved exports to local disk. Optional integrations can send data to Supabase or GitHub. Don't enter confidential information on the default build.
