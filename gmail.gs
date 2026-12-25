/**
 * Connects a Gmail TEST mailbox to our webhook. Paste this file into a new project at https://script.google.com
 *
 * Project Settings > Script Properties:
 *   WEBHOOK_URL     the public address of our app + /email
 *   WEBHOOK_SECRET  the same text as in .env
 */
const LABEL = 'auto-reply';        // only emails with this label are answered
const DONE = 'auto-replied';       // added afterwards, so nothing is answered twice
const SEND = false;                // false: save a draft. true: send it, unless a person is needed


// ===== STEP 7: connect Gmail =====
// Write askOurApp(message): POST the sender, the subject and the body to WEBHOOK_URL with UrlFetchApp.fetch.
// Put the secret in the header 'X-Secret'. Return the parsed JSON, or null if the status isn't 200.
// Then write checkMail(): search for 'label:auto-reply -label:auto-replied', call askOurApp for the newest
// message of each thread, and log the reply.
// Write your code here:



// ===== STEP 8: send the reply =====
// 1. Write answer(message, reply): message.createDraftReply(reply.text), or message.reply(reply.text)
//    when SEND is true and reply.needs_human is false.
// 2. Write finish(thread), which adds the DONE label.
// 3. Write isAutomatic(message): true for our own messages and for no-reply senders. This prevents endless loops.
// 4. Write startTrigger(), which runs checkMail every minute. Run it once.
// 5. Add the three calls to checkMail().
// Write your code here:



