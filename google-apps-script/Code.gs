/**
 * Alpha Kosmetik · Google Sheets Web App Backend (Google Apps Script)
 *
 * Tabs auto-created on first run:
 *   - Posts: id, createdAt, updatedAt, status, scheduledFor, publishedAt, platforms, caption, mediaUrl, mediaType, canvaDesignId, zernioPostId, error
 *   - Tokens: key, value, updatedAt
 *   - WebhookEvents: eventId, eventType, receivedAt
 *
 * Setup:
 *   1. Extensions -> Apps Script -> paste this file.
 *   2. Project Settings -> Script Properties -> add API_SECRET (optional but recommended).
 *   3. Deploy -> New deployment -> Web app -> Execute as: Me, Who has access: Anyone.
 *   4. Copy the Web app URL into Render as GOOGLE_SHEET_SCRIPT_URL (and API_SECRET as GOOGLE_SHEET_SECRET).
 */

var SHEET_SCHEMAS = {
  Posts: [
    'id',
    'createdAt',
    'updatedAt',
    'status',
    'scheduledFor',
    'publishedAt',
    'platforms',
    'caption',
    'mediaUrl',
    'mediaType',
    'canvaDesignId',
    'zernioPostId',
    'error',
    'platformLinks',
  ],
  Tokens: ['key', 'value', 'updatedAt'],
  WebhookEvents: ['eventId', 'eventType', 'receivedAt'],
  Subscribers: ['email', 'name', 'status', 'added_at'],
  Email_Campaigns: [
    'id',
    'subject',
    'body',
    'imageUrl',
    'scheduled_at',
    'status',
    'total_recipients',
    'sent_count',
    'last_sent_index',
    'daily_sent_count',
    'daily_sent_date',
    'lastError',
    'created_at',
    'updated_at',
  ],
};

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getOrCreateSheet(tabName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(tabName);
  var headers = SHEET_SCHEMAS[tabName];

  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  // Auto-upgrade existing sheet headers if new columns were added (e.g. platformLinks)
  var lastCol = sheet.getLastColumn();
  if (lastCol < headers.length) {
    var missing = headers.slice(lastCol);
    sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
  }
  return sheet;
}

function ensureAllSheets() {
  getOrCreateSheet('Posts');
  getOrCreateSheet('Tokens');
  getOrCreateSheet('WebhookEvents');
  getOrCreateSheet('Subscribers');
  getOrCreateSheet('Email_Campaigns');
}

function rowToGenericObj(headers, row) {
  var obj = {};
  for (var i = 0; i < headers.length; i++) {
    obj[headers[i]] = row[i] !== undefined && row[i] !== null ? String(row[i]) : '';
  }
  return obj;
}

function genericObjToRow(headers, obj) {
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var val = obj[headers[i]];
    row.push(val !== undefined && val !== null ? String(val) : '');
  }
  return row;
}

function rowToPostObj(row) {
  var headers = SHEET_SCHEMAS.Posts;
  var obj = {};
  for (var i = 0; i < headers.length; i++) {
    obj[headers[i]] = row[i] !== undefined && row[i] !== null ? String(row[i]) : '';
  }
  return obj;
}

function postObjToRow(post) {
  var headers = SHEET_SCHEMAS.Posts;
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    var val = post[key];
    if ((key === 'platforms' || key === 'platformLinks') && val && typeof val === 'object') {
      val = JSON.stringify(val);
    }
    row.push(val !== undefined && val !== null ? String(val) : '');
  }
  return row;
}

function doGet(e) {
  return jsonResponse({
    ok: true,
    service: 'Alpha Kosmetik Store',
  });
}

