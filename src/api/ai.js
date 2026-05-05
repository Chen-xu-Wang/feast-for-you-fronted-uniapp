import { getCurrentUserId } from "../utils/auth";

const APP_ID = "gdFXQcqj90IpprezWQpJ0IgqBygrDBDJ";
const SECRET_KEY = "SGGvNO5iWcKGwRbVmP8CHcCSbZo2o7Rr";
const THREAD_KEY = "ffy_ai_thread_id";
const OPEN_ID_KEY = "ffy_ai_open_id";
const CONVERSATION_URL = `https://agentapi.baidu.com/assistant/conversation?appId=${APP_ID}&secretKey=${SECRET_KEY}`;

function getOpenId() {
  const userId = getCurrentUserId();
  if (userId) return `ffy_user_${userId}`;

  let openId = uni.getStorageSync(OPEN_ID_KEY);
  if (!openId) {
    openId = `ffy_guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    uni.setStorageSync(OPEN_ID_KEY, openId);
  }
  return openId;
}

function buildPayload(text, threadId) {
  const payload = {
    message: {
      content: {
        type: "text",
        value: {
          showText: text
        }
      }
    },
    source: APP_ID,
    from: "openapi",
    openId: getOpenId()
  };

  if (threadId) {
    payload.threadId = threadId;
  }

  return payload;
}

function decodeChunk(chunk) {
  if (typeof chunk === "string") return chunk;
  if (!chunk) return "";

  const bytes = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(bytes);
  }

  return Array.from(bytes).map((code) => String.fromCharCode(code)).join("");
}

function createSseParser({ onDelta, onThreadId, onFinish }) {
  let buffer = "";
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    onFinish && onFinish();
  };

  const consume = (rawEvent) => {
    const lines = rawEvent.split(/\r?\n/);
    let eventName = "message";
    const dataLines = [];

    lines.forEach((line) => {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    });

    if (eventName === "ping" || !dataLines.length) return;

    const body = JSON.parse(dataLines.join("\n"));
    if (body.status !== 0) {
      throw new Error(body.message || "AI 推荐请求失败");
    }

    const message = body.data && body.data.message;
    if (!message) return;

    if (message.threadId) {
      uni.setStorageSync(THREAD_KEY, message.threadId);
      onThreadId && onThreadId(message.threadId);
    }

    (message.content || []).forEach((item) => {
      if (item.dataType === "markdown" && item.data && item.data.text) {
        onDelta && onDelta(item.data.text);
      }
    });

    if (message.endTurn) {
      finish();
    }
  };

  return {
    push(chunkText) {
      buffer += chunkText;
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";
      events.forEach((eventText) => {
        if (eventText.trim()) consume(eventText);
      });
    },
    flush() {
      if (buffer.trim()) {
        consume(buffer);
        buffer = "";
      }
      finish();
    }
  };
}

async function requestWithFetch(payload, callbacks) {
  const parser = createSseParser(callbacks);
  const response = await fetch(CONVERSATION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`AI 推荐请求失败(${response.status})`);
  }

  if (!response.body || !response.body.getReader) {
    parser.push(await response.text());
    parser.flush();
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    parser.push(decoder.decode(value, { stream: true }));
  }

  parser.push(decoder.decode());
  parser.flush();
}

function requestWithUni(payload, callbacks) {
  const parser = createSseParser(callbacks);

  return new Promise((resolve, reject) => {
    let hasChunk = false;
    const task = uni.request({
      url: CONVERSATION_URL,
      method: "POST",
      data: payload,
      header: {
        "Content-Type": "application/json"
      },
      enableChunked: true,
      responseType: "text",
      success: (res) => {
        try {
          if (!hasChunk && typeof res.data === "string") {
            parser.push(res.data);
          }
          parser.flush();
          resolve();
        } catch (error) {
          reject(error);
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "AI 推荐请求失败"));
      }
    });

    if (task && typeof task.onChunkReceived === "function") {
      hasChunk = true;
      task.onChunkReceived((res) => {
        try {
          parser.push(decodeChunk(res.data));
        } catch (error) {
          reject(error);
        }
      });
    }
  });
}

export function getAiThreadId() {
  return uni.getStorageSync(THREAD_KEY) || "";
}

export async function sendAiRecommendation(text, callbacks = {}) {
  const payload = buildPayload(text, callbacks.threadId || getAiThreadId());

  // #ifdef H5
  if (typeof fetch === "function") {
    await requestWithFetch(payload, callbacks);
    return;
  }
  // #endif

  await requestWithUni(payload, callbacks);
}
