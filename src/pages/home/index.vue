<template>
  <view class="wrap">
    <view class="bg-orb orb-a" />
    <view class="bg-orb orb-b" />

    <view class="hero">
      <view class="hero-copy">
        <text class="eyebrow">{{ t("home.eyebrow") }}</text>
        <text class="hero-title">{{ t("home.title") }}</text>
        <text class="hero-subtitle">{{ t("home.subtitle") }}</text>
      </view>

      <view class="kitchen-scene">
        <view class="steam steam-1" />
        <view class="steam steam-2" />
        <view class="steam steam-3" />
        <view class="shelf">
          <view class="jar jar-pink" />
          <view class="jar jar-cream" />
          <view class="plant" />
        </view>
        <view class="cook cook-left">
          <view class="hair" />
          <view class="head">
            <view class="eye left-eye" />
            <view class="eye right-eye" />
            <view class="smile" />
          </view>
          <view class="body">
            <view class="apron" />
          </view>
          <view class="arm arm-left" />
          <view class="arm arm-stir" />
        </view>
        <view class="pot">
          <view class="pot-lid" />
          <view class="pot-body" />
          <view class="spoon" />
        </view>
        <view class="cook cook-right">
          <view class="hair hair-bun" />
          <view class="head">
            <view class="eye left-eye" />
            <view class="eye right-eye" />
            <view class="smile" />
          </view>
          <view class="body pink-body">
            <view class="apron" />
          </view>
          <view class="arm arm-heart" />
          <view class="arm arm-right" />
        </view>
        <view class="counter" />
        <view class="heart heart-small" />
        <view class="heart heart-big" />
      </view>

      <view class="hero-actions">
        <button class="primary-action ai-launch" @click="openAiDialog">
          <text class="ai-launch-icon">AI</text>
          <text>{{ t("home.aiRecommend") }}</text>
        </button>
      </view>
    </view>

    <view class="quick-card">
      <view class="section-head">
        <text class="section-title">{{ t("home.sectionTitle") }}</text>
        <text class="section-subtitle">{{ t("home.sectionSubtitle") }}</text>
      </view>
      <view class="feature-grid">
        <view class="feature-item" @click="go('/pages/dish/index', true)">
          <view class="feature-icon dish-icon" />
          <text class="feature-title">{{ t("home.dishTitle") }}</text>
          <text class="feature-desc">{{ t("home.dishDesc") }}</text>
        </view>
        <view class="feature-item" @click="go('/pages/order/index', true)">
          <view class="feature-icon order-icon" />
          <text class="feature-title">{{ t("home.orderTitle") }}</text>
          <text class="feature-desc">{{ t("home.orderDesc") }}</text>
        </view>
        <view class="feature-item" @click="go('/pages/diary/index', true)">
          <view class="feature-icon diary-icon" />
          <text class="feature-title">{{ t("home.diaryTitle") }}</text>
          <text class="feature-desc">{{ t("home.diaryDesc") }}</text>
        </view>
        <view class="feature-item" @click="go('/pages/profile/index', true)">
          <view class="feature-icon couple-icon" />
          <text class="feature-title">{{ t("home.coupleTitle") }}</text>
          <text class="feature-desc">{{ t("home.coupleDesc") }}</text>
        </view>
      </view>
    </view>

    <view class="story-card">
      <view class="step">
        <text class="step-num">01</text>
        <text class="step-text">{{ t("home.step1") }}</text>
      </view>
      <view class="step-line" />
      <view class="step">
        <text class="step-num">02</text>
        <text class="step-text">{{ t("home.step2") }}</text>
      </view>
      <view class="step-line" />
      <view class="step">
        <text class="step-num">03</text>
        <text class="step-text">{{ t("home.step3") }}</text>
      </view>
    </view>

    <view v-if="aiVisible" class="ai-mask" @click="closeAiDialog">
      <view class="ai-dialog" @click.stop>
        <view class="ai-dialog-glow" />
        <view class="ai-head">
          <view class="ai-avatar">
            <text>AI</text>
          </view>
          <view class="ai-title-box">
            <text class="ai-title">{{ t("home.aiTitle") }}</text>
            <text class="ai-subtitle">{{ t("home.aiSubtitle") }}</text>
          </view>
          <button class="ai-close" @click="closeAiDialog">{{ t("common.close") }}</button>
        </view>

        <view class="ai-prompts">
          <text
            v-for="prompt in aiPrompts"
            :key="prompt"
            class="ai-prompt"
            @click="useAiPrompt(prompt)"
          >
            {{ prompt }}
          </text>
        </view>

        <scroll-view class="ai-messages" scroll-y :scroll-top="aiScrollTop">
          <view
            v-for="(message, index) in aiMessages"
            :key="index"
            class="ai-message"
            :class="message.role === 'user' ? 'ai-message-user' : 'ai-message-assistant'"
          >
            <text class="ai-message-role">{{ message.role === "user" ? t("home.aiYou") : t("home.aiBot") }}</text>
            <text v-if="message.role === 'user'" class="ai-message-text">{{ message.text }}</text>
            <rich-text v-else class="ai-message-text ai-markdown" :nodes="renderMarkdown(message.text || t('home.aiThinking'))" />
          </view>
          <view v-if="aiSending" class="ai-typing">
            <text />
            <text />
            <text />
          </view>
        </scroll-view>

        <view class="ai-input-card">
          <textarea
            v-model="aiInput"
            class="ai-input"
            :placeholder="t('home.aiPlaceholder')"
            maxlength="500"
            auto-height
          />
          <view class="ai-input-actions">
            <button class="voice-btn" :class="{ listening: voiceListening }" @click="startVoiceInput">
              {{ voiceListening ? t("home.aiListening") : t("home.aiVoice") }}
            </button>
            <button class="send-btn" :disabled="aiSending" @click="sendAiMessage">
              {{ aiSending ? t("home.aiSending") : t("home.aiSend") }}
            </button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { sendAiRecommendation } from "../../api/ai";