function doPost(e) {
  var body;
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    body = JSON.parse(raw);
  } catch (parseErr) {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body' });
  }

  var expectedSecret =
    PropertiesService.getScriptProperties().getProperty('API_SECRET') || '';
  if (expectedSecret && String(body.secret || '') !== String(expectedSecret)) {
    return jsonResponse({ ok: false, error: 'Unauthorized: invalid secret' });
  }

  var action = String(body.action || '');
  var payload = body.payload || {};

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    ensureAllSheets();

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        service: 'Alpha Kosmetik Store',
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'listPosts') {
      var postsSheet = getOrCreateSheet('Posts');
      var lastRow = postsSheet.getLastRow();
      if (lastRow < 2) {
        return jsonResponse({ ok: true, posts: [] });
      }
      var values = postsSheet
        .getRange(2, 1, lastRow - 1, SHEET_SCHEMAS.Posts.length)
        .getValues();
      var posts = [];
      for (var i = 0; i < values.length; i++) {
        if (values[i][0]) {
          posts.push(rowToPostObj(values[i]));
        }
      }
      return jsonResponse({ ok: true, posts: posts });
    }

    if (action === 'savePost') {
      var saveSheet = getOrCreateSheet('Posts');
      var now = new Date().toISOString();
      var newPost = {
        id: payload.id || Utilities.getUuid(),
        createdAt: payload.createdAt || now,
        updatedAt: payload.updatedAt || now,
        status: payload.status || 'scheduled',
        scheduledFor: payload.scheduledFor || '',
        publishedAt: payload.publishedAt || '',
        platforms: payload.platforms || '[]',
        caption: payload.caption || '',
        mediaUrl: payload.mediaUrl || '',
        mediaType: payload.mediaType || 'image',
        canvaDesignId: payload.canvaDesignId || '',
        zernioPostId: payload.zernioPostId || '',
        error: payload.error || payload.errorMessage || '',
        platformLinks: payload.platformLinks || '{}',
      };
      saveSheet.appendRow(postObjToRow(newPost));
      return jsonResponse({ ok: true, post: newPost });
    }

    if (action === 'updatePost') {
      var updSheet = getOrCreateSheet('Posts');
      var targetId = String(payload.id || '');
      if (!targetId) {
        return jsonResponse({ ok: false, error: 'Missing post id' });
      }
      var updLastRow = updSheet.getLastRow();
      if (updLastRow < 2) {
        return jsonResponse({ ok: false, error: 'Post not found' });
      }
      var updValues = updSheet
        .getRange(2, 1, updLastRow - 1, SHEET_SCHEMAS.Posts.length)
        .getValues();
      for (var r = 0; r < updValues.length; r++) {
        if (String(updValues[r][0]) === targetId) {
          var existing = rowToPostObj(updValues[r]);
          var merged = {
            id: existing.id,
            createdAt: existing.createdAt,
            updatedAt: new Date().toISOString(),
            status: payload.status !== undefined ? payload.status : existing.status,
            scheduledFor:
              payload.scheduledFor !== undefined ? payload.scheduledFor : existing.scheduledFor,
            publishedAt:
              payload.publishedAt !== undefined ? payload.publishedAt : existing.publishedAt,
            platforms: payload.platforms !== undefined ? payload.platforms : existing.platforms,
            caption: payload.caption !== undefined ? payload.caption : existing.caption,
            mediaUrl: payload.mediaUrl !== undefined ? payload.mediaUrl : existing.mediaUrl,
            mediaType: payload.mediaType !== undefined ? payload.mediaType : existing.mediaType,
            canvaDesignId:
              payload.canvaDesignId !== undefined ? payload.canvaDesignId : existing.canvaDesignId,
            zernioPostId:
              payload.zernioPostId !== undefined ? payload.zernioPostId : existing.zernioPostId,
            error:
              payload.error !== undefined
                ? payload.error
                : payload.errorMessage !== undefined
                  ? payload.errorMessage
                  : existing.error,
            platformLinks:
              payload.platformLinks !== undefined
                ? payload.platformLinks
                : existing.platformLinks,
          };
          updSheet
            .getRange(r + 2, 1, 1, SHEET_SCHEMAS.Posts.length)
            .setValues([postObjToRow(merged)]);
          return jsonResponse({ ok: true, post: merged });
        }
      }
      return jsonResponse({ ok: false, error: 'Post not found' });
    }

    if (action === 'deletePost') {
      var delSheet = getOrCreateSheet('Posts');
      var delId = String(payload.id || '');
      if (!delId) {
        return jsonResponse({ ok: false, error: 'Missing post id' });
      }
      var delLastRow = delSheet.getLastRow();
      if (delLastRow < 2) {
        return jsonResponse({ ok: true, deleted: false });
      }
      var idColumn = delSheet.getRange(2, 1, delLastRow - 1, 1).getValues();
      for (var d = 0; d < idColumn.length; d++) {
        if (String(idColumn[d][0]) === delId) {
          delSheet.deleteRow(d + 2);
          return jsonResponse({ ok: true, deleted: true });
        }
      }
      return jsonResponse({ ok: true, deleted: false });
    }

    if (action === 'getToken') {
      var tokSheet = getOrCreateSheet('Tokens');
      var tokKey = String(payload.key || '');
      if (!tokKey) {
        return jsonResponse({ ok: false, error: 'Missing token key' });
      }
      var tokLastRow = tokSheet.getLastRow();
      if (tokLastRow < 2) {
        return jsonResponse({ ok: true, token: null });
      }
      var tokValues = tokSheet
        .getRange(2, 1, tokLastRow - 1, SHEET_SCHEMAS.Tokens.length)
        .getValues();
      for (var t = 0; t < tokValues.length; t++) {
        if (String(tokValues[t][0]) === tokKey) {
          return jsonResponse({
            ok: true,
            token: {
              key: String(tokValues[t][0]),
              value: String(tokValues[t][1] || ''),
              updatedAt: String(tokValues[t][2] || ''),
            },
          });
        }
      }
      return jsonResponse({ ok: true, token: null });
    }

    if (action === 'saveToken') {
      var saveTokSheet = getOrCreateSheet('Tokens');
      var saveTokKey = String(payload.key || '');
      if (!saveTokKey) {
        return jsonResponse({ ok: false, error: 'Missing token key' });
      }
      var saveTokVal =
        typeof payload.value === 'string'
          ? payload.value
          : JSON.stringify(payload.value || {});
      var saveTokNow = new Date().toISOString();
      var saveTokLastRow = saveTokSheet.getLastRow();

      if (saveTokLastRow >= 2) {
        var existingKeys = saveTokSheet
          .getRange(2, 1, saveTokLastRow - 1, 1)
          .getValues();
        for (var k = 0; k < existingKeys.length; k++) {
          if (String(existingKeys[k][0]) === saveTokKey) {
            saveTokSheet
              .getRange(k + 2, 1, 1, 3)
              .setValues([[saveTokKey, saveTokVal, saveTokNow]]);
            return jsonResponse({
              ok: true,
              token: { key: saveTokKey, value: saveTokVal, updatedAt: saveTokNow },
            });
          }
        }
      }

      saveTokSheet.appendRow([saveTokKey, saveTokVal, saveTokNow]);
      return jsonResponse({
        ok: true,
        token: { key: saveTokKey, value: saveTokVal, updatedAt: saveTokNow },
      });
    }

    if (action === 'deleteToken') {
      var delTokSheet = getOrCreateSheet('Tokens');
      var delTokKey = String(payload.key || '');
      var delTokLastRow = delTokSheet.getLastRow();
      if (delTokLastRow >= 2 && delTokKey) {
        var keysCol = delTokSheet.getRange(2, 1, delTokLastRow - 1, 1).getValues();
        for (var dt = 0; dt < keysCol.length; dt++) {
          if (String(keysCol[dt][0]) === delTokKey) {
            delTokSheet.deleteRow(dt + 2);
            return jsonResponse({ ok: true, deleted: true });
          }
        }
      }
      return jsonResponse({ ok: true, deleted: false });
    }

    if (action === 'hasWebhookEvent') {
      var whSheet = getOrCreateSheet('WebhookEvents');
      var eventId = String(payload.eventId || '');
      if (!eventId) {
        return jsonResponse({ ok: true, exists: false });
      }
      var whLastRow = whSheet.getLastRow();
      if (whLastRow < 2) {
        return jsonResponse({ ok: true, exists: false });
      }
      var whIds = whSheet.getRange(2, 1, whLastRow - 1, 1).getValues();
      for (var w = 0; w < whIds.length; w++) {
        if (String(whIds[w][0]) === eventId) {
          return jsonResponse({ ok: true, exists: true });
        }
      }
      return jsonResponse({ ok: true, exists: false });
    }

    if (action === 'recordWebhookEvent') {
      var recSheet = getOrCreateSheet('WebhookEvents');
      var recId = String(payload.eventId || '');
      var recType = String(payload.eventType || '');
      if (!recId) {
        return jsonResponse({ ok: false, error: 'Missing eventId' });
      }
      var recLastRow = recSheet.getLastRow();
      if (recLastRow >= 2) {
        var recIds = recSheet.getRange(2, 1, recLastRow - 1, 1).getValues();
        for (var rw = 0; rw < recIds.length; rw++) {
          if (String(recIds[rw][0]) === recId) {
            return jsonResponse({ ok: true, duplicate: true });
          }
        }
      }
      recSheet.appendRow([recId, recType, new Date().toISOString()]);
      return jsonResponse({ ok: true, duplicate: false });
    }

    // -----------------------------------------------------------------------
    // Subscribers Tab
    // -----------------------------------------------------------------------
    if (action === 'listSubscribers') {
      var subSheet = getOrCreateSheet('Subscribers');
      var subLastRow = subSheet.getLastRow();
      if (subLastRow < 2) {
        return jsonResponse({ ok: true, subscribers: [] });
      }
      var subVals = subSheet
        .getRange(2, 1, subLastRow - 1, SHEET_SCHEMAS.Subscribers.length)
        .getValues();
      var subs = [];
      for (var s = 0; s < subVals.length; s++) {
        if (subVals[s][0]) {
          subs.push(rowToGenericObj(SHEET_SCHEMAS.Subscribers, subVals[s]));
        }
      }
      return jsonResponse({ ok: true, subscribers: subs });
    }

    if (action === 'upsertSubscribers') {
      var upSheet = getOrCreateSheet('Subscribers');
      var incoming = Array.isArray(payload.subscribers) ? payload.subscribers : [];
      var preserveExisting = payload.preserveExisting !== false;
      var upLastRow = upSheet.getLastRow();

      var existingMap = {};
      if (upLastRow >= 2) {
        var existingRows = upSheet
          .getRange(2, 1, upLastRow - 1, SHEET_SCHEMAS.Subscribers.length)
          .getValues();
        for (var er = 0; er < existingRows.length; er++) {
          var em = String(existingRows[er][0] || '').trim().toLowerCase();
          if (em) {
            existingMap[em] = {
              rowNumber: er + 2,
              status: String(existingRows[er][2] || 'active').toLowerCase(),
            };
          }
        }
      }

      var rowsToAppend = [];
      var addedCount = 0;
      var skippedCount = 0;
      var nowIso = new Date().toISOString().slice(0, 10);

      for (var idx = 0; idx < incoming.length; idx++) {
        var item = incoming[idx] || {};
        var cleanEmail = String(item.email || '').trim().toLowerCase();
        if (!cleanEmail || cleanEmail.indexOf('@') === -1) {
          skippedCount++;
          continue;
        }
        if (existingMap[cleanEmail]) {
          // Never re-activate an unsubscribed user or duplicate an existing email
          if (!preserveExisting && existingMap[cleanEmail].status !== 'unsubscribed') {
            upSheet
              .getRange(existingMap[cleanEmail].rowNumber, 2, 1, 2)
              .setValues([[String(item.name || ''), String(item.status || 'active')]]);
          }
          skippedCount++;
          continue;
        }
        existingMap[cleanEmail] = { rowNumber: -1, status: String(item.status || 'active') };
        rowsToAppend.push([
          cleanEmail,
          String(item.name || ''),
          String(item.status || 'active') === 'unsubscribed' ? 'unsubscribed' : 'active',
          String(item.added_at || nowIso),
        ]);
        addedCount++;
      }

      if (rowsToAppend.length > 0) {
        var startRow = Math.max(2, upSheet.getLastRow() + 1);
        upSheet
          .getRange(startRow, 1, rowsToAppend.length, SHEET_SCHEMAS.Subscribers.length)
          .setValues(rowsToAppend);
      }

      return jsonResponse({
        ok: true,
        added: addedCount,
        skipped: skippedCount,
      });
    }

    if (action === 'updateSubscriberStatus') {
      var stSheet = getOrCreateSheet('Subscribers');
      var targetEmail = String(payload.email || '').trim().toLowerCase();
      var nextStatus = String(payload.status || 'unsubscribed').trim().toLowerCase();
      if (!targetEmail) {
        return jsonResponse({ ok: false, error: 'Missing email' });
      }
      var stLastRow = stSheet.getLastRow();
      if (stLastRow >= 2) {
        var stVals = stSheet
          .getRange(2, 1, stLastRow - 1, SHEET_SCHEMAS.Subscribers.length)
          .getValues();
        for (var sr = 0; sr < stVals.length; sr++) {
          if (String(stVals[sr][0] || '').trim().toLowerCase() === targetEmail) {
            stSheet.getRange(sr + 2, 3).setValue(nextStatus);
            return jsonResponse({ ok: true, updated: true, email: targetEmail, status: nextStatus });
          }
        }
      }
      return jsonResponse({ ok: true, updated: false, email: targetEmail });
    }

    if (action === 'deleteSubscriber') {
      var dsSheet = getOrCreateSheet('Subscribers');
      var delEmail = String(payload.email || '').trim().toLowerCase();
      if (!delEmail) {
        return jsonResponse({ ok: false, error: 'Missing email' });
      }
      var dsLastRow = dsSheet.getLastRow();
      if (dsLastRow >= 2) {
        var dsEmails = dsSheet.getRange(2, 1, dsLastRow - 1, 1).getValues();
        for (var de = 0; de < dsEmails.length; de++) {
          if (String(dsEmails[de][0] || '').trim().toLowerCase() === delEmail) {
            dsSheet.deleteRow(de + 2);
            return jsonResponse({ ok: true, deleted: true });
          }
        }
      }
      return jsonResponse({ ok: true, deleted: false });
    }

    // -----------------------------------------------------------------------
    // Email_Campaigns Tab
    // -----------------------------------------------------------------------
    if (action === 'listCampaigns') {
      var campSheet = getOrCreateSheet('Email_Campaigns');
      var cLastRow = campSheet.getLastRow();
      if (cLastRow < 2) {
        return jsonResponse({ ok: true, campaigns: [] });
      }
      var cVals = campSheet
        .getRange(2, 1, cLastRow - 1, SHEET_SCHEMAS.Email_Campaigns.length)
        .getValues();
      var camps = [];
      for (var c = 0; c < cVals.length; c++) {
        if (cVals[c][0]) {
          camps.push(rowToGenericObj(SHEET_SCHEMAS.Email_Campaigns, cVals[c]));
        }
      }
      return jsonResponse({ ok: true, campaigns: camps });
    }

    if (action === 'saveCampaign') {
      var scSheet = getOrCreateSheet('Email_Campaigns');
      var cNow = new Date().toISOString();
      var newCamp = {
        id: payload.id || Utilities.getUuid(),
        subject: payload.subject || '',
        body: payload.body || '',
        imageUrl: payload.imageUrl || '',
        scheduled_at: payload.scheduled_at || '',
        status: payload.status || 'draft',
        total_recipients: String(payload.total_recipients || '0'),
        sent_count: String(payload.sent_count || '0'),
        last_sent_index: String(payload.last_sent_index || '0'),
        daily_sent_count: String(payload.daily_sent_count || '0'),
        daily_sent_date: payload.daily_sent_date || '',
        lastError: payload.lastError || '',
        created_at: payload.created_at || cNow,
        updated_at: payload.updated_at || cNow,
      };
      scSheet.appendRow(genericObjToRow(SHEET_SCHEMAS.Email_Campaigns, newCamp));
      return jsonResponse({ ok: true, campaign: newCamp });
    }

    if (action === 'updateCampaign') {
      var ucSheet = getOrCreateSheet('Email_Campaigns');
      var campId = String(payload.id || '');
      if (!campId) {
        return jsonResponse({ ok: false, error: 'Missing campaign id' });
      }
      var ucLastRow = ucSheet.getLastRow();
      if (ucLastRow < 2) {
        return jsonResponse({ ok: false, error: 'Campaign not found' });
      }
      var ucVals = ucSheet
        .getRange(2, 1, ucLastRow - 1, SHEET_SCHEMAS.Email_Campaigns.length)
        .getValues();
      for (var ur = 0; ur < ucVals.length; ur++) {
        if (String(ucVals[ur][0]) === campId) {
          var existingCamp = rowToGenericObj(SHEET_SCHEMAS.Email_Campaigns, ucVals[ur]);
          var mergedCamp = {
            id: existingCamp.id,
            subject: payload.subject !== undefined ? payload.subject : existingCamp.subject,
            body: payload.body !== undefined ? payload.body : existingCamp.body,
            imageUrl: payload.imageUrl !== undefined ? payload.imageUrl : existingCamp.imageUrl,
            scheduled_at:
              payload.scheduled_at !== undefined ? payload.scheduled_at : existingCamp.scheduled_at,
            status: payload.status !== undefined ? payload.status : existingCamp.status,
            total_recipients:
              payload.total_recipients !== undefined
                ? String(payload.total_recipients)
                : existingCamp.total_recipients,
            sent_count:
              payload.sent_count !== undefined
                ? String(payload.sent_count)
                : existingCamp.sent_count,
            last_sent_index:
              payload.last_sent_index !== undefined
                ? String(payload.last_sent_index)
                : existingCamp.last_sent_index,
            daily_sent_count:
              payload.daily_sent_count !== undefined
                ? String(payload.daily_sent_count)
                : existingCamp.daily_sent_count,
            daily_sent_date:
              payload.daily_sent_date !== undefined
                ? payload.daily_sent_date
                : existingCamp.daily_sent_date,
            lastError:
              payload.lastError !== undefined ? payload.lastError : existingCamp.lastError,
            created_at: existingCamp.created_at,
            updated_at: new Date().toISOString(),
          };
          ucSheet
            .getRange(ur + 2, 1, 1, SHEET_SCHEMAS.Email_Campaigns.length)
            .setValues([genericObjToRow(SHEET_SCHEMAS.Email_Campaigns, mergedCamp)]);
          return jsonResponse({ ok: true, campaign: mergedCamp });
        }
      }
      return jsonResponse({ ok: false, error: 'Campaign not found' });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  } finally {
    lock.releaseLock();
  }
}
