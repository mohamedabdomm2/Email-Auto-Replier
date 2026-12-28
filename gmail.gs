/**
 * Connects a Gmail TEST mailbox to our webhook. Paste this file into a new project at https://script.google.com
 *
 * Project Settings > Script Properties:
 *   WEBHOOK_URL     the public address of our app + /email
 *   WEBHOOK_SECRET  the same text as in .env
 */
const LABEL = 'auto-replier';        // only emails with this label are answered
const DONE = 'auto-replied';       // added afterwards, so nothing is answered twice
const SEND = false;                // false: save a draft. true: send it, unless a person is needed or it is a refund


// ===== STEP 7: connect Gmail =====
// Write askOurApp(message): POST the sender, the subject and the body to WEBHOOK_URL with UrlFetchApp.fetch.
// Put the secret in the header 'X-Secret'. Return the parsed JSON, or null if the status isn't 200.
// Then write checkMail(): search for 'label:auto-replier -label:auto-replied', call askOurApp for the newest
// message of each thread, and log the reply.

function askOurApp(message) {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty("WEBHOOK_URL");
  const secret = props.getProperty("WEBHOOK_SECRET");

  const payload = JSON.stringify({
    sender: message.getFrom(),
    subject: message.getSubject(),
    body: message.getPlainBody()
  });

  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    headers: {
      "x-secret": secret
    },
    payload: payload,
    muteHttpExceptions: true
  });

  if (response.getResponseCode() !== 200) {
    console.log("Webhook error:", response.getResponseCode(), response.getContentText());
    return null;
  }

  return JSON.parse(response.getContentText());
}



// ===== STEP 8: send the reply =====
// 1. Write answer(message, reply): message.createDraftReply(reply.text), or message.reply(reply.text)
//    when SEND is true, reply.needs_human is false and reply.topic is not 'refund'.
// 2. Write finish(thread), which adds the DONE label.
// 3. Write isAutomatic(message): true for our own messages and for no-reply senders. This prevents endless loops.
// 4. Write startTrigger(), which runs checkMail every minute. Run it once.
// 5. Add the three calls to checkMail().

function answer(message, reply) {
  // A refund is never sent automatically, whatever the model says about it.
  const sendable = SEND && !reply.needs_human && reply.topic !== 'refund';
  if (sendable) {
    message.reply(reply.text);
  } else {
    message.createDraftReply(reply.text);
  }
}

function finish(thread) {
  const done = GmailApp.getUserLabelByName(DONE) || GmailApp.createLabel(DONE);
  thread.addLabel(done);
}

function isAutomatic(message) {
  const from = message.getFrom().toLowerCase();
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  return from.includes(me) || /no-?reply|do-?not-?reply|mailer-daemon/.test(from);
}

function checkMail() {
  const threads = GmailApp.search('label:' + LABEL + ' -label:' + DONE);
  for (const thread of threads) {
    const message = thread.getMessages().pop();   // newest message
    if (isAutomatic(message)) {
      finish(thread);
      continue;
    }
    const reply = askOurApp(message);
    if (!reply) continue;                         // try again next run
    answer(message, reply);
    finish(thread);
  }
}

function stopTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'checkMail')
    .forEach(t => ScriptApp.deleteTrigger(t));
}

function startTrigger() {
  stopTrigger();                                  // avoids duplicate triggers
  ScriptApp.newTrigger('checkMail').timeBased().everyMinutes(5).create();
}