import { setNavigationTitle, t } from "../../utils/i18n";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function markdownToHtml(markdown) {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let listItems = [];
  let paragraph = [];

  const flushList = () => {
    if (!listItems.length) return;
    html.push(`<ul>${listItems.map((item) => `<li>${item}</li>`).join("")}</ul>`);
    listItems = [];
  };
  const flushParagraph = () => {
    if (!paragraph.length) return;
    html.push(`<p>${paragraph.join("<br/>")}</p>`);
    paragraph = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      return;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      html.push(`<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`);
      return;
    }

    const list = trimmed.match(/^[-*]\s+(.+)$/);
    if (list) {
      flushParagraph();
      listItems.push(renderInlineMarkdown(list[1]));
      return;
    }

    paragraph.push(renderInlineMarkdown(trimmed));
  });

  flushParagraph();
  flushList();
  return html.join("");
}

export default {
  data() {
    return {
      aiVisible: false,
      aiInput: "",
      aiMessages: [],
      aiSending: false,
      aiScrollTop: 0,
      voiceListening: false,
      recognition: null
    };
  },
  computed: {
    aiPrompts() {
      return [t("home.aiPrompt1"), t("home.aiPrompt2"), t("home.aiPrompt3")];
    }
  },
  onShow() {
    setNavigationTitle("home");
  },
  beforeUnmount() {
    if (this.recognition) {
      this.recognition.stop();
    }
  },
  methods: {
    t,
    go(url, isTab = false) {
      const navigator = isTab ? uni.switchTab : uni.navigateTo;
      navigator({ url });
    },
    openAiDialog() {
      this.aiVisible = true;
      if (!this.aiMessages.length) {
        this.aiMessages.push({
          role: "assistant",
          text: t("home.aiWelcome")
        });
      }
      this.scrollAiToBottom();
    },
    closeAiDialog() {
      this.aiVisible = false;
    },
    useAiPrompt(prompt) {
      this.aiInput = prompt;
    },
    scrollAiToBottom() {
      this.$nextTick(() => {
        this.aiScrollTop += 9999;
      });
    },
    renderMarkdown(markdown) {
      return markdownToHtml(markdown);
    },
    startVoiceInput() {
      if (this.voiceListening) return;

      // #ifdef H5
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = "zh-CN";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.onstart = () => {
          this.voiceListening = true;
        };
        recognition.onresult = (event) => {
          const transcript = event.results && event.results[0] && event.results[0][0] && event.results[0][0].transcript;
          if (transcript) {
            this.aiInput = `${this.aiInput}${this.aiInput ? " " : ""}${transcript}`;
          }
        };
        recognition.onerror = () => {
          uni.showToast({ title: t("home.aiVoiceFailed"), icon: "none" });
        };
        recognition.onend = () => {
          this.voiceListening = false;
        };
        this.recognition = recognition;
        recognition.start();
        return;
      }
      // #endif

      uni.showToast({ title: t("home.aiVoiceUnsupported"), icon: "none" });
    },
    async sendAiMessage() {
      const text = this.aiInput.trim();
      if (!text || this.aiSending) return;

      this.aiInput = "";
      this.aiSending = true;
      this.aiMessages.push({ role: "user", text });
      const assistantMessage = { role: "assistant", text: "" };
      this.aiMessages.push(assistantMessage);
      this.scrollAiToBottom();

      try {
        await sendAiRecommendation(text, {
          onDelta: (chunk) => {
            assistantMessage.text += chunk;
            this.scrollAiToBottom();
          }
        });

        if (!assistantMessage.text) {
          assistantMessage.text = t("home.aiEmpty");
        }
      } catch (error) {
        assistantMessage.text = error.message || t("home.aiFailed");
      } finally {
        this.aiSending = false;
        this.scrollAiToBottom();
      }
    }
  }
};
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  padding: 28rpx;
  background: linear-gradient(180deg, #fff3f9 0%, #fffaf6 48%, #fff6fb 100%);
}
.bg-orb {
  position: absolute;
  border-radius: 999rpx;
  filter: blur(8rpx);
  opacity: 0.62;
  animation: floatOrb 6s ease-in-out infinite;
}
.orb-a {
  width: 260rpx;
  height: 260rpx;
  top: 40rpx;
  right: -80rpx;
  background: #ffd4e7;
}
.orb-b {
  width: 200rpx;
  height: 200rpx;
  top: 520rpx;
  left: -70rpx;
  background: #ffe6c7;
  animation-delay: 1.4s;
}
.hero {
  position: relative;
  z-index: 1;
  padding: 34rpx 28rpx 30rpx;
  border-radius: 36rpx;
  background: linear-gradient(145deg, rgba(255,255,255,0.95), rgba(255,241,248,0.92));
  box-shadow: 0 20rpx 46rpx rgba(255, 111, 169, 0.16);
  border: 1px solid rgba(255, 207, 229, 0.9);
}
.hero-copy {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.eyebrow {
  color: #ff7fac;
  font-size: 22rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
}
.hero-title {
  color: #4f3544;
  font-size: 48rpx;
  line-height: 1.18;
  font-weight: 800;
}
.hero-subtitle {
  max-width: 560rpx;
  color: #9a7188;
  font-size: 26rpx;
  line-height: 1.6;
}
.kitchen-scene {
  height: 390rpx;
  margin-top: 26rpx;
  position: relative;
  border-radius: 32rpx;
  overflow: hidden;
  background: linear-gradient(180deg, #fff6fb 0%, #ffe9f3 100%);
}
.shelf {
  position: absolute;
  top: 42rpx;
  left: 78rpx;
  width: 260rpx;
  height: 10rpx;
  border-radius: 999rpx;
  background: #ffd0df;
}
.jar,
.plant {
  position: absolute;
  bottom: 10rpx;
  border-radius: 12rpx 12rpx 6rpx 6rpx;
}
.jar {
  width: 34rpx;
  height: 48rpx;
}
.jar-pink {
  left: 20rpx;
  background: #ff9ec1;
}
.jar-cream {
  left: 70rpx;
  background: #ffdba6;
}
.plant {
  right: 34rpx;
  width: 44rpx;
  height: 38rpx;
  background: #9fd9a8;
  border-radius: 50% 50% 10rpx 10rpx;
}
.counter {
  position: absolute;
  left: 36rpx;
  right: 36rpx;
  bottom: 46rpx;
  height: 58rpx;
  border-radius: 22rpx;
  background: linear-gradient(180deg, #ffc3d8, #ff9ec1);
  box-shadow: 0 12rpx 20rpx rgba(255, 111, 169, 0.18);
}
.cook {
  position: absolute;
  bottom: 92rpx;
  width: 116rpx;
  height: 190rpx;
  animation: cookBounce 2.4s ease-in-out infinite;
}
.cook-left {
  left: 95rpx;
}
.cook-right {
  right: 95rpx;
  animation-delay: 0.45s;
}
.head {
  position: absolute;
  left: 22rpx;
  top: 28rpx;
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: #ffd8bd;
  z-index: 2;
}
.hair {
  position: absolute;
  left: 18rpx;
  top: 20rpx;
  width: 80rpx;
  height: 50rpx;
  border-radius: 48rpx 48rpx 18rpx 18rpx;
  background: #6a4152;
  z-index: 1;
}
.hair-bun::after {
  content: "";
  position: absolute;
  right: -12rpx;
  top: 0;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  background: #6a4152;
}
.eye {
  position: absolute;
  top: 28rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: #4f3544;
}
.left-eye { left: 22rpx; }
.right-eye { right: 22rpx; }
.smile {
  position: absolute;
  left: 26rpx;
  bottom: 18rpx;
  width: 20rpx;
  height: 10rpx;
  border-bottom: 4rpx solid #c36b7e;
  border-radius: 0 0 20rpx 20rpx;
}
.body {
  position: absolute;
  left: 18rpx;
  top: 92rpx;
  width: 82rpx;
  height: 92rpx;
  border-radius: 28rpx 28rpx 18rpx 18rpx;
  background: #8fc7ff;
}
.pink-body {
  background: #ff9ec1;
}
.apron {
  position: absolute;
  left: 18rpx;
  top: 12rpx;
  width: 46rpx;
  height: 68rpx;
  border-radius: 16rpx;
  background: #fff8fb;
}
.arm {
  position: absolute;
  width: 54rpx;
  height: 14rpx;
  border-radius: 999rpx;
  background: #ffd8bd;
  z-index: 3;
}
.arm-left {
  left: -8rpx;
  top: 116rpx;
  transform: rotate(24deg);
}
.arm-right {
  right: -8rpx;
  top: 116rpx;
  transform: rotate(-24deg);
}
.arm-stir {
  right: -30rpx;
  top: 124rpx;
  transform-origin: left center;
  animation: stir 1.2s ease-in-out infinite;
}
.arm-heart {
  left: -26rpx;
  top: 124rpx;
  transform-origin: right center;
  animation: wave 1.6s ease-in-out infinite;
}
.pot {
  position: absolute;
  left: 50%;
  bottom: 104rpx;
  width: 130rpx;
  height: 90rpx;
  transform: translateX(-50%);
  z-index: 4;
}
.pot-lid {
  width: 90rpx;
  height: 20rpx;
  margin-left: 20rpx;
  border-radius: 999rpx;
  background: #9b9fb2;
}
.pot-body {
  width: 130rpx;
  height: 62rpx;
  border-radius: 18rpx 18rpx 28rpx 28rpx;
  background: linear-gradient(180deg, #b9bed1, #878da4);
}
.spoon {
  position: absolute;
  right: 12rpx;
  top: -12rpx;
  width: 10rpx;
  height: 96rpx;
  border-radius: 999rpx;
  background: #8a6250;
  transform: rotate(20deg);
  animation: spoonMove 1.2s ease-in-out infinite;
}
.steam {
  position: absolute;
  bottom: 204rpx;
  width: 20rpx;
  height: 58rpx;
  border-radius: 999rpx;
  border-left: 5rpx solid rgba(255, 151, 188, 0.55);
  animation: steamRise 1.9s ease-in-out infinite;
  z-index: 5;
}
.steam-1 { left: 310rpx; }
.steam-2 { left: 358rpx; animation-delay: 0.35s; }
.steam-3 { left: 404rpx; animation-delay: 0.7s; }
.heart {
  position: absolute;
  width: 22rpx;
  height: 22rpx;
  background: #ff6fa9;
  transform: rotate(45deg);
  animation: heartFloat 2.2s ease-in-out infinite;
}
.heart::before,
.heart::after {
  content: "";
  position: absolute;
  width: 22rpx;
  height: 22rpx;
  border-radius: 50%;
  background: #ff6fa9;
}
.heart::before { left: -11rpx; top: 0; }
.heart::after { left: 0; top: -11rpx; }
.heart-small {
  left: 238rpx;
  top: 116rpx;
  transform: scale(0.7) rotate(45deg);
}
.heart-big {
  right: 220rpx;
  top: 94rpx;
  animation-delay: 0.8s;
}
.hero-actions {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18rpx;
  margin-top: 24rpx;
}
.primary-action,
.secondary-action {
  border: none;
  border-radius: 999rpx;
  font-size: 27rpx;
}
.ai-launch {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  height: 92rpx;
  font-size: 30rpx;
  font-weight: 800;
}
.ai-launch-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 54rpx;
  height: 54rpx;
  border-radius: 18rpx;
  color: #ff5e94;
  font-size: 24rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.6);
}
.primary-action {
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9, #ff8fb8);
  box-shadow: 0 14rpx 24rpx rgba(255, 111, 169, 0.28);
}
.secondary-action {
  color: #d94f8f;
  background: #fff1f8;
  border: 1px solid #ffd1e4;
}
.quick-card,
.story-card {
  position: relative;
  z-index: 1;
  margin-top: 24rpx;
  padding: 28rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 14rpx 34rpx rgba(255, 111, 169, 0.10);
}
.section-head {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  margin-bottom: 20rpx;
}
.section-title {
  color: #4f3544;
  font-size: 34rpx;
  font-weight: 800;
}
.section-subtitle {
  color: #a17b90;
  font-size: 24rpx;
}
.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18rpx;
}
.feature-item {
  min-height: 170rpx;
  padding: 22rpx;
  border-radius: 26rpx;
  background: linear-gradient(180deg, #fff8fb 0%, #fff0f7 100%);
  border: 1px solid #ffe0ee;
}
.feature-icon {
  width: 54rpx;
  height: 54rpx;
  border-radius: 18rpx;
  margin-bottom: 14rpx;
}
.dish-icon { background: linear-gradient(135deg, #ff8fb8, #ffd0df); }
.order-icon { background: linear-gradient(135deg, #ffca7a, #ffe0aa); }
.diary-icon { background: linear-gradient(135deg, #c6a7ff, #eadcff); }
.couple-icon { background: linear-gradient(135deg, #ff6fa9, #ffbad2); }
.feature-title {
  display: block;
  color: #5b4050;
  font-size: 28rpx;
  font-weight: 700;
}
.feature-desc {
  display: block;
  margin-top: 6rpx;
  color: #a17b90;
  font-size: 22rpx;
}
.story-card {
  display: flex;
  align-items: center;
  gap: 14rpx;
}
.step {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.step-num {
  color: #ff7fac;
  font-size: 24rpx;
  font-weight: 800;
}
.step-text {
  color: #6a4d5d;
  font-size: 23rpx;
  line-height: 1.35;
}
.step-line {
  width: 26rpx;
  height: 2rpx;
  background: #ffd0df;
}
.ai-mask {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: flex-end;
  box-sizing: border-box;
  padding: 24rpx 24rpx calc(132rpx + env(safe-area-inset-bottom));
  background: rgba(79, 53, 68, 0.36);
  backdrop-filter: blur(10rpx);
}
.ai-dialog {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100vh - 188rpx - env(safe-area-inset-bottom));
  max-height: calc(100vh - 188rpx - env(safe-area-inset-bottom));
  overflow: hidden;
  border-radius: 42rpx;
  background: linear-gradient(160deg, #fff 0%, #fff6fb 55%, #fff2e5 100%);
  border: 1px solid rgba(255, 209, 228, 0.9);
  box-shadow: 0 24rpx 70rpx rgba(141, 69, 105, 0.28);
}
.ai-dialog-glow {
  position: absolute;
  top: -120rpx;
  right: -80rpx;
  width: 260rpx;
  height: 260rpx;
  border-radius: 50%;
  background: rgba(255, 126, 178, 0.28);
  filter: blur(8rpx);
}
.ai-head {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 30rpx 30rpx 18rpx;
}
.ai-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 78rpx;
  height: 78rpx;
  border-radius: 28rpx;
  color: #fff;
  font-size: 26rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #ff6fa9, #ffb86c);
  box-shadow: 0 12rpx 28rpx rgba(255, 111, 169, 0.28);
}
.ai-title-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.ai-title {
  color: #4f3544;
  font-size: 32rpx;
  font-weight: 900;
}
.ai-subtitle {
  color: #a17b90;
  font-size: 22rpx;
}
.ai-close {
  margin: 0;
  padding: 0 24rpx;
  height: 56rpx;
  line-height: 56rpx;
  border: none;
  border-radius: 999rpx;
  color: #d94f8f;
  font-size: 22rpx;
  background: rgba(255, 241, 248, 0.94);
}
.ai-prompts {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 12rpx;
  padding: 0 30rpx 18rpx;
  overflow-x: auto;
  white-space: nowrap;
}
.ai-prompt {
  flex-shrink: 0;
  padding: 14rpx 20rpx;
  border-radius: 999rpx;
  color: #d94f8f;
  font-size: 22rpx;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid #ffddec;
}
.ai-messages {
  flex: 1;
  height: 0;
  min-height: 260rpx;
  padding: 8rpx 30rpx 20rpx;
  box-sizing: border-box;
  overflow: hidden;
}
.ai-message {
  display: flex;
  flex-direction: column;
  max-width: 86%;
  margin-bottom: 18rpx;
  padding: 20rpx 22rpx;
  border-radius: 26rpx;
  box-sizing: border-box;
}
.ai-message-assistant {
  margin-right: auto;
  color: #5b4050;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 224, 238, 0.9);
}
.ai-message-user {
  margin-left: auto;
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9, #ff91bc);
  box-shadow: 0 12rpx 24rpx rgba(255, 111, 169, 0.22);
}
.ai-message-role {
  margin-bottom: 8rpx;
  font-size: 20rpx;
  font-weight: 800;
  opacity: 0.78;
}
.ai-message-text {
  font-size: 25rpx;
  line-height: 1.58;
  white-space: pre-wrap;
  word-break: break-word;
}
.ai-markdown {
  display: block;
}
.ai-markdown p {
  margin: 0 0 14rpx;
}
.ai-markdown h1,
.ai-markdown h2,
.ai-markdown h3 {
  margin: 8rpx 0 12rpx;
  color: #4f3544;
  font-weight: 900;
  line-height: 1.35;
}
.ai-markdown h1 { font-size: 32rpx; }
.ai-markdown h2 { font-size: 30rpx; }
.ai-markdown h3 { font-size: 28rpx; }
.ai-markdown ul {
  margin: 8rpx 0 14rpx;
  padding-left: 34rpx;
}
.ai-markdown li {
  margin-bottom: 8rpx;
}
.ai-markdown code {
  padding: 2rpx 8rpx;
  border-radius: 8rpx;
  color: #c94c84;
  background: #fff1f8;
}
.ai-typing {
  display: flex;
  gap: 8rpx;
  width: 116rpx;
  padding: 20rpx 22rpx;
  margin-bottom: 18rpx;
  border-radius: 26rpx;
  background: rgba(255, 255, 255, 0.88);
}
.ai-typing text {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #ff8fb8;
  animation: typingPulse 1s ease-in-out infinite;
}
.ai-typing text:nth-child(2) { animation-delay: 0.16s; }
.ai-typing text:nth-child(3) { animation-delay: 0.32s; }
.ai-input-card {
  flex-shrink: 0;
  padding: 18rpx 24rpx 24rpx;
  background: rgba(255, 255, 255, 0.74);
  border-top: 1px solid rgba(255, 216, 234, 0.9);
}
.ai-input {
  width: 100%;
  min-height: 92rpx;
  max-height: 156rpx;
  padding: 20rpx 22rpx;
  box-sizing: border-box;
  border-radius: 24rpx;
  color: #4f3544;
  font-size: 25rpx;
  line-height: 1.5;
  background: #fff;
  border: 1px solid #ffe0ee;
}
.ai-input-actions {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 16rpx;
  margin-top: 16rpx;
}
.voice-btn,
.send-btn {
  height: 72rpx;
  line-height: 72rpx;
  border: none;
  border-radius: 999rpx;
  font-size: 25rpx;
}
.voice-btn {
  color: #d94f8f;
  background: #fff1f8;
}
.voice-btn.listening {
  color: #fff;
  background: linear-gradient(135deg, #b996ff, #ff8fb8);
}
.send-btn {
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9, #ffb86c);
  box-shadow: 0 12rpx 24rpx rgba(255, 111, 169, 0.22);
}
.send-btn[disabled] {
  opacity: 0.62;
}
@keyframes floatOrb {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20rpx); }
}
@keyframes cookBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8rpx); }
}
@keyframes stir {
  0%, 100% { transform: rotate(26deg); }
  50% { transform: rotate(-8deg); }
}
@keyframes wave {
  0%, 100% { transform: rotate(-18deg); }
  50% { transform: rotate(22deg); }
}
@keyframes spoonMove {
  0%, 100% { transform: rotate(20deg); }
  50% { transform: rotate(-12deg); }
}
@keyframes steamRise {
  0% { opacity: 0; transform: translateY(20rpx) scale(0.8); }
  40% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-30rpx) scale(1.1); }
}
@keyframes heartFloat {
  0%, 100% { opacity: 0.75; transform: translateY(0) rotate(45deg) scale(0.8); }
  50% { opacity: 1; transform: translateY(-18rpx) rotate(45deg) scale(1); }
}
@keyframes typingPulse {
  0%, 100% { opacity: 0.35; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-6rpx); }
}
</style>
