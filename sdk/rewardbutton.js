class RewardButton extends HTMLElement {
  constructor() {
    super();
    this.reward = Number(this.getAttribute("reward") || 1);

    const rawIds =
      this.getAttribute("component-ids") ||
      this.getAttribute("component-id") ||
      "default";

    try {
      const parsed = JSON.parse(rawIds);
      this.componentIds = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      this.componentIds = [rawIds];
    }
  }

  connectedCallback() {
    this.style.cursor = "pointer";
    this.addEventListener("click", () => this.sendReward());
  }

  async sendReward() {
    const ids = window.HtmlAI?.getUser?.() || { user_id: "guest" };
    const contextHtml = document.documentElement.outerHTML;

    // 🔥 Always read LIVE variant (do NOT cache)
    const variant = this.getAttribute("variant");

    if (!variant || typeof variant !== "string") {
      console.warn("❌ RewardButton: variant missing or invalid");
      return;
    }

    if (!Array.isArray(this.componentIds) || this.componentIds.length === 0) {
      console.warn("❌ RewardButton: componentIds missing");
      return;
    }

    const payload = {
      user_id: ids.user_id,
      variantAttributed: variant,
      reward: Number(this.reward),
      contextHtml,
      component_ids: this.componentIds
    };

    console.log("🎯 Sending REWARD payload → /rewardTag:", payload);

    try {
      const response = await fetch("http://localhost:3000/rewardTag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("❌ rewardTag failed:", data);
        return;
      }

      console.log("🏆 rewardTag response:", data);
    } catch (err) {
      console.error("🔥 RewardButton network error:", err);
    }
  }
}

customElements.define("reward-button", RewardButton);
